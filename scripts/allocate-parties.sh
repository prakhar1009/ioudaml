#!/bin/bash
# Allocate test parties on Canton Network

set -e

echo "🆔 Allocating Test Parties on Canton..."
echo "========================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
CANTON_JSON_API="http://localhost:7575"
PARTIES_FILE="canton/local/parties.json"

# Check if Canton is running
echo "🔍 Checking Canton connection..."
if ! curl -s -f "$CANTON_JSON_API/v1/query" > /dev/null; then
    echo -e "${RED}❌ Cannot connect to Canton JSON API${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Canton is running${NC}"

# Function to allocate a party
allocate_party() {
    local name=$1
    echo ""
    echo "📝 Allocating party: $name"
    
    RESPONSE=$(curl -s -X POST "$CANTON_JSON_API/v1/parties/allocate" \
      -H "Content-Type: application/json" \
      -d "{\"identifierHint\": \"$name\", \"displayName\": \"$name\"}")
    
    if echo "$RESPONSE" | grep -q "identifier"; then
        PARTY_ID=$(echo "$RESPONSE" | grep -o '"identifier":"[^"]*"' | cut -d'"' -f4)
        echo -e "${GREEN}✅ $name allocated: $PARTY_ID${NC}"
        echo "$name=$PARTY_ID"
    else
        echo -e "${YELLOW}⚠️  $name might already exist or allocation failed${NC}"
        echo "$RESPONSE"
    fi
}

# Create parties directory
mkdir -p canton/local

# Allocate parties
echo ""
echo "Creating test parties: Alice, Bob, Prakhar"
echo "-------------------------------------------"

allocate_party "Alice"
allocate_party "Bob"
allocate_party "Prakhar"

# Query all parties
echo ""
echo "📋 All parties on the ledger:"
echo "-------------------------------------------"
curl -s "$CANTON_JSON_API/v1/parties" | grep -o '"identifier":"[^"]*"' | cut -d'"' -f4

echo ""
echo "========================================"
echo -e "${GREEN}✅ Party Allocation Complete!${NC}"
echo ""
echo "💡 Tip: Save the party IDs above for testing"
echo ""
echo "📋 Next Steps:"
echo "1. Test contracts: ./scripts/test-contracts.sh"
echo "2. Setup backend: cd backend && npm install"
echo ""
