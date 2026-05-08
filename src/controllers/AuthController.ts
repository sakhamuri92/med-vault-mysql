import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { AppError, ErrorCodes } from '../utils/errors';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async requestOTP(req: Request, res: Response): Promise<void> {
    const { phone } = req.body;
    const result = await this.authService.requestOTP(phone);
    res.json(result);
  }

  async verifyOtp(req: Request, res: Response): Promise<void> {
    try {
      const { phone, otp } = req.body;
      const result = await this.authService.verifyOTP(phone, otp);
      res.json(result);
    } catch (error) {
      // Extract attempt count from error details for formatting
      if (error instanceof AppError) {
        // For INVALID_OTP errors, extract attemptsRemaining from details
        if (error.code === ErrorCodes.INVALID_OTP && error.details && error.details.length > 0) {
          // Details contain the attempt count information
          // Error message is already formatted with attempts in the service
          // Pass the error to the error handler which will serialize all fields
          throw error;
        }

        // For OTP_ATTEMPTS_EXCEEDED, the error message is already appropriate
        if (error.code === ErrorCodes.OTP_ATTEMPTS_EXCEEDED) {
          throw error;
        }
      }

      throw error;
    }
  }

  async signup(req: Request, res: Response): Promise<void> {
    const { phone, tempToken, displayName } = req.body;
    const result = await this.authService.signup(phone, tempToken, displayName);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      accessToken: result.accessToken,
      user: result.user,
      family: result.family,
      member: result.member,
    });
  }

  async login(req: Request, res: Response): Promise<void> {
    const { phone, tempToken } = req.body;
    const result = await this.authService.login(phone, tempToken);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      accessToken: result.accessToken,
      user: result.user,
      familyIds: result.familyIds,
    });
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const userId = req.userId!;
    const result = await this.authService.refresh(userId);
    res.json(result);
  }

  logout(_req: Request, res: Response): void {
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out successfully' });
  }
}
