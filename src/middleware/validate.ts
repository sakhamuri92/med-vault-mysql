import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { AppError, ErrorCodes } from '../utils/errors';

export function validate(schema: ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      const details =
        error.errors?.map((err: any) => ({
          field: err.path.join('.'),
          message: err.message,
        })) || [];

      const appError = new AppError(ErrorCodes.VALIDATION_ERROR, 'Validation failed', 400, details);

      res.status(appError.statusCode).json({
        code: appError.code,
        message: appError.message,
        details: appError.details,
      });
    }
  };
}
