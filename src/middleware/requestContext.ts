import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../config/logger';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      id: string;
      startTime: number;
      userId?: string;
    }
  }
}

export function requestContext(req: Request, res: Response, next: NextFunction): void {
  req.id = uuidv4();
  req.startTime = Date.now();

  const originalSend = res.send;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  res.send = function (data: any) {
    const duration = Date.now() - req.startTime;
    const statusCode = res.statusCode;

    if (statusCode >= 400) {
      logger.warn('Request failed', {
        requestId: req.id,
        method: req.method,
        path: req.path,
        statusCode,
        duration,
        userId: req.userId,
      });
    } else {
      logger.debug('Request completed', {
        requestId: req.id,
        method: req.method,
        path: req.path,
        statusCode,
        duration,
        userId: req.userId,
      });
    }

    return originalSend.call(this, data);
  };

  next();
}
