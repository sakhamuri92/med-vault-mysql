# Postman Collection Import Guide

## How to Import the Collection

1. **Open Postman**
   - Launch Postman desktop application or go to https://web.postman.co

2. **Import the Collection**
   - Click `File` → `Import` (or use Ctrl+O / Cmd+O)
   - Select `Upload Files` tab
   - Choose the `postman-collection.json` file from the project root
   - Click `Import`

3. **Set Up Environment Variables**
   - The collection includes pre-configured variables in the `Variables` tab
   - Key variables to set:
     - `baseUrl`: http://localhost:3000 (or your server URL)
     - `accessToken`: Will be auto-filled after login
     - `refreshToken`: Will be auto-filled after login
     - `familyId`: Will be auto-filled after signup
     - `memberId`: Set from member creation responses
     - `recordId`: Set from document upload responses

## Workflow for Testing

### 1. Authentication Flow
```
1. Signup (POST /api/auth/signup)
   - Creates user, family, and initial family member
   - Returns: accessToken, refreshToken, familyId
   
2. Login (POST /api/auth/login)
   - Use email and password from signup
   - Returns: accessToken, refreshToken
   
3. Copy tokens to Postman variables:
   - accessToken: From response data.session.access_token
   - refreshToken: From response data.session.refresh_token
   - familyId: From response data.session.user.family_id
```

### 2. Family Member Management
```
1. Get Family Tree (GET /api/families/{familyId}/members/tree)
   - View hierarchical structure of family
   
2. Add Family Member (POST /api/families/{familyId}/members)
   - Create spouse, child, or dependent
   - Note the memberId from response
   
3. Link Spouse (POST /api/families/{familyId}/members/{memberId}/spouse)
   - Creates bidirectional spouse relationship
   
4. Get Member Details (GET /api/families/{familyId}/members/{memberId})
   - View specific member information
```

### 3. Document Upload & Processing
```
1. Upload Document (POST /api/documents/upload)
   - Select file from computer
   - Fill in memberId, recordType, uploadDate
   - Document status starts as "pending"
   
2. Process Queue (POST /api/process-queue)
   - This normally runs every minute via Vercel cron
   - Manually trigger to extract text/images and call AI
   - Document status changes to "processed"
   
3. Get Medical Records (GET /api/documents/members/{memberId})
   - View all documents for a member
   - See extracted data and AI analysis
```

## Variable Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `baseUrl` | API server URL | http://localhost:3000 |
| `accessToken` | JWT token for authentication | (auto-filled after login) |
| `refreshToken` | Token to refresh expired access tokens | (auto-filled after login) |
| `familyId` | Family ID | (auto-filled after signup) |
| `memberId` | Family member ID | (set from member creation) |
| `spouseMemberId` | ID of spouse for linking | (set from member creation) |
| `recordId` | Medical record ID | (set from upload response) |
| `recordType` | Type of medical record | lab_report, doctor_visit, vaccination, prescription, bill, hospitalization, other |
| `cronSecret` | Secret for Vercel cron endpoint | (configure in .env) |

## Record Types

When uploading documents, use one of these values for `recordType`:
- `lab_report` - Laboratory test results
- `doctor_visit` - Doctor appointment notes
- `vaccination` - Vaccination records
- `prescription` - Medication prescriptions
- `bill` - Medical bills/insurance
- `hospitalization` - Hospital stay records
- `other` - Any other medical document

## Typical Test Sequence

### Minimal Setup (5-10 minutes)
1. Run health check: `GET /health` ✓
2. Signup: `POST /api/auth/signup` → Get tokens and familyId
3. Get family tree: `GET /api/families/{familyId}/members/tree`
4. Get current user: `GET /api/users/me`

### Full Workflow (20-30 minutes)
1. Signup and login
2. Add spouse member
3. Link spouse relationship
4. Upload a sample document (PDF or image)
5. Process queue to extract text/data
6. Retrieve processed document with extracted details
7. Query records by type

## Troubleshooting

### 401 Unauthorized
- Check that `accessToken` is set in variables
- Token may be expired; refresh using `POST /api/auth/refresh`
- Ensure token is copied correctly without extra spaces

### 400 Bad Request
- Verify all required fields are filled in request body
- Check date formats (should be YYYY-MM-DD)
- Password must meet NIST requirements: 8+ chars, uppercase, lowercase, number

### 429 Rate Limited
- Auth endpoints: 5 requests per 15 minutes per IP
- API endpoints: 100 requests per 15 minutes per IP
- Wait 15 minutes or use different IP

### File Upload Fails
- Ensure file is under 50MB
- Supported formats: PDF, PNG, JPG, JPEG, TIFF, GIF
- Check that memberId exists in the family

## Environment Setup for Local Testing

Before running requests:

1. Start the server: `npm run dev`
2. Verify it's running: `GET /health` should return 200
3. Check .env file has all required variables
4. Database should be initialized and running
5. If processing documents, ensure OpenRouter API key is configured

## Tips for Efficient Testing

- **Save responses**: After signup, save the response and copy tokens to variables
- **Use tests feature**: In Postman, add test scripts to auto-extract values
- **Create pre-request scripts**: Automatically populate timestamps or IDs
- **Organize tests**: Group related requests and run them sequentially
- **Monitor logs**: Watch server console output while testing for errors
