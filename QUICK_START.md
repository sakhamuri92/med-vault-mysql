# Quick Start Guide - MedVault MySQL Backend

## 1-Minute Setup

```bash
# Navigate to project
cd /Users/venky/Documents/med-vault-mysql

# Copy environment template
cp .env.example .env

# Edit .env with your MySQL credentials
# DB_HOST=localhost
# DB_USER=medvault_user
# DB_PASSWORD=medvault_pass
# DB_NAME=medvault_v2

# Start development server
npm run dev
```

**Server runs on**: http://localhost:3000  
**Health check**: http://localhost:3000/api/status

---

## Essential Commands

```bash
# Development
npm run dev              # Start with hot reload
npm run build            # Compile TypeScript
npm run typecheck        # Check types

# Code Quality
npm run lint             # Check code style
npm run lint:fix         # Auto-fix issues
npm run format           # Format code

# Database
npm run migrate          # Run migrations
npm run migrate:create   # Create migration

# Testing
# (Import postman-collection.json into Postman)
```

---

## Project Structure at a Glance

```
src/
├── config/env.ts           ← Environment variables
├── middleware/             ← CORS, auth, errors, rate limit
├── routes/                 ← API endpoint definitions
├── controllers/            ← Request handlers (TODO)
├── services/               ← Business logic (TODO)
├── repositories/           ← Database queries (TODO)
├── models/                 ← Sequelize models (TODO)
└── index.ts                ← App entry point
```

---

## Common Tasks

### Start Server
```bash
npm run dev
# Server ready at http://localhost:3000
```

### Add New Endpoint
1. Create route in `src/routes/`
2. Create controller in `src/controllers/`
3. Create service in `src/services/`
4. Create repository in `src/repositories/` (if DB access needed)
5. Test with Postman

### Fix Code Style Before Commit
```bash
npm run lint:fix && npm run format
git add .
git commit -m "Your message"
```

### Test API with Postman
1. Open Postman
2. File → Import → `postman-collection.json`
3. Set `baseUrl` to `http://localhost:3000`
4. Start with "Health Check" endpoint
5. Then "Signup" to get tokens

---

## Database Setup

### Option 1: Local MySQL
```bash
mysql -u root -p
> CREATE DATABASE medvault_v2;
> CREATE USER 'medvault_user'@'localhost' IDENTIFIED BY 'medvault_pass';
> GRANT ALL PRIVILEGES ON medvault_v2.* TO 'medvault_user'@'localhost';
> FLUSH PRIVILEGES;
```

### Option 2: Docker
```bash
docker run --name medvault-mysql \
  -e MYSQL_DATABASE=medvault_v2 \
  -e MYSQL_USER=medvault_user \
  -e MYSQL_PASSWORD=medvault_pass \
  -e MYSQL_ROOT_PASSWORD=root \
  -p 3306:3306 \
  -d mysql:8.0
```

---

## Environment File (.env)

**Copy from .env.example:**
```bash
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=medvault_v2
DB_USER=medvault_user
DB_PASSWORD=medvault_pass

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Server
NODE_ENV=development
PORT=3000
```

---

## Endpoints Overview

| Method | Endpoint | Status |
|--------|----------|--------|
| POST | /api/auth/signup | TODO |
| POST | /api/auth/login | TODO |
| POST | /api/auth/logout | TODO |
| GET | /api/family/{id}/members/tree | TODO |
| POST | /api/upload | TODO |
| POST | /api/process-queue | TODO |

See `POSTMAN_IMPORT_GUIDE.md` for complete endpoint list.

---

## Key Features Configured

✅ Express.js server  
✅ TypeScript strict mode  
✅ ESLint + Prettier auto-formatting  
✅ Husky pre-commit hooks  
✅ CORS middleware  
✅ Rate limiting (auth & API)  
✅ Request context (IDs & timing)  
✅ Error handling  
✅ Environment validation  
✅ Sequelize ORM ready  
✅ JWT authentication ready  
✅ Postman collection  

---

## Troubleshooting

**Port already in use?**
```bash
lsof -i :3000
kill -9 <PID>
```

**Lint errors won't fix?**
```bash
npm run lint:fix
npm run format
npm run build  # Verify it compiles
```

**Database not connecting?**
- Check .env file has correct credentials
- Verify MySQL is running: `mysql -u root -p`
- Check DB_HOST (localhost vs 127.0.0.1)

**Prettier/ESLint conflicts?**
- Run: `npm run lint:fix && npm run format`
- Then commit

---

## File Locations

| What | Where |
|------|-------|
| Main app | `src/index.ts` |
| Routes | `src/routes/*.ts` |
| Middleware | `src/middleware/*.ts` |
| Config | `src/config/env.ts` |
| Tests | (Create `src/__tests__/`) |
| Types | (Create `src/types/`) |
| Utils | `src/utils/` |
| Migrations | `src/migrations/` |

---

## Next: Database Models

When ready to build:
1. Create first model in `src/models/User.ts`
2. Create migration in `src/migrations/`
3. Run: `npm run migrate`
4. Create repository in `src/repositories/`
5. Create service in `src/services/`
6. Create controller + route

See `SETUP.md` for detailed workflow.

---

**Status**: ✅ Ready to code  
**Last Updated**: 2026-04-28  
**Node Version**: v25.2.1  
**Npm Version**: 11.6.2
