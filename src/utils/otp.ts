import { cache } from './cache';

export function generateRandomOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function storeOTP(phone: string, otp: string): void {
  const cacheKey = `otp:${phone}`;
  cache.set(cacheKey, otp, 900);
}

export function validateOTP(phone: string, otp: string): boolean {
  const cacheKey = `otp:${phone}`;
  const storedOTP = cache.get(cacheKey);

  if (!storedOTP) {
    return false;
  }

  if (storedOTP !== otp) {
    return false;
  }

  cache.delete(cacheKey);
  return true;
}
