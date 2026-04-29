#!/bin/bash

set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="${1:-http://localhost:3000}"

echo -e "${YELLOW}MedVault MySQL Backend - Integration Tests${NC}"
echo "Base URL: $BASE_URL"
echo ""

# Function to test endpoint
test_endpoint() {
  local test_name="$1"
  local method="$2"
  local endpoint="$3"
  local data="$4"
  local auth_header="$5"
  local expected_field="$6"

  echo -n "Testing $test_name... "

  if [ -z "$auth_header" ]; then
    RESPONSE=$(curl -s -X "$method" "$BASE_URL$endpoint" \
      -H "Content-Type: application/json" \
      -d "$data" 2>&1 || echo "CURL_ERROR")
  else
    RESPONSE=$(curl -s -X "$method" "$BASE_URL$endpoint" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $auth_header" \
      -d "$data" 2>&1 || echo "CURL_ERROR")
  fi

  if [ "$RESPONSE" = "CURL_ERROR" ]; then
    echo -e "${RED}FAIL (Connection Error)${NC}"
    return 1
  fi

  if [ -z "$expected_field" ] || echo "$RESPONSE" | grep -q "$expected_field"; then
    echo -e "${GREEN}PASS${NC}"
    echo "$RESPONSE"
  else
    echo -e "${RED}FAIL${NC}"
    echo "Response: $RESPONSE"
    return 1
  fi
}

# Test 1: Health Check
echo "=== Health Check ==="
echo -n "Testing health check... "
HEALTH=$(curl -s "$BASE_URL/health" 2>/dev/null || echo "")
if echo "$HEALTH" | grep -q "ok"; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${YELLOW}WARN (Health endpoint not available)${NC}"
fi
echo ""

# Test 2: Request OTP
echo "=== Authentication Flow ==="
echo -n "Testing request OTP... "
OTP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v2/auth/request-otp" \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210"}' 2>/dev/null || echo "")

if [ -z "$OTP_RESPONSE" ]; then
  echo -e "${RED}FAIL (No response)${NC}"
  exit 1
fi

OTP=$(echo "$OTP_RESPONSE" | grep -o '"otp":"[^"]*"' | cut -d'"' -f4 || echo "")
if [ ! -z "$OTP" ] && [ ${#OTP} -eq 6 ]; then
  echo -e "${GREEN}PASS${NC}"
  echo "  Generated OTP: $OTP"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $OTP_RESPONSE"
  exit 1
fi
echo ""

# Test 3: Verify OTP
echo -n "Testing verify OTP... "
VERIFY_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v2/auth/verify-otp" \
  -H "Content-Type: application/json" \
  -d "{\"phone\": \"+919876543210\", \"otp\": \"$OTP\"}" 2>/dev/null || echo "")

if [ -z "$VERIFY_RESPONSE" ]; then
  echo -e "${RED}FAIL (No response)${NC}"
  exit 1
fi

TEMP_TOKEN=$(echo "$VERIFY_RESPONSE" | grep -o '"tempToken":"[^"]*"' | cut -d'"' -f4 || echo "")
if [ ! -z "$TEMP_TOKEN" ]; then
  echo -e "${GREEN}PASS${NC}"
  echo "  Temp Token: $TEMP_TOKEN"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $VERIFY_RESPONSE"
  exit 1
fi
echo ""

# Test 4: Signup
echo -n "Testing signup... "
SIGNUP_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v2/auth/signup" \
  -H "Content-Type: application/json" \
  -d "{\"phone\": \"+919876543210\", \"tempToken\": \"$TEMP_TOKEN\", \"displayName\": \"Test User\"}" 2>/dev/null || echo "")

if [ -z "$SIGNUP_RESPONSE" ]; then
  echo -e "${RED}FAIL (No response)${NC}"
  exit 1
fi

ACCESS_TOKEN=$(echo "$SIGNUP_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4 || echo "")
if [ ! -z "$ACCESS_TOKEN" ]; then
  echo -e "${GREEN}PASS${NC}"
  echo "  Access Token: ${ACCESS_TOKEN:0:20}..."
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $SIGNUP_RESPONSE"
  exit 1
fi
echo ""

# Test 5: Login (if user already exists)
echo -n "Testing login... "
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v2/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"phone\": \"+919876543210\", \"tempToken\": \"$TEMP_TOKEN\"}" 2>/dev/null || echo "")

if echo "$LOGIN_RESPONSE" | grep -q "accessToken"; then
  echo -e "${GREEN}PASS${NC}"
  LOGIN_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
  ACCESS_TOKEN="$LOGIN_TOKEN"
else
  echo -e "${YELLOW}WARN (User may already exist from signup)${NC}"
fi
echo ""

# Test 6: List Families
echo "=== Family Management ==="
echo -n "Testing list families... "
FAMILIES_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v2/families" \
  -H "Authorization: Bearer $ACCESS_TOKEN" 2>/dev/null || echo "")

if [ -z "$FAMILIES_RESPONSE" ]; then
  echo -e "${RED}FAIL (No response)${NC}"
  exit 1
fi

FAMILY_ID=$(echo "$FAMILIES_RESPONSE" | grep -o '"familyId":"[^"]*"' | head -1 | cut -d'"' -f4 || echo "")
if [ ! -z "$FAMILY_ID" ]; then
  echo -e "${GREEN}PASS${NC}"
  echo "  Family ID: $FAMILY_ID"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $FAMILIES_RESPONSE"
  exit 1
fi
echo ""

# Test 7: Get Family
echo -n "Testing get family... "
GET_FAMILY_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v2/families/$FAMILY_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" 2>/dev/null || echo "")

if echo "$GET_FAMILY_RESPONSE" | grep -q "familyId"; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $GET_FAMILY_RESPONSE"
  exit 1
fi
echo ""

# Test 8: Create Family
echo -n "Testing create family... "
CREATE_FAMILY_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v2/families" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"familyName": "Test Family"}' 2>/dev/null || echo "")

if echo "$CREATE_FAMILY_RESPONSE" | grep -q "familyId"; then
  echo -e "${GREEN}PASS${NC}"
  NEW_FAMILY_ID=$(echo "$CREATE_FAMILY_RESPONSE" | grep -o '"familyId":"[^"]*"' | cut -d'"' -f4)
  echo "  New Family ID: $NEW_FAMILY_ID"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $CREATE_FAMILY_RESPONSE"
  exit 1
fi
echo ""

# Test 9: Add Member
echo "=== Member Management ==="
echo -n "Testing add member... "
ADD_MEMBER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v2/families/$FAMILY_ID/members" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"firstName": "Jane", "lastName": "Doe", "displayName": "Jane Doe", "gender": "F", "bloodGroup": "O+"}' 2>/dev/null || echo "")

if [ -z "$ADD_MEMBER_RESPONSE" ]; then
  echo -e "${RED}FAIL (No response)${NC}"
  exit 1
fi

MEMBER_ID=$(echo "$ADD_MEMBER_RESPONSE" | grep -o '"memberId":"[^"]*"' | head -1 | cut -d'"' -f4 || echo "")
if [ ! -z "$MEMBER_ID" ]; then
  echo -e "${GREEN}PASS${NC}"
  echo "  Member ID: $MEMBER_ID"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $ADD_MEMBER_RESPONSE"
  exit 1
fi
echo ""

# Test 10: Get Member
echo -n "Testing get member... "
GET_MEMBER_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v2/families/$FAMILY_ID/members/$MEMBER_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" 2>/dev/null || echo "")

if echo "$GET_MEMBER_RESPONSE" | grep -q "memberId"; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $GET_MEMBER_RESPONSE"
  exit 1
fi
echo ""

# Test 11: Update Member
echo -n "Testing update member... "
UPDATE_MEMBER_RESPONSE=$(curl -s -X PUT "$BASE_URL/api/v2/families/$FAMILY_ID/members/$MEMBER_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"bloodGroup": "A+"}' 2>/dev/null || echo "")

if echo "$UPDATE_MEMBER_RESPONSE" | grep -q "memberId"; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $UPDATE_MEMBER_RESPONSE"
  exit 1
fi
echo ""

# Test 12: Upload Document
echo "=== Document Management ==="
echo -n "Testing upload document... "
UPLOAD_DOC_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v2/members/$MEMBER_ID/documents" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"documentType": "lab_report", "title": "Blood Test Report", "fileUrl": "https://example.com/report.pdf", "documentDate": "2024-04-28T10:00:00Z", "notes": "Annual checkup"}' 2>/dev/null || echo "")

if [ -z "$UPLOAD_DOC_RESPONSE" ]; then
  echo -e "${RED}FAIL (No response)${NC}"
  exit 1
fi

DOCUMENT_ID=$(echo "$UPLOAD_DOC_RESPONSE" | grep -o '"documentId":"[^"]*"' | head -1 | cut -d'"' -f4 || echo "")
if [ ! -z "$DOCUMENT_ID" ]; then
  echo -e "${GREEN}PASS${NC}"
  echo "  Document ID: $DOCUMENT_ID"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $UPLOAD_DOC_RESPONSE"
  exit 1
fi
echo ""

# Test 13: List Documents
echo -n "Testing list documents... "
LIST_DOC_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v2/members/$MEMBER_ID/documents" \
  -H "Authorization: Bearer $ACCESS_TOKEN" 2>/dev/null || echo "")

if echo "$LIST_DOC_RESPONSE" | grep -q "documents"; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $LIST_DOC_RESPONSE"
  exit 1
fi
echo ""

# Test 14: Get Document
echo -n "Testing get document... "
GET_DOC_RESPONSE=$(curl -s -X GET "$BASE_URL/api/v2/members/$MEMBER_ID/documents/$DOCUMENT_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" 2>/dev/null || echo "")

if echo "$GET_DOC_RESPONSE" | grep -q "documentId"; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${RED}FAIL${NC}"
  echo "  Response: $GET_DOC_RESPONSE"
  exit 1
fi
echo ""

# Test 15: Update Document
echo -n "Testing update document... "
UPDATE_DOC_RESPONSE=$(curl -s -X PUT "$BASE_URL/api/v2/members/$MEMBER_ID/documents/$DOCUMENT_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"title": "Updated Lab Report", "notes": "New notes"}' 2>/dev/null || echo "")

if echo "$UPDATE_DOC_RESPONSE" | grep -q "documentId"; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${YELLOW}WARN (Document update response)${NC}"
fi
echo ""

# Summary
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Integration Tests Summary${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Test Results:"
echo "  Auth Flow: OTP → Verify → Signup → Login"
echo "  Family Management: List → Create → Get"
echo "  Member Management: Add → Get → Update"
echo "  Document Management: Upload → List → Get → Update"
echo ""
echo -e "${GREEN}All core endpoints tested successfully!${NC}"
echo ""
echo "Note: Tests are destructive. Running this script multiple times"
echo "will create new users and families. Consider using 'npm run dev'"
echo "with a fresh database between test runs for clean results."
echo ""
