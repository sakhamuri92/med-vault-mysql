import { Request, Response, NextFunction } from 'express';
import { AppError, ErrorCodes } from '../utils/errors';
import { logger } from '../config/logger';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    logger.warn('AppError caught', {
      requestId: req.id,
      code: err.code,
      message: err.message,
      statusCode: err.statusCode,
      userId: req.userId,
    });

    res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
      details: err.details,
    });
  } else {
    logger.error('Unexpected error', {
      requestId: req.id,
      message: err.message,
      stack: err.stack,
      userId: req.userId,
    });

    res.status(500).json({
      code: ErrorCodes.INTERNAL_ERROR,
      message: 'Internal server error',
    });
  }
}
