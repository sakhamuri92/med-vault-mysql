# MedVault MySQL Backend - Phase 1

A modern Node.js + TypeScript + Express backend for a family medical records management system. Uses MySQL for data storage, JWT for authentication, and phone-based OTP login.

## Quick Start

### Prerequisites
- Node.js 22+
- npm 11.6.2+
- MySQL 8.0+ (required for local approach, optional for Docker approach)
- Docker & Docker Compose (required for Docker approach, optional for local approach)

### Choose Your Approach

| Aspect | Docker (Recommended) | Local Development |
|--------|---|---|
| **Setup Time** | ~2 minutes | ~5 minutes |
| **MySQL Required** | ❌ No (containerized) | ✅ Yes (must be installed) |
| **Hot Reload** | ✅ Yes (with docker-compose) | ✅ Yes (npm run dev) |
| **Production-Like** | ✅ Yes | ❌ No |
| **For CI/CD** | ✅ Yes | ❌ No |
| **IDE Debugging** | ❌ No | ✅ Yes |

---

## Approach 1: Docker (Recommended)

Best for: Production setup, testing in isolated environment, CI/CD pipelines

### Setup
```bash
cd /Users/venky/Documents/med-vault-mysql

# Install dependencies
npm install

# Start MySQL + Node app containers
docker-compose up -d

# Verify containers are running
docker-compose ps

# You should see:
# medvault-mysql    ✓ running
# medvault-api-v2   ✓ running
```

### Access the Server
```bash
# Health check (verify server is running)
curl http://localhost:3000/health

# Expected response:
# {"status":"ok","timestamp":"2026-05-08T..."}
```

### View Logs
```bash
# App logs
docker-compose logs -f app

# Database logs
docker-compose logs -f mysql

# Both together
docker-compose logs -f
```

### Stop Services
```bash
# Stop but keep data
docker-compose stop

# Stop and remove containers (keeps data volume)
docker-compose down

# Stop and delete everything (removes data)
docker-compose down -v
```

### Query MySQL Data Inside Container

**Connect to MySQL CLI:**
```bash
# Open MySQL shell in the container
docker-compose exec mysql mysql -u medvault_user -pmedvault_pass medvault_v2

# You'll see the MySQL prompt: mysql>
```

**View All Tables:**
```sql
SHOW TABLES;
```

**Expected output:**
```
+------------------------+
| Tables_in_medvault_v2  |
+------------------------+
| app_user               |
| family                 |
| member                 |
| document               |
| family_membership      |
+------------------------+
```

**View Table Schema:**
```sql
-- View structure of a specific table
DESCRIBE app_user;
DESCRIBE family;
DESCRIBE member;
DESCRIBE document;
DESCRIBE family_membership;
```

**Query Data:**
```sql
-- View all users
SELECT * FROM app_user;

-- View all families
SELECT * FROM family;

-- View all members with their family and linked user info
SELECT * FROM member;

-- View all documents
SELECT * FROM document;

-- View family memberships (who belongs to which family)
SELECT * FROM family_membership;
```

**Useful Queries:**
```sql
-- Count records in each table
SELECT 'app_user' as table_name, COUNT(*) as count FROM app_user
UNION ALL
SELECT 'family', COUNT(*) FROM family
UNION ALL
SELECT 'member', COUNT(*) FROM member
UNION ALL
SELECT 'document', COUNT(*) FROM document;

-- View user with their families
SELECT 
  u.userId,
  u.phone,
  u.displayName,
  f.familyId,
  f.familyName,
  fm.role
FROM app_user u
LEFT JOIN family_membership fm ON u.userId = fm.userId
LEFT JOIN family f ON fm.familyId = f.familyId
ORDER BY u.userId, f.familyId;

-- View family with all members
SELECT 
  f.familyId,
  f.familyName,
  m.memberId,
  m.displayName,
  m.relationshipToHead
FROM family f
LEFT JOIN member m ON f.familyId = m.familyId
ORDER BY f.familyId, m.displayName;

-- View documents by member
SELECT 
  m.displayName as memberName,
  d.documentId,
  d.title,
  d.documentType,
  d.documentDate
FROM member m
LEFT JOIN document d ON m.memberId = d.memberId
ORDER BY m.displayName, d.documentDate DESC;

-- View soft-deleted vs active records
SELECT 'app_user' as table_name, 
  SUM(CASE WHEN isActive = 1 THEN 1 ELSE 0 END) as active,
  SUM(CASE WHEN isActive = 0 THEN 1 ELSE 0 END) as deleted
FROM app_user
UNION ALL
SELECT 'family', 
  SUM(CASE WHEN isActive = 1 THEN 1 ELSE 0 END),
  SUM(CASE WHEN isActive = 0 THEN 1 ELSE 0 END)
FROM family;
```

**Exit MySQL:**
```sql
EXIT;
```

---

**Or Query Without Entering Shell:**
```bash
# Single query without opening interactive shell
docker-compose exec mysql mysql -u medvault_user -pmedvault_pass medvault_v2 -e "SELECT * FROM app_user;"

# View table schema
docker-compose exec mysql mysql -u medvault_user -pmedvault_pass medvault_v2 -e "DESCRIBE member;"

# View all tables
docker-compose exec mysql mysql -u medvault_user -pmedvault_pass medvault_v2 -e "SHOW TABLES;"

# Count records in all tables
docker-compose exec mysql mysql -u medvault_user -pmedvault_pass medvault_v2 -e "SELECT COUNT(*) as app_user_count FROM app_user; SELECT COUNT(*) as family_count FROM family; SELECT COUNT(*) as member_count FROM member;"
```

---

**View MySQL Logs:**
```bash
# Stream MySQL logs
docker-compose logs -f mysql

# View last 50 lines
docker-compose logs --tail 50 mysql
```

---

## Approach 2: Local Development (npm run dev)

Best for: Active development, debugging, IDE integration

### Prerequisites: Install MySQL

**macOS (Homebrew):**
```bash
brew install mysql
brew services start mysql
```

**macOS (Manual Installation):**
```bash
# Install MySQL from https://dev.mysql.com/downloads/mysql/
# Or use DMG installer
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install mysql-server
sudo systemctl start mysql
```

**Windows:**
```bash
# Download installer: https://dev.mysql.com/downloads/mysql/
# Run installer and follow prompts
```

### Setup

**1. Create database and user:**
```bash
mysql -u root -p
```

Then run these SQL commands:
```sql
CREATE DATABASE medvault_v2;
CREATE USER 'medvault_user'@'localhost' IDENTIFIED BY 'medvault_pass';
GRANT ALL PRIVILEGES ON medvault_v2.* TO 'medvault_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**2. Configure environment:**
```bash
cd /Users/venky/Documents/med-vault-mysql

# Copy example config
cp .env.example .env

# Verify .env has these values (should already be correct):
# DB_HOST=localhost
# DB_PORT=3306
# DB_NAME=medvault_v2
# DB_USER=medvault_user
# DB_PASSWORD=medvault_pass
```

**3. Install dependencies:**
```bash
npm install
```

**4. Start the server:**
```bash
npm run dev
```

You should see:
```
[INFO] 21:58:24 ts-node-dev ver. 2.0.0
{"level":"info","message":"Starting MedVault backend server..."}
{"level":"info","message":"Database connected successfully"}
{"level":"info","message":"Database synchronized"}
{"level":"info","message":"Server running on port 3000"}
```

### Access the Server
```bash
# Health check
curl http://localhost:3000/health

# Expected response:
# {"status":"ok","timestamp":"2026-05-08T..."}
```

---

## After Server Starts

Server will be available at: `http://localhost:3000`

**Test the API:**
```bash
# Health check endpoint
curl http://localhost:3000/health

# Request OTP
curl -X POST http://localhost:3000/api/v2/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210"}'
```

**Import Postman Collection:**
1. Open Postman
2. Click `Import` → Select `postman-collection.json`
3. Set `baseUrl` variable to `http://localhost:3000`
4. Start testing (see POSTMAN_IMPORT_GUIDE.md for details)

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

### Step 1: Import Collection
1. Open Postman
2. Click `Import` (top left) → Select `postman-collection.json`
3. Click `Import` again to confirm

You'll see 6 request groups with 24 endpoints total.

### Step 2: Understand Collection Variables

The collection includes these variables that auto-populate as you test:

| Variable | Initial Value | Updates After | Purpose |
|----------|---|---|---|
| `baseUrl` | `http://localhost:3000` | Never | Base URL for all requests |
| `phone` | `+919876543210` | Manual | Phone number (change per test) |
| `tempToken` | (empty) | Verify OTP | Temporary token valid 5 minutes |
| `accessToken` | (empty) | Signup/Login | JWT token valid 15 minutes |
| `familyId` | (empty) | Signup/Create Family | UUID of family |
| `memberId` | (empty) | Add Member | UUID of family member |
| `documentId` | (empty) | Upload Document | UUID of document |

### Step 3: Complete Test Workflow

Follow these steps in order. Each step updates variables for the next.

**Step A: Health Check**
```
GET /health
→ Verify: Response is {"status":"ok","timestamp":"..."}
```

**Step B: Request OTP**
```
POST /api/v2/auth/request-otp
Body: {"phone": "{{phone}}"}
→ Response: {"otp": "123456", "expiresIn": 900}
→ Copy the OTP from response (or check Docker logs: docker-compose logs app)
```

**Step C: Verify OTP**
```
POST /api/v2/auth/verify-otp
Body: {
  "phone": "{{phone}}",
  "otp": "123456"  ← Paste the OTP from Step B
}
→ Response: {"tempToken": "eyJhbGc..."}
→ Postman auto-saves this to {{tempToken}} variable
```

**Step D: Signup (Create Account)**
```
POST /api/v2/auth/signup
Body: {
  "phone": "{{phone}}",
  "tempToken": "{{tempToken}}",
  "displayName": "John Doe"
}
→ Response includes:
  - "accessToken": Auto-saved to {{accessToken}}
  - "family": {"familyId": "..."}  → Manually copy to {{familyId}}
  - "user": {...}
```

**Step E: List Families**
```
GET /api/v2/families
Headers: Authorization: Bearer {{accessToken}}
→ Response: [{"familyId": "...", "familyName": "..."}]
```

**Step F: Get Family Details**
```
GET /api/v2/families/{{familyId}}
Headers: Authorization: Bearer {{accessToken}}
→ Response: {"familyId": "...", "members": [...]}
```

**Step G: Add Family Member**
```
POST /api/v2/families/{{familyId}}/members
Headers: Authorization: Bearer {{accessToken}}
Body: {
  "firstName": "Jane",
  "lastName": "Doe",
  "relationshipToHead": "spouse",
  "dateOfBirth": "1985-06-15",
  "gender": "F",
  "bloodGroup": "O+"
}
→ Response: {"memberId": "..."}  → Manually copy to {{memberId}}
```

**Step H: Upload Document**
```
POST /api/v2/members/{{memberId}}/documents
Headers: Authorization: Bearer {{accessToken}}
Body: Form-data
  - title: "Lab Report"
  - documentType: "lab_report"
  - documentDate: "2026-05-08"
  - file: <select a PDF or image file>
→ Response: {"documentId": "...", "fileUrl": "..."}
```

**Step I: List Documents**
```
GET /api/v2/members/{{memberId}}/documents
Headers: Authorization: Bearer {{accessToken}}
→ Response: [{...documents...}]
```

**Step J: Refresh Token**
```
POST /api/v2/auth/refresh
Headers: Authorization: Bearer {{accessToken}}
→ Response: {"accessToken": "new_token..."}
→ Manually update {{accessToken}} if needed
```

**Step K: Logout**
```
POST /api/v2/auth/logout
Headers: Authorization: Bearer {{accessToken}}
→ Response: {"message": "Logged out successfully"}
```

### Step 4: Update Variables in Postman

**To View/Edit Variables:**
1. Click `Collections` tab (left sidebar)
2. Click the `...` next to "MedVault MySQL Backend"
3. Select `Edit`
4. Click `Variables` tab
5. You'll see all variables and their current values

**To Update a Variable:**
1. Copy the value from API response
2. In Variables tab, paste into the `Current Value` column
3. Click `Save`

**Example:**
- After Verify OTP, copy `tempToken` from response
- Paste it in Variables tab for `tempToken`
- Now `{{tempToken}}` in next request will use that value

### Tips for Testing

**Test Multiple Users:**
- Change `{{phone}}` to different number (e.g., `+919876543211`)
- Start fresh workflow from "Request OTP"
- Each phone number is a separate user

**Test Wrong OTP:**
- After "Request OTP", intentionally send wrong OTP to "Verify OTP"
- Response shows: `"4 attempts remaining"`
- Try wrong OTP 5 times to see it get blocked

**Test Rate Limiting:**
- Click "Request OTP" twice within 30 seconds
- 2nd request fails with: `"Try again in 28 seconds"`

**Test Token Expiry:**
- Access token valid 15 minutes
- Refresh token valid 7 days (HTTP-only cookie)
- After 15 minutes, use "Refresh Token" to get new accessToken

**Reset Everything:**
- Delete all variables (set to empty)
- Change `{{phone}}` to new number
- Start from "Health Check" again

For more details, see `POSTMAN_IMPORT_GUIDE.md`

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

### Docker Approach

**Services won't start:**
```bash
# Check services are running
docker-compose ps

# View logs to see what went wrong
docker-compose logs -f app
docker-compose logs -f mysql

# Restart services
docker-compose restart

# Clean up and start completely fresh
docker-compose down -v
docker-compose up -d
```

**Port 3000 already in use:**
```bash
# Find what's using port 3000
lsof -i :3000

# Kill the process (if it's not the app you want)
kill -9 <PID>

# Or change port in docker-compose.yml
# Change: "3000:3000" to "3001:3000"
```

**MySQL connection timeout:**
```bash
# MySQL may take a few seconds to start, wait and try again
docker-compose logs mysql

# If database schema not syncing, check:
docker-compose logs app | grep "Database"

# Force database sync by restarting app
docker-compose restart app
```

---

### Local Development Approach (npm run dev)

**MySQL not found error:**
```
Unable to connect to database: HostNotFoundError [SequelizeHostNotFoundError]: getaddrinfo ENOTFOUND mysql
```

**Solution:** MySQL service is not running on your machine
```bash
# macOS - start MySQL service
brew services start mysql

# Or manually:
mysql.server start

# Linux - start MySQL service
sudo systemctl start mysql

# Verify MySQL is running:
mysql -u root -p -e "SELECT 1;"
```

**Database connection refused:**
```
Unable to connect to database: Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solution:** Check database credentials in .env
```bash
# Verify .env has correct values:
cat .env | grep DB_

# Test connection manually:
mysql -u medvault_user -p medvault_v2 -e "SELECT 1;"
# Enter password: medvault_pass
```

**Permission denied for database:**
```
Error: Access denied for user 'medvault_user'@'localhost'
```

**Solution:** Recreate the database user with correct permissions
```bash
mysql -u root -p
```

Then run:
```sql
DROP USER IF EXISTS 'medvault_user'@'localhost';
CREATE USER 'medvault_user'@'localhost' IDENTIFIED BY 'medvault_pass';
GRANT ALL PRIVILEGES ON medvault_v2.* TO 'medvault_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Port 3000 already in use:**
```bash
# Find what's using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change PORT in .env:
# PORT=3001
```

---

### Common Issues (Both Approaches)

**Linting & Type Errors:**
```bash
npm run lint:fix       # Auto-fix ESLint issues
npm run format         # Format with Prettier
npm run typecheck      # Check TypeScript types
```

**OTP Issues in Development:**
- OTP codes are printed to console when you request one
- In Docker: Check `docker-compose logs app`
- In Local: Check your terminal where `npm run dev` is running
- Look for: `[DEV] OTP for {phone}: {otp}`
- OTP expires after 15 minutes (900 seconds)
- Request new OTP immediately (rate limited to 1 per 30 seconds)

**ts-node-dev compilation errors:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Try again
npm run dev
```

**Database schema not syncing:**
```bash
# Docker:
docker-compose down -v
docker-compose up -d

# Local:
# Delete and recreate the database:
mysql -u root -p
> DROP DATABASE medvault_v2;
> CREATE DATABASE medvault_v2;
> EXIT;

# Then restart: npm run dev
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
