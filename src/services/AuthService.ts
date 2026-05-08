import { UserRepository } from '../repositories/UserRepository';
import { FamilyRepository } from '../repositories/FamilyRepository';
import { MemberRepository } from '../repositories/MemberRepository';
import { FamilyMembershipRepository } from '../repositories/FamilyMembershipRepository';
import { User } from '../models/User';
import { Family } from '../models/Family';
import { Member } from '../models/Member';
import { MembershipRole } from '../models/FamilyMembership';
import { AppError, ErrorCodes } from '../utils/errors';
import {
  generateAccessToken,
  generateRefreshToken,
  generateTempToken,
  verifyTempToken,
} from '../utils/jwt';
import { requestOTP, validateOTP } from '../utils/otp';
import { errorMessages } from '../utils/errors';

export class AuthService {
  private userRepo = new UserRepository();
  private familyRepo = new FamilyRepository();
  private memberRepo = new MemberRepository();
  private membershipRepo = new FamilyMembershipRepository();

  async requestOTP(phone: string): Promise<{ otp: string }> {
    const result = requestOTP(phone);
    console.log(`[DEV] OTP for ${phone}: ${result.otp}`);
    return result;
  }

  async verifyOTP(phone: string, otp: string): Promise<{ tempToken: string }> {
    const { valid, attemptsRemaining } = validateOTP(phone, otp);

    if (!valid) {
      if (attemptsRemaining === 0) {
        throw new AppError(
          ErrorCodes.OTP_ATTEMPTS_EXCEEDED,
          errorMessages.OTP_ATTEMPTS_EXCEEDED,
          400,
        );
      }

      throw new AppError(
        ErrorCodes.INVALID_OTP,
        `${errorMessages.INVALID_OTP}. ${attemptsRemaining} attempt${attemptsRemaining === 1 ? '' : 's'} remaining`,
        400,
        [
          {
            message: `${attemptsRemaining} attempt${attemptsRemaining === 1 ? '' : 's'} remaining`,
          },
        ],
      );
    }

    const tempToken = generateTempToken(phone);
    return { tempToken };
  }

  async signup(
    phone: string,
    tempToken: string,
    displayName?: string,
  ): Promise<{
    user: User;
    family: Family;
    member: Member;
    accessToken: string;
    refreshToken: string;
  }> {
    try {
      verifyTempToken(tempToken);
    } catch {
      throw new AppError(ErrorCodes.UNAUTHORIZED, 'Invalid temp token', 401);
    }

    let user = await this.userRepo.findByPhone(phone);
    if (user) {
      throw new AppError(ErrorCodes.PHONE_ALREADY_EXISTS, 'Phone already registered', 400);
    }

    user = await this.userRepo.create(phone, displayName);
    await this.userRepo.updatePhoneVerified(user.userId);

    const family = await this.familyRepo.create(`${displayName || 'My Family'}`, user.userId);

    const member = await this.memberRepo.create(
      family.familyId,
      displayName || 'Self',
      undefined,
      displayName || 'Self',
    );

    await this.memberRepo.linkUser(member.memberId, user.userId);

    await this.membershipRepo.create(user.userId, family.familyId, MembershipRole.ADMIN);

    const accessToken = generateAccessToken({
      userId: user.userId,
      phone: user.phone,
      familyIds: [family.familyId],
    });

    const refreshToken = generateRefreshToken(user.userId);

    return { user, family, member, accessToken, refreshToken };
  }

  async login(
    phone: string,
    tempToken: string,
  ): Promise<{
    user: User;
    familyIds: string[];
    accessToken: string;
    refreshToken: string;
  }> {
    try {
      verifyTempToken(tempToken);
    } catch {
      throw new AppError(ErrorCodes.UNAUTHORIZED, 'Invalid temp token', 401);
    }

    const user = await this.userRepo.findByPhone(phone);
    if (!user) {
      throw new AppError(ErrorCodes.PHONE_NOT_FOUND, 'Phone not registered', 404);
    }

    const memberships = await this.membershipRepo.findByUserId(user.userId);
    const familyIds = memberships.map((m) => m.familyId);

    const accessToken = generateAccessToken({
      userId: user.userId,
      phone: user.phone,
      familyIds,
    });

    const refreshToken = generateRefreshToken(user.userId);

    return { user, familyIds, accessToken, refreshToken };
  }

  async refresh(userId: string): Promise<{ accessToken: string }> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new AppError(ErrorCodes.USER_NOT_FOUND, 'User not found', 404);
    }

    const memberships = await this.membershipRepo.findByUserId(userId);
    const familyIds = memberships.map((m) => m.familyId);

    const accessToken = generateAccessToken({
      userId: user.userId,
      phone: user.phone,
      familyIds,
    });

    return { accessToken };
  }
}
