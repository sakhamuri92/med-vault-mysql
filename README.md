# MedVault MySQL Backend - Phase 1

A modern Node.js + TypeScript + Express backend for a family medical records management system. Uses MySQL for data storage, JWT for authentication, and phone-based OTP login.

## Quick Start

### 1. Prerequisites
- Node.js 22+
- MySQL 8.0+ (or Docker)
- npm 11.6.2+

### 2. Installation (with Docker)
```bash
# Clone repository
cd /Users/venky/Documents/med-vault-mysql

# Install dependencies
npm install

# Start services with Docker Compose
docker-compose up -d

# App will auto-sync database schema on startup
# Health check: curl http://localhost:3000/health
```

### 3. Installation (Local MySQL)
```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your database credentials
nano .env

# Create MySQL database and user
mysql -u root -p < setup-database.sql

# OR manually:
mysql -u root -p
> CREATE DATABASE medvault_v2;
> CREATE USER 'medvault_user'@'localhost' IDENTIFIED BY 'medvault_pass';
> GRANT ALL PRIVILEGES ON medvault_v2.* TO 'medvault_user'@'localhost';
> FLUSH PRIVILEGES;

# Start development server
npm run dev
```

Server will be available at: `http://localhost:3000`

**Health Check:** `curl http://localhost:3000/health`

## Project Structure

```
src/
├── config/           # Configuration (database, auth, constants)
├── controllers/      # Request handlers (parse req/res, delegate to services)
├── middleware/       # Express middleware (auth, validation, error handling)
├── models/           # Sequelize ORM models (define database schemas)
├── repositories/     # Data access layer (database queries)
├── services/         # Business logic (core functionality)
├── routes/           # API route definitions
├── utils/            # Utility functions and helpers
├── migrations/       # Database migrations (schema changes)
└── index.ts          # Application entry point
```

## Available Commands

```bash
# Development
npm run dev              # Start server with hot reload
npm run typecheck        # Check TypeScript types
npm run lint             # Check code style
npm run lint:fix         # Auto-fix code style issues
npm run format           # Format code with Prettier

# Production
npm run build            # Compile TypeScript to JavaScript
npm start                # Run compiled code

# Database
npm run migrate          # Run pending migrations
npm run migrate:undo     # Rollback last migration
npm run migrate:create   # Create new migration file
```

## API Documentation

### Base URL
- Development: `http://localhost:3000/api/v2`
- Production: `https://api.medvault.app/api/v2`

### Authentication Flow

All auth endpoints are at `/api/v2/auth/*`

#### 1. Request OTP
```bash
POST /api/v2/auth/request-otp
Body: {
  "phone": "+919876543210"
}
Response: {
  "message": "OTP sent",
  "otp": "123456"  # Dev only - printed to console
}
```

#### 2. Verify OTP
```bash
POST /api/v2/auth/verify-otp
Body: {
  "phone": "+919876543210",
  "otp": "123456"
}
Response: {
  "tempToken": "jwt-token-valid-for-5-minutes"
}
```

#### 3. Signup (New User)
```bash
POST /api/v2/auth/signup
Body: {
  "phone": "+919876543210",
  "tempToken": "jwt-from-verify-otp",
  "displayName": "John Doe"
}
Response: {
  "accessToken": "jwt-valid-for-15-minutes",
  "user": {
    "userId": "uuid",
    "phone": "+919876543210",
    "displayName": "John Doe"
  },
  "family": {
    "familyId": "uuid",
    "familyName": "Doe Family"
  }
}
Headers: Set-Cookie: refreshToken=jwt-valid-for-7-days; HttpOnly
```

#### 4. Login (Existing User)
```bash
POST /api/v2/auth/login
Body: {
  "phone": "+919876543210",
  "tempToken": "jwt-from-verify-otp"
}
Response: {
  "accessToken": "jwt-valid-for-15-minutes",
  "user": {
    "userId": "uuid",
    "phone": "+919876543210",
    "displayName": "John Doe"
  },
  "familyIds": ["uuid1", "uuid2"]
}
Headers: Set-Cookie: refreshToken=jwt-valid-for-7-days; HttpOnly
```

#### 5. Refresh Token
```bash
POST /api/v2/auth/refresh
Headers: Authorization: Bearer {accessToken}
Response: {
  "accessToken": "new-jwt-valid-for-15-minutes"
}
```

#### 6. Logout
```bash
POST /api/v2/auth/logout
Headers: Authorization: Bearer {accessToken}
Response: {
  "message": "Logged out successfully"
}
Headers: Set-Cookie: refreshToken=; expires=past-date
```

### Family Endpoints

All endpoints require `Authorization: Bearer {accessToken}` header

#### Get All Families
```bash
GET /api/v2/families
Response: [{
  "familyId": "uuid",
  "familyName": "Doe Family",
  "createdByUserId": "uuid",
  "createdAt": "2026-04-28T10:00:00Z"
}]
```

#### Get Family with Members
```bash
GET /api/v2/families/:familyId
Response: {
  "familyId": "uuid",
  "familyName": "Doe Family",
  "members": [...]  # See Member schema below
}
```

#### Create Family
```bash
POST /api/v2/families
Body: {
  "familyName": "Doe Family"
}
Response: {
  "familyId": "uuid",
  "familyName": "Doe Family",
  "createdByUserId": "uuid"
}
```

#### Update Family
```bash
PUT /api/v2/families/:familyId
Body: {
  "familyName": "Updated Family Name"
}
Response: { "message": "Family updated" }
```

#### Delete Family
```bash
DELETE /api/v2/families/:familyId
Response: { "message": "Family deleted" }
```

### Member Endpoints

#### Add Member to Family
```bash
POST /api/v2/families/:familyId/members
Body: {
  "firstName": "Jane",
  "lastName": "Doe",
  "dateOfBirth": "1985-06-15",
  "gender": "F",
  "bloodGroup": "O+",
  "relationshipToHead": "spouse"
}
Response: {
  "memberId": "uuid",
  "firstName": "Jane",
  "lastName": "Doe",
  "displayName": "Jane Doe",
  "dateOfBirth": "1985-06-15",
  "gender": "F",
  "bloodGroup": "O+"
}
```

#### Get Member Details
```bash
GET /api/v2/families/:familyId/members/:memberId
Response: { ... member object ... }
```

#### Update Member
```bash
PUT /api/v2/families/:familyId/members/:memberId
Body: {
  "firstName": "Jane",
  "lastName": "Doe",
  "dateOfBirth": "1985-06-15"
}
Response: { "message": "Member updated" }
```

#### Delete Member
```bash
DELETE /api/v2/families/:familyId/members/:memberId
Response: { "message": "Member deleted" }
```

### Document Endpoints

#### Upload Document
```bash
POST /api/v2/members/:memberId/documents
Body: FormData {
  title: "Lab Report",
  documentType: "lab_report",  # enum: lab_report, prescription, doctor_visit, vaccination, bill, hospitalization, other
  file: <binary>,
  documentDate: "2026-04-28",
  notes: "Annual checkup results"
}
Response: {
  "documentId": "uuid",
  "memberId": "uuid",
  "title": "Lab Report",
  "documentType": "lab_report",
  "fileUrl": "https://storage.example.com/...",
  "createdAt": "2026-04-28T10:00:00Z"
}
```

#### Get Documents for Member
```bash
GET /api/v2/members/:memberId/documents
Response: [{
  "documentId": "uuid",
  "title": "Lab Report",
  "documentType": "lab_report",
  "fileUrl": "https://...",
  "documentDate": "2026-04-28"
}]
```

#### Get Document Details
```bash
GET /api/v2/members/:memberId/documents/:documentId
Response: { ... full document object ... }
```

#### Update Document
```bash
PUT /api/v2/members/:memberId/documents/:documentId
Body: {
  "title": "Updated Title",
  "notes": "Updated notes"
}
Response: { "message": "Document updated" }
```

#### Delete Document
```bash
DELETE /api/v2/members/:memberId/documents/:documentId
Response: { "message": "Document deleted" }
```

## Testing with Postman

### Import Collection
1. Open Postman
2. `File` → `Import` → Select `postman-collection.json`
3. Set up environment (see POSTMAN_IMPORT_GUIDE.md for details)

### Test Workflow
```
1. Health Check
   GET /health → Verify server is running

2. Auth Flow (OTP-based)
   POST /api/v2/auth/request-otp → Get OTP
   POST /api/v2/auth/verify-otp → Get tempToken
   POST /api/v2/auth/signup → Create account & get accessToken

3. Family Management
   GET /api/v2/families → List families
   POST /api/v2/families → Create family
   GET /api/v2/families/:familyId → Get family with members

4. Member Management
   POST /api/v2/families/:familyId/members → Add member
   GET /api/v2/families/:familyId/members/:memberId → Get member

5. Documents
   POST /api/v2/members/:memberId/documents → Upload document
   GET /api/v2/members/:memberId/documents → List documents

6. Token Refresh
   POST /api/v2/auth/refresh → Get new accessToken

7. Logout
   POST /api/v2/auth/logout → End session
```

See `POSTMAN_IMPORT_GUIDE.md` for detailed instructions and variable setup.

## Configuration

### Environment Variables (.env)

See `.env.example` for the complete list. Key variables:

```bash
# Database (MySQL 8.0+)
DB_HOST=mysql              # or localhost for local setup
DB_PORT=3306
DB_NAME=medvault_v2
DB_USER=medvault_user
DB_PASSWORD=medvault_pass

# JWT Authentication
JWT_SECRET=change-this-in-production
JWT_EXPIRY=15m             # Access token duration
REFRESH_TOKEN_EXPIRY=7d    # Refresh token duration (stored in HTTP-only cookie)

# Server
NODE_ENV=development       # or production
PORT=3000

# OTP Configuration
OTP_EXPIRY_SECONDS=900     # 15 minutes
```

### Code Style & Quality

Pre-commit checks via Husky:
- **ESLint**: TypeScript best practices (flat config)
- **Prettier**: Automatic formatting (2-space indent)
- **TypeScript**: Strict type checking (`--strict`)

Manual checks:
```bash
npm run lint              # Check code style
npm run lint:fix          # Auto-fix issues
npm run format            # Format with Prettier
npm run typecheck         # Type check without building
```

## Architecture Pattern

```
HTTP Request
    ↓
Route (Mount middleware chain & route handler)
    ↓
Middleware Stack:
  1. requestContext (UUID, duration tracking)
  2. validate (Zod schema)
  3. auth (JWT Bearer token)
    ↓
Controller (Parse req/res)
    ↓
Service (Business logic)
    ↓
Repository (Database queries)
    ↓
Sequelize Model (ORM)
    ↓
MySQL Database
    ↓
Error Handler (Centralized)
    ↓
HTTP Response (JSON)
```

**Key files:**
- **Routes** `src/routes/*.ts` — Define endpoints and middleware chains
- **Middleware** `src/middleware/*.ts` — Auth, validation, error handling
- **Controllers** `src/controllers/*.ts` — Parse requests, call services
- **Services** `src/services/*.ts` — Business logic and data transformations
- **Repositories** `src/repositories/*.ts` — All database queries
- **Models** `src/models/*.ts` — Sequelize ORM model definitions

## Security Features

### Authentication & Authorization
- **Phone-based OTP**: 6-digit codes, 15-minute expiry
- **JWT Tokens**: 
  - Access tokens: 15-minute validity (in response body)
  - Refresh tokens: 7-day validity (in HTTP-only cookie)
- **Token Verification**: Bearer token in `Authorization` header

### Data Protection
- **SQL Injection Protection**: Sequelize parameterized queries
- **Input Validation**: Zod schemas on all requests with field-level errors
- **Soft Deletes**: All models use `isActive` boolean instead of hard deletes
- **Error Handling**: Structured JSON error responses (no stack traces in production)

### Future Security (Phase 2)
- [ ] Rate limiting per endpoint
- [ ] Audit logging (user actions)
- [ ] Role-based access control (admin/viewer)
- [ ] 2FA (TOTP)
- [ ] API key authentication for service-to-service

## Development Workflow

### Creating a New Endpoint

1. **Define Model** in `src/models/` (if new table)
2. **Define Route** in `src/routes/`
3. **Create Controller** in `src/controllers/`
4. **Implement Service** in `src/services/`
5. **Add Repository** in `src/repositories/`
6. **Add Validation** in `src/utils/validation.ts` (Zod schema)
7. **Test** in Postman
8. **Format & Lint** before committing

### Example: Add Member Endpoint (Pattern Used)

```typescript
// 1. Model (src/models/Member.ts)
export const Member = sequelize.define('Member', {
  memberId: { type: DataTypes.UUID, primaryKey: true },
  firstName: { type: DataTypes.STRING, allowNull: false },
  // ... other fields
});

// 2. Route (src/routes/members.ts)
router.post('/:familyId/members', auth, validate(addMemberSchema), memberController.add);

// 3. Controller (src/controllers/MemberController.ts)
export const add = async (req: Request, res: Response) => {
  const member = await memberService.addMember(req.body);
  res.status(201).json(member);
};

// 4. Service (src/services/MemberService.ts)
export const addMember = async (data: AddMemberDTO) => {
  // Validate business logic, call repository
  return memberRepository.create(data);
};

// 5. Repository (src/repositories/MemberRepository.ts)
export const create = async (data: AddMemberDTO) => {
  return Member.create(data);
};

// 6. Validation (src/utils/validation.ts)
export const addMemberSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().optional(),
  // ... other fields
});

// 7. Test in Postman
POST /api/v2/families/:familyId/members
```

## Database Schema

All tables use UUID primary keys and include `createdAt`/`updatedAt` timestamps. Soft deletes via `isActive` boolean.

### Core Tables

**app_user**
- `userId` (UUID, PK)
- `phone` (string, unique) — Phone number in E.164 format
- `phoneVerifiedAt` (datetime, nullable) — When phone was verified
- `displayName` (string, nullable)
- `isActive` (boolean, default: true)

**family**
- `familyId` (UUID, PK)
- `familyName` (string)
- `createdByUserId` (UUID, FK → app_user)
- `isActive` (boolean, default: true)

**member**
- `memberId` (UUID, PK)
- `familyId` (UUID, FK → family)
- `linkedUserId` (UUID, FK → app_user, nullable) — Links member to registered user
- `firstName` (string)
- `lastName` (string, nullable)
- `displayName` (string, nullable)
- `dateOfBirth` (datetime, nullable)
- `gender` (enum: M, F, O)
- `bloodGroup` (enum: O+, O-, A+, A-, B+, B-, AB+, AB-)
- `relationshipToHead` (string, nullable)
- `displayOrder` (integer, default: 0)
- `isActive` (boolean, default: true)

**document**
- `documentId` (UUID, PK)
- `memberId` (UUID, FK → member)
- `documentType` (enum: lab_report, prescription, doctor_visit, vaccination, bill, hospitalization, other)
- `title` (string)
- `documentDate` (datetime, nullable)
- `fileUrl` (string)
- `notes` (text, nullable)
- `isActive` (boolean, default: true)

**family_membership**
- `membershipId` (UUID, PK)
- `userId` (UUID, FK → app_user)
- `familyId` (UUID, FK → family)
- `role` (enum: admin, viewer, default: viewer)
- Unique constraint on (userId, familyId)

## Error Codes

All error responses follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": { ... }
  }
}
```

**Common error codes:**

| Code | Status | Description |
|------|--------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed (includes field-level errors) |
| `INVALID_OTP` | 400 | OTP is invalid or has expired |
| `OTP_EXPIRED` | 400 | OTP has expired (beyond 15 minutes) |
| `PHONE_ALREADY_EXISTS` | 400 | Phone number already registered |
| `PHONE_NOT_FOUND` | 404 | Phone number not registered |
| `USER_NOT_FOUND` | 404 | User account not found |
| `FAMILY_NOT_FOUND` | 404 | Family not found |
| `MEMBER_NOT_FOUND` | 404 | Family member not found |
| `DOCUMENT_NOT_FOUND` | 404 | Document not found |
| `UNAUTHORIZED` | 401 | Missing or invalid JWT token |
| `FORBIDDEN` | 403 | User does not have permission |
| `INTERNAL_ERROR` | 500 | Server error (no details in production) |

## Troubleshooting

### Docker Setup
```bash
# Check services are running
docker-compose ps

# View logs
docker-compose logs -f app
docker-compose logs -f mysql

# Restart services
docker-compose restart

# Clean up and start fresh
docker-compose down -v
docker-compose up -d
```

### Server won't start
```bash
# Check port 3000 is available
lsof -i :3000

# Verify .env file exists
ls -la .env

# Check database connection
mysql -u medvault_user -p -h localhost medvault_v2
```

### Linting & Type Errors
```bash
npm run lint:fix       # Auto-fix ESLint issues
npm run format         # Format with Prettier
npm run typecheck      # Check TypeScript types
```

### OTP Issues in Development
- OTP codes are printed to console: `[DEV] OTP for {phone}: {otp}`
- Check application logs for the 6-digit code
- OTP expires after 15 minutes (900 seconds)
- Can request new OTP immediately

### Database Connection
```bash
# Verify MySQL is running
docker-compose logs mysql | tail -20

# Check database exists
mysql -u root -p -e "SHOW DATABASES;"

# Check user permissions
mysql -u root -p -e "SHOW GRANTS FOR 'medvault_user'@'localhost';"

# Restart MySQL
docker-compose restart mysql
```

## Phase 2 Roadmap

Planned enhancements:

- [ ] Cloud file storage (S3/Supabase)
- [ ] Document OCR and AI extraction
- [ ] Real-time notifications (WebSocket)
- [ ] Rate limiting per endpoint
- [ ] Role-based access control (RBAC)
- [ ] Audit logging (user actions)
- [ ] Database optimization (indexes, caching)
- [ ] Redis cache layer
- [ ] Full-text search
- [ ] Mobile API optimization
- [ ] Batch operations
- [ ] Scheduled jobs (cron)
- [ ] Analytics dashboard
- [ ] Email notifications

## Implementation Checklist

Tasks completed in Phase 1:

- [x] Task 1: Project setup & dependencies
- [x] Task 2: Database configuration & Sequelize models
- [x] Task 3: Auth routes & OTP service
- [x] Task 4: Family & member CRUD routes
- [x] Task 5: Document upload & management routes
- [x] Task 6: Error handling & middleware
- [x] Task 7: Request validation (Zod schemas)
- [x] Task 8: Repository pattern for all data access
- [x] Task 9: Structured logging & request context
- [x] Task 10: Docker setup (Dockerfile + docker-compose.yml)
- [x] Task 11: Postman collection (31 endpoints)
- [x] Task 12: Integration test script
- [x] Task 13: Code quality (ESLint, Prettier, TypeScript)
- [x] Task 14: Documentation (README.md)
- [x] Task 15: Environment configuration (.env.example)
- [x] Task 16: Update CLAUDE.md
- [x] Task 17: Final verification

## Resources

- [Express.js Docs](https://expressjs.com/)
- [Sequelize ORM](https://sequelize.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [MySQL 8.0 Documentation](https://dev.mysql.com/doc/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)
- [Zod Schema Validation](https://zod.dev/)
- [Postman API Testing](https://learning.postman.com/)

## License

Proprietary - MedVault

## Support

For issues or questions, contact: venkatesh.sakhamurir3@gmail.com
