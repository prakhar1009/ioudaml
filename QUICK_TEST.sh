#!/bin/bash
# Quick Test Script - Phases 0-5

echo "🧪 Testing Canton IOU DApp - Phases 0-5"
echo "========================================"
echo ""

# Phase 0-1: Files
echo "✅ Phase 0-1: Checking files..."
test -f "README_DAPP.md" && echo "  ✓ Documentation exists"
test -f "scripts/setup.sh" && echo "  ✓ Scripts exist"
test -x "scripts/setup.sh" && echo "  ✓ Scripts executable"

# Phase 2: DAML
echo ""
echo "✅ Phase 2: Checking DAML..."
test -f "daml/IOU.daml" && echo "  ✓ DAML contracts exist"
test -f ".daml/dist/daml-iou-contract-1.0.0.dar" && echo "  ✓ DAR file built" || echo "  ⚠ DAR not built - run: daml build"

# Phase 3: Structure
echo ""
echo "✅ Phase 3: Checking structure..."
test -d "backend/src" && echo "  ✓ Backend structure exists"
test -d "frontend/src" && echo "  ✓ Frontend structure exists"
test -f "docker/docker-compose.yml" && echo "  ✓ Docker config exists"

# Phase 4-5: Backend
echo ""
echo "✅ Phase 4-5: Checking backend..."
test -f "backend/src/config/database.js" && echo "  ✓ Database config exists"
test -f "backend/src/models/User.js" && echo "  ✓ User model exists"
test -f "backend/src/middleware/auth.js" && echo "  ✓ Auth middleware exists"
test -f "backend/src/services/cantonService.js" && echo "  ✓ Canton service exists"
test -f "backend/src/routes/ious.js" && echo "  ✓ IOU routes exist"

# Dependencies
echo ""
echo "📦 Checking dependencies..."
command -v node >/dev/null 2>&1 && echo "  ✓ Node.js installed" || echo "  ✗ Node.js missing"
command -v psql >/dev/null 2>&1 && echo "  ✓ PostgreSQL installed" || echo "  ✗ PostgreSQL missing"
test -d "backend/node_modules" && echo "  ✓ Backend deps installed" || echo "  ⚠ Run: cd backend && npm install"

# Runtime checks
echo ""
echo "🔌 Checking running services..."
curl -s http://localhost:3001/health >/dev/null 2>&1 && echo "  ✓ Backend running" || echo "  ⚠ Backend not running - start with: cd backend && npm run dev"
curl -s http://localhost:7575/v1/packages >/dev/null 2>&1 && echo "  ✓ Canton running" || echo "  ⚠ Canton not running - optional for now"
psql -lqt 2>/dev/null | grep -qw iou_dapp && echo "  ✓ Database exists" || echo "  ⚠ Database missing - run: createdb iou_dapp"

echo ""
echo "========================================"
echo "✅ Quick test complete!"
echo ""
echo "📋 Next steps:"
echo "1. If backend deps missing: cd backend && npm install"
echo "2. If database missing: createdb iou_dapp"
echo "3. Start backend: cd backend && npm run dev"
echo "4. Run full tests: ./backend/test-api.sh"
echo ""
