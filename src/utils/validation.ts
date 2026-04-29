import { z } from 'zod';

export const phoneSchema = z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number');

export const RequestOTPSchema = z.object({
  phone: phoneSchema,
});

export const VerifyOTPSchema = z.object({
  phone: phoneSchema,
  otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d+$/, 'OTP must contain only digits'),
});

export const SignupSchema = z.object({
  phone: phoneSchema,
  displayName: z.string().min(1).max(255).optional(),
  tempToken: z.string().min(1),
});

export const LoginSchema = z.object({
  phone: phoneSchema,
  tempToken: z.string().min(1),
});

export const CreateFamilySchema = z.object({
  familyName: z.string().min(1).max(255),
});

export const UpdateFamilySchema = z.object({
  familyName: z.string().min(1).max(255).optional(),
});

export const CreateMemberSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().max(100).optional(),
  displayName: z.string().max(255).optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: z.enum(['M', 'F', 'O']).optional(),
  bloodGroup: z.enum(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']).optional(),
  relationshipToHead: z.string().max(50).optional(),
});

export const UpdateMemberSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().max(100).optional(),
  displayName: z.string().max(255).optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: z.enum(['M', 'F', 'O']).optional(),
  bloodGroup: z.enum(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']).optional(),
  relationshipToHead: z.string().max(50).optional(),
});

export const CreateDocumentSchema = z.object({
  documentType: z.enum([
    'lab_report',
    'prescription',
    'doctor_visit',
    'vaccination',
    'bill',
    'hospitalization',
    'other',
  ]),
  title: z.string().min(1).max(255),
  fileUrl: z.string().url(),
  documentDate: z.string().datetime().optional(),
  notes: z.string().max(5000).optional(),
});

export const UpdateDocumentSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  documentType: z
    .enum([
      'lab_report',
      'prescription',
      'doctor_visit',
      'vaccination',
      'bill',
      'hospitalization',
      'other',
    ])
    .optional(),
  documentDate: z.string().datetime().optional(),
  notes: z.string().max(5000).optional(),
});
