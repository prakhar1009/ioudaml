# 🧪 Complete Testing Guide - Phases 0-5

**Purpose:** Verify all completed phases are working correctly before Phase 6

---

## 🚀 Quick Test (Automated)

Run the comprehensive test script:

```bash
./TEST_ALL_PHASES.sh
```

This will automatically test:
- ✅ Phase 0: Documentation
- ✅ Phase 1: Scripts and structure
- ✅ Phase 2: DAML contracts
- ✅ Phase 3: Project structure
- ✅ Phase 4: Authentication
- ✅ Phase 5: Backend API

---

## 📋 Manual Testing Checklist

### Prerequisites

Before testing, ensure you have:

- [ ] DAML SDK installed
- [ ] Node.js 18+ installed
- [ ] PostgreSQL installed
- [ ] Canton Network Quickstart cloned
- [ ] Docker installed (optional)

---

## Phase 0: Documentation ✅

**What to test:** All documentation files exist and are updated

```bash
# Check documentation files
ls -la *.md

# Verify "Prakhar" replacement
grep -r "Prakhar" *.md | wc -l  # Should show multiple results
grep -r "Carol" *.md | wc -l    # Should show 0 or very few
```

**Expected:**
- ✅ 9+ markdown files present
- ✅ All references to "Carol" replaced with "Prakhar"

---

## Phase 1: Canton Environment Setup ✅

**What to test:** Setup scripts are executable and functional

```bash
# Check scripts exist and are executable
ls -la scripts/

# Test setup script (dry run)
./scripts/setup.sh --help 2>/dev/null || echo "Script exists"

# Verify Canton directories
ls -la canton/
```

**Expected:**
- ✅ 5 executable scripts in `scripts/`
- ✅ Canton directory structure created

---

## Phase 2: DAML Contracts ✅

**What to test:** DAML contracts build and all tests pass

### Step 1: Build Contracts

```bash
# Add DAML to PATH
export PATH="$HOME/.daml/bin:$PATH"

# Build contracts
daml build
```

**Expected output:**
```
Created .daml/dist/daml-iou-contract-1.0.0.dar
```

### Step 2: Run Tests

```bash
daml test
```

**Expected output:**
```
Test Summary

daml/IOU_Test.daml:testCreateIOU: ok
daml/IOU_Test.daml:testTransferIOU: ok
daml/IOU_Test.daml:testRepayIOU: ok
daml/IOU_Test.daml:testUnauthorizedRepay: ok
daml/User_Test.daml:testCreateUserProfile: ok
... (19 more tests)

All tests passed! ✅
```

**Checklist:**
- [ ] DAR file created successfully
- [ ] All 23 tests pass (100%)
- [ ] No compilation errors

---

## Phase 3: Project Structure ✅

**What to test:** All directories and files are in place

```bash
# Check backend structure
tree backend/src -L 2

# Check frontend structure
tree frontend/src -L 2

# Check Docker files
ls -la docker/

# Check documentation
ls -la docs/
```

**Expected:**
- ✅ Backend: 6 subdirectories in `src/`
- ✅ Frontend: Complete React structure
- ✅ Docker: 3 files (compose + 2 Dockerfiles)
- ✅ Docs: 2 files (API.md, DEPLOYMENT.md)

---

## Phase 4 & 5: Backend API ✅

### Step 1: Setup Database

```bash
# Check PostgreSQL is running
pg_isready

# Create database
createdb iou_dapp

# Verify database exists
psql -l | grep iou_dapp
```

**Expected:**
- ✅ PostgreSQL is running
- ✅ Database `iou_dapp` created

### Step 2: Install Dependencies

```bash
cd backend
npm install
```

**Expected:**
- ✅ All dependencies installed
- ✅ `node_modules/` directory created
- ✅ No errors

### Step 3: Start Backend

```bash
# Make sure .env file exists
cat .env

# Start backend
npm run dev
```

**Expected output:**
```
📦 Initializing database...
✅ Database tables initialized
🔌 Initializing WebSocket...
✅ WebSocket server initialized
🔗 Testing Canton connection...
⚠️  Canton Network not available (will retry on requests)

🚀 Canton IOU Backend Server
================================
📡 Server: http://localhost:3001
🔗 Canton: http://localhost:7575
🔌 WebSocket: ws://localhost:3001/ws
🌍 Environment: development
================================
✅ Phase 4 & 5 Complete - All endpoints ready!
```

**Checklist:**
- [ ] Database tables created
- [ ] WebSocket initialized
- [ ] Server running on port 3001
- [ ] No errors in console

### Step 4: Test API Endpoints

**In a new terminal:**

```bash
cd backend

# Run automated API tests
./test-api.sh
```

**Expected output:**
```
🧪 Canton IOU Backend API Tests
================================

1️⃣  Testing Health Endpoint...
✅ Health check passed

2️⃣  Testing API Info...
✅ API info retrieved

3️⃣  Testing User Registration...
✅ User registration successful

4️⃣  Testing Get Current User...
✅ Get current user successful

5️⃣  Testing List Users...
✅ List users successful

6️⃣  Testing Canton Connection...
⚠️  Canton not available (this is OK if Canton isn't running)

7️⃣  Testing Invalid Token Handling...
✅ Invalid token properly rejected

================================
✅ All API tests passed!
```

### Step 5: Manual API Testing

**Test 1: Health Check**
```bash
curl http://localhost:3001/health
```

**Expected:**
```json
{
  "status": "ok",
  "service": "Canton IOU Backend",
  "canton": {
    "url": "http://localhost:7575",
    "connected": false
  },
  "database": "connected",
  "timestamp": "2026-03-30T...",
  "version": "1.0.0"
}
```

**Test 2: Register User**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice",
    "email": "alice@example.com",
    "password": "password123"
  }'
```

**Expected:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "alice",
      "email": "alice@example.com",
      "party": null
    }
  }
}
```

**Test 3: Login**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice",
    "password": "password123"
  }'
```

**Expected:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "alice",
      "email": "alice@example.com",
      "party": null
    }
  }
}
```

**Test 4: Get Current User (with token)**
```bash
# Save token from login response
TOKEN="your_token_here"

curl http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "alice",
    "email": "alice@example.com",
    "party": null
  }
}
```

**Test 5: List Users**
```bash
curl http://localhost:3001/api/users \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "username": "alice",
      "email": "alice@example.com",
      "party": null,
      "createdAt": "2026-03-30T..."
    }
  ]
}
```

---

## 🔗 Full Integration Test (with Canton)

### Step 1: Start Canton Network

```bash
# In a separate terminal
cd ../canton-network-quickstart
make setup
make build
make start
```

**Wait for Canton to start (30-60 seconds)**

### Step 2: Deploy Contracts

```bash
cd ../daml-iou-contract-main
./scripts/deploy-local.sh
```

**Expected output:**
```
🚀 Deploying DAML contracts to Canton...
✅ Canton is running
📤 Uploading DAR file to Canton...
✅ DAR file uploaded successfully
✅ Deployment Complete!
```

### Step 3: Test Canton Connection

```bash
curl http://localhost:3001/api/test-canton
```

**Expected:**
```json
{
  "success": true,
  "message": "Canton connection successful",
  "packageId": "..."
}
```

### Step 4: Register User with Party Allocation

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "bob",
    "email": "bob@example.com",
    "password": "password123"
  }'
```

**Expected (with Canton running):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "...",
    "user": {
      "id": 2,
      "username": "bob",
      "email": "bob@example.com",
      "party": "bob::122abc..."  // ← Party allocated!
    }
  }
}
```

### Step 5: Create IOU

```bash
# Register another user first
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "prakhar",
    "email": "prakhar@example.com",
    "password": "password123"
  }'

# Get Prakhar's party ID from response
PRAKHAR_PARTY="prakhar::..."

# Login as Bob
BOB_TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"bob","password":"password123"}' | \
  grep -o '"token":"[^"]*"' | cut -d'"' -f4)

# Create IOU from Bob to Prakhar
curl -X POST http://localhost:3001/api/ious \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -d "{
    \"ownerParty\": \"$PRAKHAR_PARTY\",
    \"amount\": 100,
    \"currency\": \"USD\"
  }"
```

**Expected:**
```json
{
  "success": true,
  "message": "IOU created successfully",
  "data": {
    "contractId": "00abc123...",
    "issuer": "bob::122abc...",
    "owner": "prakhar::...",
    "amount": 100,
    "currency": "USD"
  }
}
```

### Step 6: Query IOUs

```bash
curl http://localhost:3001/api/ious \
  -H "Authorization: Bearer $BOB_TOKEN"
```

**Expected:**
```json
{
  "success": true,
  "data": [
    {
      "contractId": "00abc123...",
      "issuer": "bob::122abc...",
      "owner": "prakhar::...",
      "amount": 100,
      "currency": "USD",
      "role": "issuer"
    }
  ]
}
```

---

## ✅ Complete Test Checklist

### Phase 0: Documentation
- [ ] All 9+ documentation files exist
- [ ] "Carol" replaced with "Prakhar"
- [ ] Documentation is readable and complete

### Phase 1: Canton Setup
- [ ] 5 scripts exist and are executable
- [ ] Canton directory structure created
- [ ] Scripts run without errors

### Phase 2: DAML Contracts
- [ ] `daml build` succeeds
- [ ] DAR file created
- [ ] `daml test` shows 23/23 tests passing
- [ ] No compilation errors

### Phase 3: Project Structure
- [ ] Backend structure complete
- [ ] Frontend structure complete
- [ ] Docker files present
- [ ] Documentation files present
- [ ] CI/CD workflow present

### Phase 4: Authentication
- [ ] Database tables created
- [ ] User registration works
- [ ] Login returns JWT token
- [ ] Token validation works
- [ ] Password hashing works

### Phase 5: Backend API
- [ ] Backend server starts
- [ ] Health endpoint works
- [ ] All auth endpoints work
- [ ] Canton service implemented
- [ ] WebSocket service running

### Integration (with Canton)
- [ ] Canton Network running
- [ ] Contracts deployed
- [ ] Party allocation works
- [ ] IOU creation works
- [ ] IOU querying works
- [ ] IOU transfer works (optional)
- [ ] IOU repayment works (optional)

---

## 🐛 Troubleshooting

### Backend won't start

**Error: "Cannot connect to database"**
```bash
# Check PostgreSQL
pg_isready

# Start PostgreSQL
brew services start postgresql  # macOS
sudo service postgresql start   # Linux

# Create database
createdb iou_dapp
```

**Error: "Port 3001 already in use"**
```bash
# Find and kill process
lsof -i :3001
kill -9 <PID>
```

### DAML build fails

**Error: "daml: command not found"**
```bash
# Install DAML SDK
curl -sSL https://get.digitalasset.com/install/install.sh | sh

# Add to PATH
export PATH="$HOME/.daml/bin:$PATH"
```

### Canton connection fails

**Error: "Cannot connect to Canton"**
```bash
# Check Canton is running
curl http://localhost:7575/v1/packages

# Start Canton
cd ../canton-network-quickstart
make start
```

### Tests fail

**Run automated test script:**
```bash
./TEST_ALL_PHASES.sh
```

This will show exactly which tests are failing and why.

---

## 📊 Expected Test Results

When everything is working:

```
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║          🎉 ALL TESTS PASSED! 🎉                          ║
║                                                            ║
║     Phases 0-5 are working perfectly!                     ║
║     Ready to proceed to Phase 6!                          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝

Passed: 60+
Failed: 0
Success Rate: 100%
```

---

## 🎯 Ready for Phase 6?

If all tests pass, you're ready to proceed with:

**Phase 6: Frontend Development**
- Build React authentication UI
- Create IOU dashboard
- Implement create/transfer modals
- Connect to backend API
- Add real-time updates

---

## 📞 Need Help?

Check these documents:
- `PHASE_4_5_COMPLETE.md` - Backend implementation details
- `docs/API.md` - API endpoint reference
- `QUICK_START.md` - Setup guide
- `docs/DEPLOYMENT.md` - Deployment help
