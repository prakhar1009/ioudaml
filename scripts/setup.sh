#!/bin/bash
# Setup script for Canton IOU DApp
# This script sets up the complete development environment

set -e

echo "🚀 Canton IOU DApp - Setup Script"
echo "=================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if DAML SDK is installed
echo "📦 Checking DAML SDK installation..."
if ! command -v daml &> /dev/null; then
    echo -e "${RED}❌ DAML SDK not found${NC}"
    echo "Installing DAML SDK..."
    curl -sSL https://get.digitalasset.com/install/install.sh | sh
    export PATH="$HOME/.daml/bin:$PATH"
    echo -e "${GREEN}✅ DAML SDK installed${NC}"
else
    echo -e "${GREEN}✅ DAML SDK found: $(daml version | head -n 1)${NC}"
fi

# Check if Node.js is installed
echo ""
echo "📦 Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
else
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✅ Node.js found: $NODE_VERSION${NC}"
fi

# Check if Docker is installed
echo ""
echo "🐳 Checking Docker installation..."
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker not found${NC}"
    echo "Please install Docker Desktop from https://www.docker.com/products/docker-desktop"
    exit 1
else
    echo -e "${GREEN}✅ Docker found: $(docker --version)${NC}"
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Docker is not running${NC}"
    echo "Please start Docker Desktop and try again"
    exit 1
else
    echo -e "${GREEN}✅ Docker is running${NC}"
fi

# Build DAML contracts
echo ""
echo "🔨 Building DAML contracts..."
cd "$(dirname "$0")/.."
daml build
echo -e "${GREEN}✅ DAML contracts built${NC}"

# Run DAML tests
echo ""
echo "🧪 Running DAML tests..."
daml test
echo -e "${GREEN}✅ All DAML tests passed${NC}"

# Check if Canton Quickstart exists
echo ""
echo "📦 Checking Canton Network Quickstart..."
QUICKSTART_DIR="../canton-network-quickstart"
if [ ! -d "$QUICKSTART_DIR" ]; then
    echo -e "${YELLOW}⚠️  Canton Quickstart not found${NC}"
    echo "Cloning Canton Network Quickstart..."
    cd ..
    git clone https://github.com/digital-asset/canton-network-quickstart.git
    cd canton-network-quickstart
    echo -e "${GREEN}✅ Canton Quickstart cloned${NC}"
else
    echo -e "${GREEN}✅ Canton Quickstart found${NC}"
fi

echo ""
echo "=================================="
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo ""
echo "📋 Next Steps:"
echo "1. Start Canton Network:"
echo "   cd ../canton-network-quickstart"
echo "   make setup"
echo "   make build"
echo "   make start"
echo ""
echo "2. Deploy contracts:"
echo "   ./scripts/deploy-local.sh"
echo ""
echo "3. Create test parties:"
echo "   ./scripts/allocate-parties.sh"
echo ""
echo "4. Setup backend:"
echo "   cd backend && npm install"
echo ""
echo "5. Setup frontend:"
echo "   cd frontend && npm install"
echo ""
