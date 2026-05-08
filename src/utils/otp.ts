import { cache } from './cache';
import { AppError, ErrorCodes, errorCodeHttpStatus, errorMessages } from './errors';

export function generateRandomOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function storeOTP(phone: string, otp: string): void {
  const cacheKey = `otp:${phone}`;
  const attemptKey = `otp:attempt:${phone}`;

  // Reset attempt counter when new OTP is requested
  cache.delete(attemptKey);
  cache.set(cacheKey, otp, 900);
}

export function requestOTP(phone: string): { otp: string } {
  const rateLimitKey = `otp:lastRequest:${phone}`;
  const lastRequestTime = cache.get(rateLimitKey) as number | undefined;

  if (lastRequestTime !== undefined && lastRequestTime !== null) {
    const nowMs = Date.now();
    const diffMs = nowMs - lastRequestTime;
    const secondsRemaining = Math.ceil(30 - diffMs / 1000);
    const message = errorMessages.OTP_REQUEST_RATE_LIMITED.replace(
      '{secondsRemaining}',
      String(Math.max(0, secondsRemaining)),
    );
    throw new AppError(
      ErrorCodes.OTP_REQUEST_RATE_LIMITED,
      message,
      errorCodeHttpStatus.OTP_REQUEST_RATE_LIMITED,
    );
  }

  const otp = generateRandomOTP();
  storeOTP(phone, otp);
  cache.set(rateLimitKey, Date.now(), 30);

  return { otp };
}

export function validateOTP(
  phone: string,
  otp: string,
): { valid: boolean; attemptsRemaining: number } {
  const cacheKey = `otp:${phone}`;
  const attemptKey = `otp:attempt:${phone}`;

  const storedOTP = cache.get(cacheKey);

  if (!storedOTP) {
    return { valid: false, attemptsRemaining: 0 };
  }

  const currentAttempts = (cache.get(attemptKey) as number) || 0;

  if (storedOTP !== otp) {
    const newAttempts = currentAttempts + 1;

    if (newAttempts >= 5) {
      cache.delete(cacheKey);
      cache.delete(attemptKey);
      return { valid: false, attemptsRemaining: 0 };
    }

    cache.set(attemptKey, newAttempts, 900);
    return { valid: false, attemptsRemaining: 5 - newAttempts };
  }

  cache.delete(cacheKey);
  cache.delete(attemptKey);
  return { valid: true, attemptsRemaining: 0 };
}
