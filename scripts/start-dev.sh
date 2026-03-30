#!/bin/bash
# Start complete development environment

echo "🚀 Starting Canton IOU DApp Development Environment..."
echo "======================================================="

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo ""
echo "This script will start:"
echo "  1. Canton Network (if not running)"
echo "  2. Backend API (port 3001)"
echo "  3. Frontend (port 3000)"
echo ""

# Check if Canton is running
echo "🔍 Checking Canton Network..."
if ! curl -s -f "http://localhost:7575/v1/query" > /dev/null; then
    echo -e "${YELLOW}⚠️  Canton is not running${NC}"
    echo "Please start Canton manually:"
    echo "  cd ../canton-network-quickstart"
    echo "  make start"
    echo ""
    read -p "Press Enter when Canton is running..."
fi

if curl -s -f "http://localhost:7575/v1/query" > /dev/null; then
    echo -e "${GREEN}✅ Canton is running${NC}"
else
    echo -e "${RED}❌ Canton is still not running. Exiting.${NC}"
    exit 1
fi

# Start backend in background
echo ""
echo "🔧 Starting Backend API..."
if [ -d "backend" ]; then
    cd backend
    if [ ! -d "node_modules" ]; then
        echo "Installing backend dependencies..."
        npm install
    fi
    npm run dev &
    BACKEND_PID=$!
    cd ..
    echo -e "${GREEN}✅ Backend started (PID: $BACKEND_PID)${NC}"
else
    echo -e "${YELLOW}⚠️  Backend directory not found. Skipping.${NC}"
fi

# Wait a bit for backend to start
sleep 3

# Start frontend in background
echo ""
echo "⚛️  Starting Frontend..."
if [ -d "frontend" ]; then
    cd frontend
    if [ ! -d "node_modules" ]; then
        echo "Installing frontend dependencies..."
        npm install
    fi
    npm start &
    FRONTEND_PID=$!
    cd ..
    echo -e "${GREEN}✅ Frontend started (PID: $FRONTEND_PID)${NC}"
else
    echo -e "${YELLOW}⚠️  Frontend directory not found. Skipping.${NC}"
fi

echo ""
echo "======================================================="
echo -e "${GREEN}✅ Development Environment Running!${NC}"
echo ""
echo "🌐 Access your application:"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:3001"
echo "  Canton:    http://localhost:7575"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for user interrupt
trap "echo ''; echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait
