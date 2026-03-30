#!/bin/bash
# Deploy DAML contracts to local Canton network

set -e

echo "🚀 Deploying DAML contracts to Canton..."
echo "========================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
CANTON_JSON_API="http://localhost:7575"
DAR_FILE=".daml/dist/daml-iou-contract-1.0.0.dar"

# Check if Canton is running
echo "🔍 Checking Canton connection..."
if ! curl -s -f "$CANTON_JSON_API/v1/query" > /dev/null; then
    echo -e "${RED}❌ Cannot connect to Canton JSON API at $CANTON_JSON_API${NC}"
    echo "Please start Canton Network first:"
    echo "  cd ../canton-network-quickstart"
    echo "  make start"
    exit 1
fi
echo -e "${GREEN}✅ Canton is running${NC}"

# Build DAR if it doesn't exist
if [ ! -f "$DAR_FILE" ]; then
    echo ""
    echo "🔨 Building DAML contracts..."
    daml build
fi

# Upload DAR file
echo ""
echo "📤 Uploading DAR file to Canton..."
RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/octet-stream" \
  --data-binary "@$DAR_FILE" \
  "$CANTON_JSON_API/v1/packages")

if echo "$RESPONSE" | grep -q "error"; then
    echo -e "${RED}❌ Failed to upload DAR${NC}"
    echo "$RESPONSE"
    exit 1
fi

echo -e "${GREEN}✅ DAR file uploaded successfully${NC}"

# Verify packages
echo ""
echo "🔍 Verifying deployed packages..."
PACKAGES=$(curl -s "$CANTON_JSON_API/v1/packages")
if echo "$PACKAGES" | grep -q "IOU"; then
    echo -e "${GREEN}✅ IOU contract found in packages${NC}"
else
    echo -e "${YELLOW}⚠️  IOU contract not found (this might be normal)${NC}"
fi

echo ""
echo "========================================"
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo ""
echo "📋 Next Steps:"
echo "1. Allocate test parties: ./scripts/allocate-parties.sh"
echo "2. Test contracts: ./scripts/test-contracts.sh"
echo ""
