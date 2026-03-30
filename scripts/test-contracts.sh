#!/bin/bash
# Test deployed contracts on Canton Network

set -e

echo "🧪 Testing DAML Contracts on Canton..."
echo "========================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
CANTON_JSON_API="http://localhost:7575"

# Check if Canton is running
echo "🔍 Checking Canton connection..."
if ! curl -s -f "$CANTON_JSON_API/v1/query" > /dev/null; then
    echo -e "${RED}❌ Cannot connect to Canton JSON API${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Canton is running${NC}"

# Run DAML tests
echo ""
echo "🧪 Running DAML Script tests..."
daml test

echo ""
echo "========================================"
echo -e "${GREEN}✅ All Tests Passed!${NC}"
echo ""
echo "📋 Your IOU contract is working correctly!"
echo ""
