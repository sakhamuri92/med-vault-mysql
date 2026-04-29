import { FamilyMembershipRepository } from '../repositories/FamilyMembershipRepository';
import { UserRepository } from '../repositories/UserRepository';
import { FamilyRepository } from '../repositories/FamilyRepository';
import { FamilyMembership, MembershipRole } from '../models/FamilyMembership';

export class FamilyMembershipService {
  private membershipRepository: FamilyMembershipRepository;
  private userRepository: UserRepository;
  private familyRepository: FamilyRepository;

  constructor() {
    this.membershipRepository = new FamilyMembershipRepository();
    this.userRepository = new UserRepository();
    this.familyRepository = new FamilyRepository();
  }

  async addUserToFamily(
    userId: string,
    familyId: string,
    role: MembershipRole = MembershipRole.VIEWER,
  ): Promise<FamilyMembership> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const family = await this.familyRepository.findById(familyId);
    if (!family) {
      throw new Error('Family not found');
    }

    const existingMembership = await this.membershipRepository.findByUserAndFamily(
      userId,
      familyId,
    );
    if (existingMembership) {
      throw new Error('User is already a member of this family');
    }

    return this.membershipRepository.create(userId, familyId, role);
  }

  async getUserFamilyMemberships(userId: string): Promise<FamilyMembership[]> {
    return this.membershipRepository.findByUserId(userId);
  }

  async getFamilyMembers(familyId: string): Promise<FamilyMembership[]> {
    return this.membershipRepository.findByFamilyId(familyId);
  }

  async getUserFamilyRole(userId: string, familyId: string): Promise<MembershipRole | null> {
    const membership = await this.membershipRepository.findByUserAndFamily(userId, familyId);
    return membership ? membership.role : null;
  }

  async updateMembershipRole(
    membershipId: string,
    role: MembershipRole,
  ): Promise<FamilyMembership[]> {
    const [, memberships] = await this.membershipRepository.update(membershipId, { role });
    return memberships;
  }

  async removeUserFromFamily(membershipId: string): Promise<void> {
    await this.membershipRepository.delete(membershipId);
  }
}
