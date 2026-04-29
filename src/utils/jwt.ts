import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { env } from '../config/env';

export interface AccessTokenPayload {
  userId: string;
  phone: string;
  familyIds: string[];
}

export interface TempTokenPayload {
  phone: string;
  isVerified: boolean;
}

export function generateAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRY as StringValue | number,
  });
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign({ userId }, env.JWT_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRY as StringValue | number,
  });
}

export function generateTempToken(phone: string): string {
  return jwt.sign({ phone, isVerified: false }, env.JWT_SECRET, {
    expiresIn: '10m',
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    return jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
  } catch {
    throw new Error('Invalid or expired access token');
  }
}

export function verifyRefreshToken(token: string): { userId: string } {
  try {
    return jwt.verify(token, env.JWT_SECRET) as { userId: string };
  } catch {
    throw new Error('Invalid or expired refresh token');
  }
}

export function verifyTempToken(token: string): TempTokenPayload {
  try {
    return jwt.verify(token, env.JWT_SECRET) as TempTokenPayload;
  } catch {
    throw new Error('Invalid or expired temp token');
  }
}
