# MedVault MySQL Backend - Setup Guide

## Project Structure

```
med-vault-mysql/
├── src/
│   ├── config/          # Configuration files (database, auth, etc.)
│   ├── controllers/     # Request handlers (parse req/res)
│   ├── middleware/      # Express middleware (auth, validation, error handling)
│   ├── models/          # Sequelize ORM models
│   ├── repositories/    # Database access layer (queries)
│   ├── services/        # Business logic layer
│   ├── routes/          # API route definitions
│   ├── utils/           # Utility functions and helpers
│   ├── migrations/      # Database migrations
│   └── index.ts         # Main application entry point
├── dist/                # Compiled JavaScript (generated)
├── node_modules/        # Dependencies (generated)
├── .env.example         # Environment variables template
├── .eslintrc.json       # ESLint configuration
├── .prettierrc           # Prettier configuration
├── .prettierignore       # Prettier ignore rules
├── .gitignore           # Git ignore rules
├── package.json         # Project dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── postman-collection.json  # Postman API test collection
├── POSTMAN_IMPORT_GUIDE.md  # How to import and use Postman collection
└── SETUP.md             # This file
```

## Prerequisites

- **Node.js**: v25.2.1+ (or your local version)
- **npm**: v11.6.2+
- **MySQL**: 8.0+ (or run via Docker)
- **Git**: For version control

## Environment Setup

### 1. Create .env File

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```
# Database
DB_HOST=localhost          # or mysql if using Docker
DB_PORT=3306
DB_NAME=medvault_v2
DB_USER=medvault_user
DB_PASSWORD=medvault_pass

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Server
NODE_ENV=development
PORT=3000

# Optional: SMS Service
SMS_PROVIDER=mock
SMS_API_KEY=your-api-key-here
```

### 2. Database Setup

#### Option A: Local MySQL

```bash
# Create database and user
mysql -u root -p

CREATE DATABASE medvault_v2;
CREATE USER 'medvault_user'@'localhost' IDENTIFIED BY 'medvault_pass';
GRANT ALL PRIVILEGES ON medvault_v2.* TO 'medvault_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Option B: Docker MySQL

```bash
docker run --name medvault-mysql \
  -e MYSQL_DATABASE=medvault_v2 \
  -e MYSQL_USER=medvault_user \
  -e MYSQL_PASSWORD=medvault_pass \
  -e MYSQL_ROOT_PASSWORD=root_password \
  -p 3306:3306 \
  -d mysql:8.0
```

## Installation & Development

### 1. Install Dependencies

```bash
npm install
```

### 2. Check Configuration

```bash
# Verify TypeScript compilation
npm run typecheck

# Check linting
npm run lint

# Format code
npm run format
```

### 3. Run Database Migrations

```bash
# Create and run migrations
npm run migrate

# (Migrations are auto-created in src/migrations/)
```

### 4. Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:3000`

Check health: `curl http://localhost:3000/health`

## Available Scripts

```bash
# Development
npm run dev              # Start with hot reload

# Build & Production
npm run build            # Compile TypeScript to dist/
npm start                # Run compiled code

# Database
npm run migrate          # Run pending migrations
npm run migrate:undo     # Rollback last migration
npm run migrate:create   # Create new migration file

# Code Quality
npm run lint             # Check for linting issues
npm run lint:fix         # Auto-fix linting issues
npm run format           # Format code with Prettier
npm run typecheck        # Check TypeScript types

# Testing (when implemented)
npm test                 # Run unit and integration tests
```

## API Architecture

### Request Flow
```
Route → Middleware → Controller → Service → Repository → Database
```

### Layers

- **Routes** (`src/routes/`): Mount endpoints and middleware chains
- **Middleware** (`src/middleware/`): Auth, validation, error handling, rate limiting
- **Controllers** (`src/controllers/`): Parse requests, delegate to services
- **Services** (`src/services/`): Business logic, validation, transformations
- **Repositories** (`src/repositories/`): Data access, Sequelize queries
- **Models** (`src/models/`): Sequelize ORM model definitions

## Testing with Postman

### Quick Start

1. **Import Collection**
   - Open Postman
   - File → Import → Select `postman-collection.json`
   - See `POSTMAN_IMPORT_GUIDE.md` for detailed instructions

2. **Run Health Check**
   ```
   GET http://localhost:3000/health
   ```

3. **Create User & Get Tokens**
   ```
   POST http://localhost:3000/api/auth/signup
   Body: {
     "username": "testuser",
     "email": "testuser@medvault.local",
     "password": "TestPass123",
     "firstName": "Test",
     "lastName": "User"
   }
   ```

4. **Test Protected Endpoints**
   - Copy `accessToken` from signup response
   - Add to `Authorization: Bearer {token}` header in subsequent requests

## Code Quality Standards

### Linting (ESLint)

Enforced rules:
- TypeScript best practices
- No unused variables (unless prefixed with `_`)
- Explicit function return types (warnings)
- No console.log in production code (warnings)

### Formatting (Prettier)

Configured for:
- 2-space indentation
- Single quotes
- Semicolons
- 100-character line width
- Trailing commas (ES5 compatible)

### TypeScript

Strict mode enabled:
- No implicit `any` types
- No uninitialized properties
- Null/undefined checking required
- Function parameters and return types required

## Security Considerations

### Authentication
- JWT tokens used for all protected endpoints
- Refresh token pattern for long-lived sessions
- NIST 800-63B password validation (8+ chars, uppercase, lowercase, number)

### Rate Limiting
- Auth endpoints: 5 requests per 15 minutes per IP
- API endpoints: 100 requests per 15 minutes per IP

### CORS
- Configurable allowed origins via env var
- Default: http://localhost:3000 (dev), https://medvault.app (prod)

### Database Security
- Parameterized queries (Sequelize ORM)
- Soft deletes on sensitive tables
- Input validation via Zod schemas

## Troubleshooting

### Port Already in Use
```bash
# Find process on port 3000
lsof -i :3000
# Kill it
kill -9 <PID>
```

### Database Connection Failed
- Check .env file has correct DB credentials
- Verify MySQL is running: `mysql -u root -p`
- Check firewall isn't blocking port 3306

### Linting Errors on Commit
```bash
# Auto-fix common issues
npm run lint:fix
npm run format

# Then commit again
```

### Hot Reload Not Working
```bash
# Restart dev server
npm run dev
```

## Next Steps

1. Implement core models in `src/models/`
2. Create database migrations in `src/migrations/`
3. Set up repositories in `src/repositories/`
4. Implement services in `src/services/`
5. Create controllers and routes
6. Write integration tests
7. Deploy to production environment

## File Locations Reference

| Feature | Location |
|---------|----------|
| Database Models | `src/models/` |
| Database Queries | `src/repositories/` |
| Business Logic | `src/services/` |
| API Endpoints | `src/routes/` & `src/controllers/` |
| Authentication | `src/middleware/auth.ts` |
| Error Handling | `src/middleware/errorHandler.ts` |
| Validation | `src/utils/validators.ts` |
| Configuration | `src/config/` |
| Migrations | `src/migrations/` |

## Resources

- [Express.js Documentation](https://expressjs.com/)
- [Sequelize ORM](https://sequelize.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)
