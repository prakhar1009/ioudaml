# 🚀 Quick Start Guide - Canton IOU DApp

**For developers with low Canton knowledge** - This guide gets you from zero to a working DApp.

## ⏱️ Time Estimate: 2-3 hours for basic setup

---

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] **macOS** (you have this ✅)
- [ ] **Docker Desktop** installed and running
- [ ] **Node.js 18+** installed (`node --version`)
- [ ] **Git** installed
- [ ] **8GB+ RAM** available for Docker
- [ ] **Terminal** knowledge (basic commands)

---

## 🎯 What You'll Build

By the end of this guide, you'll have:

1. ✅ Canton Network running locally
2. ✅ Your IOU smart contract deployed
3. ✅ Backend API serving Canton data
4. ✅ React frontend to create/manage IOUs
5. ✅ 3 test users (Alice, Bob, Prakhar) with Canton identities

---

## 📦 Step 1: Install Canton SDK (5 minutes)

```bash
# Install DAML SDK (includes Canton)
curl https://get.digitalasset.com/install/install.sh | sh

# Add to PATH (add this to ~/.zshrc)
echo 'export PATH="$HOME/.daml/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

# Verify installation
daml version
# Should show: SDK versions: 3.4.x
```

**Troubleshooting:**
- If `daml: command not found`, restart terminal
- If permission denied, run: `chmod +x ~/.daml/bin/daml`

---

## 🏗️ Step 2: Setup Canton Local Network (10 minutes)

```bash
# Navigate to your project
cd /Users/prakharmishra/Downloads/daml-iou-contract-main

# Download Canton Network Quickstart
cd ..
git clone https://github.com/digital-asset/canton-network-quickstart.git
cd canton-network-quickstart

# Setup (choose options)
make setup
# - Enable TEST MODE: No
# - Enable OAUTH2: No (for now)
# - Party hint: leave default

# Build (this takes 5-10 minutes first time)
make build

# Start Canton Network
make start
```

**What's happening?**
- Docker containers are starting:
  - Canton participant nodes (stores your contracts)
  - Canton synchronizer (coordinates transactions)
  - JSON API server (your app talks to this)
  - PostgreSQL database

**Verify it's running:**
```bash
# Check Canton JSON API (should return JSON)
curl http://localhost:7575/v1/query

# Check participant health
curl http://localhost:5001/health
```

**Troubleshooting:**
- If port 7575 in use: `lsof -ti:7575 | xargs kill -9`
- If Docker memory error: Increase Docker memory to 8GB in Docker Desktop settings
- If build fails: Run `make clean` then `make build` again

---

## 🔨 Step 3: Build & Deploy Your IOU Contract (5 minutes)

```bash
# Go back to your project
cd /Users/prakharmishra/Downloads/daml-iou-contract-main

# Build DAML contract
daml build

# This creates: .daml/dist/daml-iou-contract-1.0.0.dar
```

**Deploy to Canton:**

```bash
# Upload DAR file via HTTP
curl -X POST \
  -H "Content-Type: application/octet-stream" \
  --data-binary @.daml/dist/daml-iou-contract-1.0.0.dar \
  http://localhost:7575/v1/packages

# Verify upload
curl http://localhost:7575/v1/packages
# Should show your IOU package
```

**Alternative: Deploy via Canton Console**

```bash
# Start Canton console
cd ../canton-network-quickstart
make canton-console

# In Canton console, run:
participant1.dars.upload("/Users/prakharmishra/Downloads/daml-iou-contract-main/.daml/dist/daml-iou-contract-1.0.0.dar")

# Exit console
exit
```

---

## 🆔 Step 4: Create Test Parties (5 minutes)

Canton uses "Parties" as digital identities. Let's create 3 test users.

**Option A: Via HTTP API (Recommended)**

```bash
# Create Alice
curl -X POST http://localhost:7575/v1/parties/allocate \
  -H "Content-Type: application/json" \
  -d '{"identifierHint": "Alice", "displayName": "Alice"}'

# Save the returned party ID (looks like: Alice::1234abc...)

# Create Bob
curl -X POST http://localhost:7575/v1/parties/allocate \
  -H "Content-Type: application/json" \
  -d '{"identifierHint": "Bob", "displayName": "Bob"}'

# Create Prakhar
curl -X POST http://localhost:7575/v1/parties/allocate \
  -H "Content-Type: application/json" \
  -d '{"identifierHint": "Prakhar", "displayName": "Prakhar"}'
```

**Option B: Via Canton Console**

```bash
cd ../canton-network-quickstart
make canton-console

# In console:
val alice = participant1.parties.enable("Alice")
val bob = participant1.parties.enable("Bob")
val carol = participant1.parties.enable("Prakhar")

# Print party IDs
println(s"Alice: ${alice}")
println(s"Bob: ${bob}")
println(s"Prakhar: ${carol}")

exit
```

**Save these Party IDs!** You'll need them for testing.

---

## 🧪 Step 5: Test Contract Manually (10 minutes)

Let's create an IOU manually to verify everything works.

**Create IOU: Alice owes Bob 100 USD**

```bash
# Replace ALICE_PARTY and BOB_PARTY with your actual party IDs
curl -X POST http://localhost:7575/v1/create \
  -H "Content-Type: application/json" \
  -d '{
    "templateId": {
      "packageId": "YOUR_PACKAGE_ID",
      "moduleName": "IOU",
      "entityName": "IOU"
    },
    "payload": {
      "issuer": "Alice::1234abc...",
      "owner": "Bob::5678def...",
      "amount": "100.0",
      "currency": "USD"
    },
    "meta": {
      "actAs": ["Alice::1234abc..."]
    }
  }'
```

**Find your Package ID:**
```bash
curl http://localhost:7575/v1/packages | grep -A 5 "IOU"
```

**Query IOUs:**
```bash
curl -X POST http://localhost:7575/v1/query \
  -H "Content-Type: application/json" \
  -d '{
    "templateIds": [{
      "packageId": "YOUR_PACKAGE_ID",
      "moduleName": "IOU",
      "entityName": "IOU"
    }]
  }'
```

**If you see your IOU in the response → SUCCESS! 🎉**

---

## 🔧 Step 6: Setup Backend API (15 minutes)

```bash
cd /Users/prakharmishra/Downloads/daml-iou-contract-main

# Create backend directory
mkdir -p backend/src/{services,routes,middleware,config}

# Initialize Node.js project
cd backend
npm init -y

# Install dependencies
npm install express @daml/ledger @daml/types cors dotenv jsonwebtoken bcrypt
npm install --save-dev nodemon jest supertest

# Create package.json scripts
```

**Update `backend/package.json`:**
```json
{
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest"
  }
}
```

**Create `.env` file:**
```bash
cat > .env << EOF
PORT=3001
CANTON_JSON_API_URL=http://localhost:7575
JWT_SECRET=your-super-secret-change-this-in-production
NODE_ENV=development
EOF
```

**Create minimal server:**

```bash
cat > src/server.js << 'EOF'
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    canton: process.env.CANTON_JSON_API_URL,
    timestamp: new Date().toISOString() 
  });
});

// Test Canton connection
app.get('/api/test-canton', async (req, res) => {
  try {
    const response = await fetch(`${process.env.CANTON_JSON_API_URL}/v1/packages`);
    const data = await response.json();
    res.json({ success: true, packages: data.result.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
  console.log(`📡 Canton API: ${process.env.CANTON_JSON_API_URL}`);
});
EOF
```

**Start backend:**
```bash
npm run dev
```

**Test it:**
```bash
# In another terminal
curl http://localhost:3001/health
curl http://localhost:3001/api/test-canton
```

---

## ⚛️ Step 7: Setup Frontend (15 minutes)

```bash
cd /Users/prakharmishra/Downloads/daml-iou-contract-main

# Create React app
npx create-react-app frontend

cd frontend

# Install dependencies
npm install axios react-router-dom @tanstack/react-query lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Configure Tailwind (`tailwind.config.js`):**
```javascript
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

**Add Tailwind to `src/index.css`:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**Create `.env`:**
```bash
echo "REACT_APP_API_URL=http://localhost:3001/api" > .env
```

**Create simple test page (`src/App.js`):**
```javascript
import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    axios.get('http://localhost:3001/health')
      .then(res => setHealth(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-4">Canton IOU DApp</h1>
        {health ? (
          <div className="space-y-2">
            <p className="text-green-600">✅ Backend Connected</p>
            <p className="text-sm text-gray-600">Canton: {health.canton}</p>
            <p className="text-sm text-gray-600">Time: {health.timestamp}</p>
          </div>
        ) : (
          <p className="text-yellow-600">⏳ Connecting...</p>
        )}
      </div>
    </div>
  );
}

export default App;
```

**Start frontend:**
```bash
npm start
```

**Open browser:** http://localhost:3000

**You should see:** "✅ Backend Connected"

---

## ✅ Step 8: Verify Everything Works

**Checklist:**

- [ ] Canton running: `curl http://localhost:7575/v1/query`
- [ ] IOU contract deployed: Check packages endpoint
- [ ] Test parties created: Alice, Bob, Prakhar
- [ ] Backend running: `curl http://localhost:3001/health`
- [ ] Frontend running: Open http://localhost:3000
- [ ] Frontend connects to backend: See green checkmark

**If all checked → You're ready to build! 🎉**

---

## 🎓 What You've Learned

1. **Canton Network** - Privacy-focused blockchain
2. **DAML Contracts** - Smart contracts with built-in privacy
3. **Parties** - Digital identities on Canton
4. **JSON API** - How your app talks to Canton
5. **Full Stack** - Backend + Frontend + Blockchain

---

## 📚 Next Steps

Now that everything is running, follow the detailed guide:

1. **Read:** `CANTON_DAPP_GUIDE.md` - Complete implementation guide
2. **Implement:** Phase 5 - Build full backend API
3. **Implement:** Phase 6 - Build complete frontend
4. **Test:** Create, transfer, and repay IOUs

---

## 🆘 Troubleshooting

### Canton won't start
```bash
cd canton-network-quickstart
make clean
make build
make start
```

### Port already in use
```bash
# Kill process on port 7575
lsof -ti:7575 | xargs kill -9

# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

### Docker memory issues
1. Open Docker Desktop
2. Settings → Resources
3. Set Memory to 8GB
4. Apply & Restart

### Can't find party IDs
```bash
curl http://localhost:7575/v1/parties
```

### Package ID not found
```bash
curl http://localhost:7575/v1/packages | jq
```

---

## 📞 Get Help

- **Canton Discord:** https://discord.gg/canton
- **DAML Forum:** https://discuss.daml.com/
- **Documentation:** https://docs.digitalasset.com/

---

**You're all set! Time to build your Canton DApp! 🚀**
