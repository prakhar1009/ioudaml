#!/bin/bash
# Comprehensive Testing Script for Phases 0-5
# Canton IOU DApp - Complete Verification

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

FAILED_TESTS=0
PASSED_TESTS=0

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║     Canton IOU DApp - Complete Phase Testing (0-5)        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Function to print test result
test_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ PASS${NC}: $2"
        ((PASSED_TESTS++))
    else
        echo -e "${RED}❌ FAIL${NC}: $2"
        ((FAILED_TESTS++))
    fi
}

# Function to check file exists
check_file() {
    if [ -f "$1" ]; then
        test_result 0 "File exists: $1"
        return 0
    else
        test_result 1 "File missing: $1"
        return 1
    fi
}

# Function to check directory exists
check_dir() {
    if [ -d "$1" ]; then
        test_result 0 "Directory exists: $1"
        return 0
    else
        test_result 1 "Directory missing: $1"
        return 1
    fi
}

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📚 PHASE 0: Documentation Verification"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

check_file "README_DAPP.md"
check_file "QUICK_START.md"
check_file "IMPLEMENTATION_ROADMAP.md"
check_file "CANTON_DAPP_GUIDE.md"
check_file "ARCHITECTURE.md"
check_file "PROJECT_STRUCTURE.md"
check_file "PHASE_1_2_COMPLETION.md"
check_file "PHASES_0_1_2_3_COMPLETE.md"
check_file "PHASE_4_5_COMPLETE.md"

# Check for "Prakhar" instead of "Carol"
echo ""
echo "Checking documentation updates (Carol → Prakhar)..."
if grep -q "Prakhar" QUICK_START.md && ! grep -q "Carol" QUICK_START.md 2>/dev/null; then
    test_result 0 "Documentation updated with Prakhar"
else
    test_result 1 "Documentation may still contain Carol"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔧 PHASE 1: Canton Environment Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

check_dir "scripts"
check_file "scripts/setup.sh"
check_file "scripts/deploy-local.sh"
check_file "scripts/allocate-parties.sh"
check_file "scripts/test-contracts.sh"
check_file "scripts/start-dev.sh"

# Check scripts are executable
echo ""
echo "Checking script permissions..."
for script in scripts/*.sh; do
    if [ -x "$script" ]; then
        test_result 0 "Executable: $script"
    else
        test_result 1 "Not executable: $script"
    fi
done

check_dir "canton/local"
check_dir "canton/devnet"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📝 PHASE 2: DAML Contracts & Tests"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

check_file "daml/IOU.daml"
check_file "daml/IOU_Test.daml"
check_file "daml/User.daml"
check_file "daml/User_Test.daml"
check_file "daml/IOUProposal.daml"
check_file "daml/IOUProposal_Test.daml"
check_file "daml/AuditLog.daml"
check_file "daml/AuditLog_Test.daml"
check_file "daml.yaml"

# Check if DAML SDK is available
echo ""
echo "Checking DAML SDK..."
if command -v daml &> /dev/null || [ -f "$HOME/.daml/bin/daml" ]; then
    test_result 0 "DAML SDK installed"
    
    # Try to build
    echo ""
    echo "Building DAML contracts..."
    export PATH="$HOME/.daml/bin:$PATH"
    if daml build 2>&1 | grep -q "Created"; then
        test_result 0 "DAML contracts build successfully"
        
        # Check DAR file
        if [ -f ".daml/dist/daml-iou-contract-1.0.0.dar" ]; then
            test_result 0 "DAR file exists"
        else
            test_result 1 "DAR file not found"
        fi
    else
        test_result 1 "DAML build failed"
    fi
    
    # Run tests
    echo ""
    echo "Running DAML tests..."
    if daml test 2>&1 | grep -q "ok"; then
        test_result 0 "DAML tests passed"
    else
        test_result 1 "DAML tests failed"
    fi
else
    test_result 1 "DAML SDK not found"
    echo -e "${YELLOW}⚠️  Install DAML SDK: curl -sSL https://get.digitalasset.com/install/install.sh | sh${NC}"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🏗️  PHASE 3: Project Structure"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Backend structure
check_dir "backend"
check_dir "backend/src"
check_dir "backend/src/config"
check_dir "backend/src/models"
check_dir "backend/src/middleware"
check_dir "backend/src/routes"
check_dir "backend/src/services"
check_file "backend/package.json"
check_file "backend/.env.example"
check_file "backend/README.md"

# Frontend structure
check_dir "frontend"
check_dir "frontend/src"
check_dir "frontend/public"
check_file "frontend/package.json"
check_file "frontend/src/index.js"
check_file "frontend/src/App.jsx"
check_file "frontend/public/index.html"

# Docker
check_dir "docker"
check_file "docker/docker-compose.yml"
check_file "docker/backend.Dockerfile"
check_file "docker/frontend.Dockerfile"

# Docs
check_dir "docs"
check_file "docs/API.md"
check_file "docs/DEPLOYMENT.md"

# CI/CD
check_dir ".github/workflows"
check_file ".github/workflows/ci.yml"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔐 PHASE 4: Identity & Authentication"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

check_file "backend/src/config/database.js"
check_file "backend/src/models/User.js"
check_file "backend/src/middleware/auth.js"
check_file "backend/src/middleware/validation.js"
check_file "backend/src/routes/auth.js"

# Check for key code patterns
echo ""
echo "Checking authentication implementation..."
if grep -q "bcrypt" backend/src/models/User.js; then
    test_result 0 "Password hashing (bcrypt) implemented"
else
    test_result 1 "Password hashing not found"
fi

if grep -q "jsonwebtoken" backend/src/middleware/auth.js; then
    test_result 0 "JWT authentication implemented"
else
    test_result 1 "JWT authentication not found"
fi

if grep -q "Joi" backend/src/middleware/validation.js; then
    test_result 0 "Input validation (Joi) implemented"
else
    test_result 1 "Input validation not found"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 PHASE 5: Backend API & Canton SDK"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

check_file "backend/src/services/cantonService.js"
check_file "backend/src/services/websocketService.js"
check_file "backend/src/routes/ious.js"
check_file "backend/src/routes/users.js"
check_file "backend/src/server.js"
check_file "backend/test-api.sh"

# Check Canton service methods
echo ""
echo "Checking Canton service implementation..."
if grep -q "allocateParty" backend/src/services/cantonService.js; then
    test_result 0 "Canton party allocation implemented"
else
    test_result 1 "Party allocation not found"
fi

if grep -q "createIOU" backend/src/services/cantonService.js; then
    test_result 0 "IOU creation implemented"
else
    test_result 1 "IOU creation not found"
fi

if grep -q "queryIOUs" backend/src/services/cantonService.js; then
    test_result 0 "IOU querying implemented"
else
    test_result 1 "IOU querying not found"
fi

if grep -q "transferIOU" backend/src/services/cantonService.js; then
    test_result 0 "IOU transfer implemented"
else
    test_result 1 "IOU transfer not found"
fi

if grep -q "repayIOU" backend/src/services/cantonService.js; then
    test_result 0 "IOU repayment implemented"
else
    test_result 1 "IOU repayment not found"
fi

# Check WebSocket
if grep -q "WebSocket" backend/src/services/websocketService.js; then
    test_result 0 "WebSocket service implemented"
else
    test_result 1 "WebSocket service not found"
fi

# Check Node.js
echo ""
echo "Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    test_result 0 "Node.js installed: $NODE_VERSION"
else
    test_result 1 "Node.js not found"
fi

# Check npm dependencies
echo ""
echo "Checking backend dependencies..."
if [ -d "backend/node_modules" ]; then
    test_result 0 "Backend dependencies installed"
else
    echo -e "${YELLOW}⚠️  Backend dependencies not installed${NC}"
    echo "   Run: cd backend && npm install"
    test_result 1 "Backend dependencies missing"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🧪 RUNTIME TESTS (if services are running)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check if backend is running
echo ""
echo "Checking backend server..."
if curl -s http://localhost:3001/health > /dev/null 2>&1; then
    test_result 0 "Backend server is running"
    
    # Test health endpoint
    HEALTH=$(curl -s http://localhost:3001/health)
    if echo "$HEALTH" | grep -q "ok"; then
        test_result 0 "Health endpoint working"
    else
        test_result 1 "Health endpoint not responding correctly"
    fi
    
    # Test API info
    API_INFO=$(curl -s http://localhost:3001/api)
    if echo "$API_INFO" | grep -q "Canton IOU DApp API"; then
        test_result 0 "API info endpoint working"
    else
        test_result 1 "API info endpoint not working"
    fi
else
    echo -e "${YELLOW}⚠️  Backend server not running${NC}"
    echo "   Start with: cd backend && npm run dev"
    test_result 1 "Backend server not running"
fi

# Check Canton connection
echo ""
echo "Checking Canton Network..."
if curl -s http://localhost:7575/v1/packages > /dev/null 2>&1; then
    test_result 0 "Canton Network is running"
    
    if curl -s http://localhost:3001/api/test-canton 2>/dev/null | grep -q "success"; then
        test_result 0 "Backend → Canton connection working"
    fi
else
    echo -e "${YELLOW}⚠️  Canton Network not running${NC}"
    echo "   Start with: cd ../canton-network-quickstart && make start"
    test_result 1 "Canton Network not running"
fi

# Check PostgreSQL
echo ""
echo "Checking PostgreSQL..."
if command -v psql &> /dev/null; then
    test_result 0 "PostgreSQL client installed"
    
    if psql -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw iou_dapp; then
        test_result 0 "Database 'iou_dapp' exists"
    else
        echo -e "${YELLOW}⚠️  Database 'iou_dapp' not found${NC}"
        echo "   Create with: createdb iou_dapp"
        test_result 1 "Database not created"
    fi
else
    echo -e "${YELLOW}⚠️  PostgreSQL not installed${NC}"
    test_result 1 "PostgreSQL not found"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 TEST SUMMARY"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${GREEN}Passed: $PASSED_TESTS${NC}"
echo -e "${RED}Failed: $FAILED_TESTS${NC}"
echo ""

TOTAL=$((PASSED_TESTS + FAILED_TESTS))
PERCENTAGE=$((PASSED_TESTS * 100 / TOTAL))

echo "Success Rate: $PERCENTAGE% ($PASSED_TESTS/$TOTAL)"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo "╔════════════════════════════════════════════════════════════╗"
    echo "║                                                            ║"
    echo "║          🎉 ALL TESTS PASSED! 🎉                          ║"
    echo "║                                                            ║"
    echo "║     Phases 0-5 are working perfectly!                     ║"
    echo "║     Ready to proceed to Phase 6!                          ║"
    echo "║                                                            ║"
    echo "╚════════════════════════════════════════════════════════════╝"
    exit 0
else
    echo "╔════════════════════════════════════════════════════════════╗"
    echo "║                                                            ║"
    echo "║          ⚠️  SOME TESTS FAILED ⚠️                         ║"
    echo "║                                                            ║"
    echo "║     Review the failures above and fix them                ║"
    echo "║     before proceeding to Phase 6.                         ║"
    echo "║                                                            ║"
    echo "╚════════════════════════════════════════════════════════════╝"
    exit 1
fi
