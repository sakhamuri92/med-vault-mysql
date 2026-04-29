export interface ErrorDetails {
  field?: string;
  message: string;
}

export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = 500,
    public details?: ErrorDetails[],
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function createError(
  code: string,
  message: string,
  statusCode: number = 500,
  details?: ErrorDetails[],
): AppError {
  return new AppError(code, message, statusCode, details);
}

export const ErrorCodes = {
  PHONE_NOT_FOUND: 'PHONE_NOT_FOUND',
  PHONE_ALREADY_EXISTS: 'PHONE_ALREADY_EXISTS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  FAMILY_NOT_FOUND: 'FAMILY_NOT_FOUND',
  MEMBER_NOT_FOUND: 'MEMBER_NOT_FOUND',
  DOCUMENT_NOT_FOUND: 'DOCUMENT_NOT_FOUND',
  INVALID_OTP: 'INVALID_OTP',
  OTP_EXPIRED: 'OTP_EXPIRED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
};
