import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [key: string]: { count: number; resetTime: number };
}

const authStore: RateLimitStore = {};
const apiStore: RateLimitStore = {};

// Cleanup old entries every 60 seconds
setInterval(() => {
  const now = Date.now();
  Object.keys(authStore).forEach((key) => {
    if (authStore[key].resetTime < now) {
      delete authStore[key];
    }
  });
  Object.keys(apiStore).forEach((key) => {
    if (apiStore[key].resetTime < now) {
      delete apiStore[key];
    }
  });
}, 60000);

function createRateLimiter(
  store: RateLimitStore,
  maxRequests: number,
  windowMs: number,
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = (req.ip || req.socket.remoteAddress || '').toString();
    const now = Date.now();
    const key = ip;

    if (!store[key]) {
      store[key] = { count: 0, resetTime: now + windowMs };
    }

    if (store[key].resetTime < now) {
      store[key] = { count: 0, resetTime: now + windowMs };
    }

    store[key].count++;

    if (store[key].count > maxRequests) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded',
        retryAfter: Math.ceil((store[key].resetTime - now) / 1000),
      });
      return;
    }

    next();
  };
}

// Auth endpoints: 5 requests per 15 minutes
export const authRateLimiter = createRateLimiter(authStore, 5, 15 * 60 * 1000);

// API endpoints: 100 requests per 15 minutes
export const apiRateLimiter = createRateLimiter(apiStore, 100, 15 * 60 * 1000);
