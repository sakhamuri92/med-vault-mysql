import { Router, Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/AuthService';
import { validate } from '../middleware/validate';
import { auth } from '../middleware/auth';
import {
  RequestOTPSchema,
  VerifyOTPSchema,
  SignupSchema,
  LoginSchema,
} from '../utils/validation';

const router = Router();
const authService = new AuthService();

router.post(
  '/request-otp',
  validate(RequestOTPSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { phone } = req.body;
      const result = await authService.requestOTP(phone);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/verify-otp',
  validate(VerifyOTPSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { phone, otp } = req.body;
      const result = await authService.verifyOTP(phone, otp);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/signup',
  validate(SignupSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { phone, tempToken, displayName } = req.body;
      const result = await authService.signup(phone, tempToken, displayName);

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
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/login',
  validate(LoginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { phone, tempToken } = req.body;
      const result = await authService.login(phone, tempToken);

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
    } catch (error) {
      next(error);
    }
  },
);

router.post('/refresh', auth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId!;
    const result = await authService.refresh(userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post('/logout', auth, (req: Request, res: Response) => {
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
});

export default router;
