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
- `postman-collection.json` — All auth request examples and documentation

**Changes:**
1. Update all auth endpoint request bodies: replace `email` field with `phone`
2. Update response examples: show phone-based flow instead of email-based
3. Add example values: `+919876543210` (phone format from requirements)
4. Update auth flow section: document OTP request → verify → signup/login → tokens
5. Add retry scenario: example of wrong OTP → remaining attempts → correct OTP
6. Update environment variables section: document phone-related vars if any
7. Add notes about rate limits: "30s between requests, 5 attempts per OTP"

---

## Implementation Scope

**Files to create:** None

**Files to modify:**
- `src/utils/otp.ts` — Add request rate limit and attempt limit tracking
- `src/utils/errors.ts` — Add new error codes
- `src/services/AuthService.ts` — Update error handling in `verifyOTP`
- `src/controllers/AuthController.ts` — Update response messages with attempt count
- `postman-collection.json` — Update all auth examples and documentation

**Files to reference (no changes):**
- `src/middleware/errorHandler.ts` — Already handles HTTP status codes
- `src/routes/auth.ts` — Route definitions unchanged

---

## Testing Strategy

**Unit tests (if applicable):**
- `validateOTP()` increments attempt counter on wrong entry
- After 5 wrong attempts, OTP is deleted
- `requestOTP()` blocks if called within 30s
- After successful verification, OTP cannot be reused

**Manual testing (Postman):**
1. Request OTP for phone → get temp token ready
2. Try wrong OTP → error with remaining attempts
3. Try 5 times wrong → error "max attempts exceeded"
4. Request new OTP → attempt counter resets
5. Enter correct OTP → tempToken returned
6. Try same OTP again → invalid/consumed
7. Rapid request OTP (within 30s) → rate limit error

---

## Open Questions / Assumptions

- **Assumption:** Attempt counter TTL = OTP TTL (900s). If OTP expires, attempts reset.
- **Assumption:** Rate limit timer resets on successful new OTP request, not on failed ones.
- **Assumption:** Postman collection is the primary user-facing API documentation (no API docs site to update).

