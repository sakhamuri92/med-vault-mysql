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
  OTP_REQUEST_RATE_LIMITED: 'OTP_REQUEST_RATE_LIMITED',
  OTP_ATTEMPTS_EXCEEDED: 'OTP_ATTEMPTS_EXCEEDED',
  OTP_EXPIRED: 'OTP_EXPIRED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
};

export const errorCodeHttpStatus: Record<string, number> = {
  PHONE_NOT_FOUND: 404,
  PHONE_ALREADY_EXISTS: 409,
  USER_NOT_FOUND: 404,
  FAMILY_NOT_FOUND: 404,
  MEMBER_NOT_FOUND: 404,
  DOCUMENT_NOT_FOUND: 404,
  INVALID_OTP: 400,
  OTP_REQUEST_RATE_LIMITED: 429,
  OTP_ATTEMPTS_EXCEEDED: 400,
  OTP_EXPIRED: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  VALIDATION_ERROR: 400,
  INTERNAL_ERROR: 500,
};

export const errorMessages: Record<string, string> = {
  PHONE_NOT_FOUND: 'Phone number not found',
  PHONE_ALREADY_EXISTS: 'Phone number already exists',
  USER_NOT_FOUND: 'User not found',
  FAMILY_NOT_FOUND: 'Family not found',
  MEMBER_NOT_FOUND: 'Member not found',
  DOCUMENT_NOT_FOUND: 'Document not found',
  INVALID_OTP: 'Invalid OTP',
  OTP_REQUEST_RATE_LIMITED: 'Too many OTP requests. Try again in {secondsRemaining} seconds',
  OTP_ATTEMPTS_EXCEEDED: 'Maximum verification attempts exceeded. Request a new OTP',
  OTP_EXPIRED: 'OTP has expired',
  UNAUTHORIZED: 'Unauthorized',
  FORBIDDEN: 'Forbidden',
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'Internal server error',
};
