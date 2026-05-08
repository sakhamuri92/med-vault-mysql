# OTP Security Enhancement + Postman Collection Update

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement OTP rate limiting (1 request per 30s), attempt limiting (5 wrong attempts), and update Postman collection to reflect phone-based OTP auth flow.

**Architecture:** Two-tier protection on OTP flow: request-level rate limiting prevents spam on `/auth/request-otp`, attempt-level limiting prevents brute force on `/auth/verify-otp`. Both use in-memory cache with TTL. Postman collection updated to remove email references and show current phone-based flow.

**Tech Stack:** Node.js + TypeScript, in-memory cache (existing), Zod validation, Express error handling

---

## Context

**Current State:**
- OTP verification accepts unlimited wrong attempts until expiry (900s/15min)
- OTP requests have no rate limiting — anyone can spam requests
- Postman collection still references email-based auth (outdated)

**Issues to Address:**
1. Security: Brute force risk on OTP codes
2. Abuse: Spam on request-otp endpoint
3. Documentation: Postman doesn't reflect current phone-based flow

---

## Design Details

### OTP Security Layer

**Request-Level Rate Limiting (30-second window):**
- Track last OTP request time per phone number
- Allow 1 new OTP request per 30 seconds
- Subsequent requests within 30s return error: `OTP_REQUEST_RATE_LIMITED` (HTTP 429)
- Timer resets when new OTP successfully generated and sent

**Attempt-Level Limiting (5 wrong attempts):**
- Track wrong attempt count per phone number
- Increment counter on each failed verification attempt
- After 5 wrong attempts, delete OTP from cache
- 6th attempt returns error: `OTP_ATTEMPTS_EXCEEDED` (HTTP 400)
- Reset attempt counter when new OTP is requested

**OTP Consumption (existing behavior):**
- Successful verification immediately deletes OTP from cache
- Cannot be reused even within 30s window
- Returns `tempToken` (1-hour JWT)

**OTP Expiry:** Keep at **900 seconds (15 minutes)** — balances security with usability

**Data Structure in Cache:**
```
otp:{phone} = "123456"              (expires 900s)
otp:attempt:{phone} = 2              (expires 900s, increments on wrong entry)
otp:lastRequest:{phone} = timestamp   (expires 30s, prevents spam requests)
```

### Error Codes

Add to `src/utils/errors.ts`:
- `OTP_REQUEST_RATE_LIMITED` — HTTP 429, "Too many OTP requests. Try again in X seconds"
- `OTP_ATTEMPTS_EXCEEDED` — HTTP 400, "Maximum verification attempts exceeded. Request a new OTP"
- `INVALID_OTP` (existing) — HTTP 400, "Invalid OTP. X attempts remaining" (show remaining attempts)

### Postman Collection Updates

**Files to update:**
- `postman-collection.json` — All 24 endpoints with current parameters and responses

**Changes — Auth Endpoints (6 total):**
1. `POST /api/v2/auth/request-otp`
   - Request: `{ "phone": "+919876543210" }`
   - Response: `{ "otp": "123456" }`
   - Add note: "30s rate limit between requests per phone"

2. `POST /api/v2/auth/verify-otp`
   - Request: `{ "phone": "+919876543210", "otp": "123456" }`
   - Response: `{ "tempToken": "jwt_token" }`
   - Add note: "5 wrong attempts allowed, then OTP invalidated"

3. `POST /api/v2/auth/signup`
   - Request: `{ "phone": "+919876543210", "tempToken": "...", "displayName": "John Doe" (optional) }`
   - Response: `{ "accessToken": "...", "user": {...}, "family": {...}, "member": {...} }`
   - Note: refreshToken in HTTP-only cookie

4. `POST /api/v2/auth/login`
   - Request: `{ "phone": "+919876543210", "tempToken": "..." }`
   - Response: `{ "accessToken": "...", "user": {...}, "familyIds": [...] }`
   - Note: refreshToken in HTTP-only cookie

5. `POST /api/v2/auth/refresh`
   - Requires: Authorization Bearer token
   - Response: `{ "accessToken": "..." }`

6. `POST /api/v2/auth/logout`
   - Requires: Authorization Bearer token
   - Response: `{ "message": "Logged out successfully" }`

**Changes — Family Endpoints (5 total):**
1. `POST /api/v2/families`
   - Requires: Authorization Bearer token
   - Request: `{ "familyName": "Smith Family" }`
   - Response: `{ "familyId": "uuid", "familyName": "...", "createdByUserId": "...", ... }`

2. `GET /api/v2/families`
   - Requires: Authorization Bearer token
   - Response: `[{ "familyId": "...", "familyName": "...", ... }]`

3. `GET /api/v2/families/:familyId`
   - Requires: Authorization Bearer token
   - Path param: `familyId` (UUID)
   - Response: `{ "familyId": "...", "members": [...], ... }`

4. `PUT /api/v2/families/:familyId`
   - Requires: Authorization Bearer token
   - Path param: `familyId` (UUID)
   - Request: `{ "familyName": "Updated Family Name" (optional) }`
   - Response: `{ "familyId": "...", "familyName": "...", ... }`

5. `DELETE /api/v2/families/:familyId`
   - Requires: Authorization Bearer token
   - Path param: `familyId` (UUID)
   - Response: `{ "message": "Family deleted" }`

**Changes — Member Endpoints (6 total):**
1. `POST /api/v2/families/:familyId/members`
   - Requires: Authorization Bearer token
   - Path param: `familyId` (UUID)
   - Request body parameters:
     - `firstName` (required): string, max 100 chars
     - `lastName` (optional): string, max 100 chars
     - `displayName` (optional): string, max 255 chars
     - `dateOfBirth` (optional): ISO datetime
     - `gender` (optional): M | F | O
     - `bloodGroup` (optional): O+, O-, A+, A-, B+, B-, AB+, AB-
     - `relationshipToHead` (optional): string, max 50 chars
   - Response: `{ "memberId": "...", "firstName": "...", ... }`

2. `GET /api/v2/families/:familyId/members`
   - Requires: Authorization Bearer token
   - Path param: `familyId` (UUID)
   - Response: `[{ "memberId": "...", "firstName": "...", ... }]`

3. `GET /api/v2/families/:familyId/members/:memberId`
   - Requires: Authorization Bearer token
   - Path params: `familyId` (UUID), `memberId` (UUID)
   - Response: `{ "memberId": "...", "firstName": "...", ... }`

4. `PUT /api/v2/families/:familyId/members/:memberId`
   - Requires: Authorization Bearer token
   - Path params: `familyId` (UUID), `memberId` (UUID)
   - Request: Same as POST (all fields optional)
   - Response: `{ "memberId": "...", "firstName": "...", ... }`

5. `DELETE /api/v2/families/:familyId/members/:memberId`
   - Requires: Authorization Bearer token
   - Path params: `familyId` (UUID), `memberId` (UUID)
   - Response: `{ "message": "Member deleted" }`

6. `POST /api/v2/families/:familyId/members/:memberId/link-user`
   - Requires: Authorization Bearer token
   - Path params: `familyId` (UUID), `memberId` (UUID)
   - Response: `{ "message": "User linked to member" }`

**Changes — Document Endpoints (5 total):**
1. `POST /api/v2/documents`
   - Requires: Authorization Bearer token
   - Request body parameters:
     - `documentType` (required): lab_report | prescription | doctor_visit | vaccination | bill | hospitalization | other
     - `title` (required): string, max 255 chars
     - `fileUrl` (required): valid URL string
     - `documentDate` (optional): ISO datetime
     - `notes` (optional): string, max 5000 chars
   - Response: `{ "documentId": "...", "title": "...", "documentType": "...", ... }`

2. `GET /api/v2/documents/member/:memberId`
   - Requires: Authorization Bearer token
   - Path param: `memberId` (UUID)
   - Response: `[{ "documentId": "...", "title": "...", ... }]`

3. `GET /api/v2/documents/:documentId`
   - Requires: Authorization Bearer token
   - Path param: `documentId` (UUID)
   - Response: `{ "documentId": "...", "title": "...", "documentType": "...", ... }`

4. `PUT /api/v2/documents/:documentId`
   - Requires: Authorization Bearer token
   - Path param: `documentId` (UUID)
   - Request: Same as POST (all fields optional)
   - Response: `{ "documentId": "...", "title": "...", ... }`

5. `DELETE /api/v2/documents/:documentId`
   - Requires: Authorization Bearer token
   - Path param: `documentId` (UUID)
   - Response: `{ "message": "Document deleted" }`

**Additional Postman Updates:**
- Add collection-level auth variable for Bearer token (populated after signup/login)
- Add environment variables: `baseUrl` (http://localhost:3000 for dev)
- Add pre-request scripts to auto-populate tokens from signup response
- Add tests to validate response structure and status codes
- Add comprehensive documentation to each request with examples
- Create flow folder: "Auth Flow" → "OTP Retry Example" showing wrong OTP → rate limit handling

---

## Implementation Scope

**Files to create:** None

**Files to modify:**

*Backend Code (OTP Security):*
- `src/utils/otp.ts` — Add request rate limit (30s per phone) and attempt limit (5 wrong attempts) tracking with cache keys
- `src/utils/errors.ts` — Add error codes: `OTP_REQUEST_RATE_LIMITED` (429), `OTP_ATTEMPTS_EXCEEDED` (400)
- `src/services/AuthService.ts` — Update `verifyOTP` to catch new errors and pass attempt count to controller
- `src/controllers/AuthController.ts` — Update `verifyOTP` response to include remaining attempts in error message
- `src/utils/cache.ts` — Already supports TTL; no changes needed (reuse existing cache for attempt tracking)

*Documentation:*
- `postman-collection.json` — Complete rewrite of all 24 endpoints with:
  - All request bodies updated to use `phone` instead of `email`
  - All response examples showing current response structure
  - Example values: `+919876543210` format
  - Auth flow scenarios including retry handling
  - Environment variables for `baseUrl`, `accessToken`, `tempToken`
  - Collection-level documentation and request descriptions

**Files to reference (no changes):**
- `src/middleware/errorHandler.ts` — Already returns HTTP 400/429 for errors
- `src/routes/auth.ts` — Route definitions unchanged
- `src/middleware/auth.ts` — Authorization unchanged
- `src/middleware/validate.ts` — Validation unchanged

---

## Testing Strategy

**Unit tests (if applicable):**
- `validateOTP(phone, otp)` increments `otp:attempt:{phone}` counter on wrong entry
- After 5 wrong attempts, OTP and attempt counter both deleted from cache
- After 1st correct OTP, OTP deleted but attempt counter not reused again (expires with OTP TTL)
- `requestOTP(phone)` throws error if `otp:lastRequest:{phone}` exists and not expired (< 30s)
- After successful `requestOTP()`, `otp:lastRequest:{phone}` set to current timestamp with 30s TTL
- Error responses include attempt count: "Invalid OTP. X attempts remaining"

**Manual testing (Postman):**
1. **Request OTP** → `POST /api/v2/auth/request-otp` with `+919876543210` → Success, get OTP from console
2. **Try wrong OTP 5 times** → `POST /api/v2/auth/verify-otp` with wrong code:
   - Attempts 1-4: Error "Invalid OTP. X attempts remaining"
   - Attempt 5: Error "Invalid OTP. 0 attempts remaining"
   - Attempt 6: Error "Too many failed attempts. Request a new OTP"
3. **Request new OTP immediately** → `POST /api/v2/auth/request-otp` within 30s → Error "Too many requests. Try again in X seconds"
4. **Wait 30 seconds**, then request OTP → Success, get new OTP
5. **Enter correct OTP** → `POST /api/v2/auth/verify-otp` → tempToken returned
6. **Try same OTP again** → Error "Invalid or expired OTP" (consumed)
7. **Rapid OTP requests** → `POST /api/v2/auth/request-otp` twice within 30s → 2nd fails with rate limit error
8. **Complete signup flow** → request-otp → verify-otp → signup → accessToken returned
9. **Verify all endpoints** → Each endpoint shows correct request body parameters and response structure in Postman

---

## Open Questions / Assumptions

- **Assumption:** Attempt counter TTL = OTP TTL (900s). If OTP expires, attempts reset.
- **Assumption:** Rate limit timer resets on successful new OTP request, not on failed ones.
- **Assumption:** Postman collection is the primary user-facing API documentation (no API docs site to update).

