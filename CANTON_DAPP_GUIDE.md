# 🏗️ Complete Guide: Building a Full-Stack Canton DApp for IOU Contract

## 📚 Table of Contents
1. [Understanding Canton Network](#understanding-canton-network)
2. [Architecture Overview](#architecture-overview)
3. [Phase-by-Phase Implementation](#phase-by-phase-implementation)
4. [Technology Stack](#technology-stack)
5. [Key Concepts for Beginners](#key-concepts-for-beginners)

---

## 🎯 Understanding Canton Network

### What Makes Canton Different?

**Traditional Blockchain (Ethereum, etc.):**
```
Transaction → Broadcast to ALL nodes → Everyone sees everything
```

**Canton Network:**
```
Transaction → Only sent to INVOLVED parties → Privacy preserved
```

### Real-World Example with Your IOU:
```
Alice (Bank A) owes Bob (Bank B) 100 USD
├─ Only Alice and Bob can see this IOU
├─ Goldman Sachs on same network: CANNOT see it
└─ When Bob transfers to Prakhar: Alice + Prakhar see it, Bob loses access
```

### Canton's Core Components:

1. **Participant Nodes** - Your application's connection to Canton
2. **Synchronizers** - Coordinate transactions (like traffic controllers)
3. **Parties** - Digital identities (Alice, Bob, Prakhar)
4. **DAML Contracts** - Smart contracts with privacy built-in

---

## 🏛️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND LAYER                          │
│  React App + TailwindCSS + shadcn/ui + Lucide Icons       │
│  - User Dashboard                                           │
│  - IOU Management (Create, Transfer, Repay)                │
│  - Wallet Integration                                       │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/WebSocket
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND API LAYER                        │
│  Node.js + Express + @daml/ledger (Canton SDK)             │
│  - REST API endpoints                                       │
│  - WebSocket for real-time updates                         │
│  - Business logic & validation                             │
└─────────────────────────────────────────────────────────────┘
                            ↕ gRPC/HTTP JSON API
┌─────────────────────────────────────────────────────────────┐
│                  IDENTITY & AUTH LAYER                      │
│  OAuth2 (Keycloak) or JWT-based authentication            │
│  - User → Party mapping                                     │
│  - Session management                                       │
│  - Role-based access control                               │
└─────────────────────────────────────────────────────────────┘
                            ↕ Ledger API
┌─────────────────────────────────────────────────────────────┐
│                   CANTON NETWORK LAYER                      │
│  Participant Nodes + Synchronizers                         │
│  - Local Canton (Development)                              │
│  - Canton DevNet (Testing)                                 │
│  - Canton Network (Production)                             │
└─────────────────────────────────────────────────────────────┘
                            ↕ DAML Runtime
┌─────────────────────────────────────────────────────────────┐
│                    SMART CONTRACT LAYER                     │
│  DAML Contracts (.daml files)                              │
│  - IOU.daml (your contract)                                │
│  - User.daml (identity management)                         │
│  - Wallet.daml (optional: token management)                │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 Phase-by-Phase Implementation

### **PHASE 1: Setup Canton Development Environment** ⚙️

#### What You'll Learn:
- How to run Canton locally
- Understanding participant nodes
- Party allocation and management

#### Steps:

**1.1 Install Canton SDK**
```bash
# Install DAML SDK (includes Canton)
curl https://get.digitalasset.com/install/install.sh | sh

# Verify installation
daml version
canton --version
```

**1.2 Download Canton Network Quickstart**
```bash
cd ~/projects
git clone https://github.com/digital-asset/canton-network-quickstart.git
cd canton-network-quickstart
```

**1.3 Start Local Canton Network**
```bash
# This starts a local Canton network with:
# - Multiple participant nodes
# - A synchronizer
# - JSON API server
make setup
make build
make start
```

**1.4 Verify Canton is Running**
```bash
# Check participant nodes
curl http://localhost:5001/health

# Check JSON API
curl http://localhost:7575/v1/query
```

#### Key Files to Understand:
- `canton.conf` - Network configuration
- `participant1.conf` - Participant node settings
- `domain.conf` - Synchronizer settings

---

### **PHASE 2: Enhance DAML Smart Contracts** 📝

#### What You'll Learn:
- Adding user management
- Implementing authorization patterns
- Event emission for frontend

#### Steps:

**2.1 Create User Management Contract**
```daml
-- daml/User.daml
module User where

import DA.Map (Map)
import qualified DA.Map as Map

template UserProfile
  with
    userId : Party
    username : Text
    email : Text
    role : Text  -- "issuer", "creditor", "admin"
    metadata : Map Text Text
  where
    signatory userId
    
    choice UpdateProfile : ContractId UserProfile
      with
        newEmail : Text
        newMetadata : Map Text Text
      controller userId
      do
        create this with
          email = newEmail
          metadata = newMetadata
```

**2.2 Enhance IOU Contract with Events**
```daml
-- Add to IOU.daml
template IOUProposal
  with
    issuer : Party
    owner : Party
    amount : Decimal
    currency : Text
  where
    signatory issuer
    observer owner
    
    choice Accept : ContractId IOU
      controller owner
      do
        create IOU with
          issuer = issuer
          owner = owner
          amount = amount
          currency = currency
    
    choice Reject : ()
      controller owner
      do
        return ()
```

**2.3 Add Audit Trail**
```daml
-- daml/AuditLog.daml
module AuditLog where

import DA.Time

template IOUAuditLog
  with
    iouId : Text
    action : Text  -- "created", "transferred", "repaid"
    actor : Party
    timestamp : Time
    details : Text
  where
    signatory actor
```

**2.4 Build and Test**
```bash
cd /Users/prakharmishra/Downloads/daml-iou-contract-main
daml build
daml test
```

---

### **PHASE 3: Deploy to Canton Network** 🚀

#### What You'll Learn:
- Uploading DAR files
- Allocating parties
- Testing contracts on Canton

#### Steps:

**3.1 Build DAR (DAML Archive)**
```bash
daml build -o target/daml-iou-contract.dar
```

**3.2 Upload to Canton Participant**
```bash
# Using Canton console
canton -c canton-local.conf

# In Canton console:
participant1.dars.upload("target/daml-iou-contract.dar")
```

**3.3 Allocate Parties**
```bash
# In Canton console:
val alice = participant1.parties.enable("Alice")
val bob = participant1.parties.enable("Bob")
val carol = participant1.parties.enable("Prakhar")
```

**3.4 Test Contract Execution**
```bash
# Create IOU via Canton console
participant1.ledger_api.commands.submit(
  actAs = Seq(alice),
  commands = Seq(
    createCmd(IOU(
      issuer = alice,
      owner = bob,
      amount = 100.0,
      currency = "USD"
    ))
  )
)
```

---

### **PHASE 4: Setup Identity & Authentication Layer** 🔐

#### What You'll Learn:
- Mapping web users to Canton parties
- OAuth2 integration
- Session management

#### Technology Choice:

**Option A: OAuth2 with Keycloak (Recommended for Production)**
- Canton Quickstart includes Keycloak
- Enterprise-grade authentication
- Role-based access control

**Option B: JWT-based (Simpler for Development)**
- Custom JWT tokens
- Faster to implement
- Good for learning

#### Steps (Option B - JWT):

**4.1 Create Identity Service**
```javascript
// backend/src/services/identityService.js
const jwt = require('jsonwebtoken');
const { DamlLedger } = require('@daml/ledger');

class IdentityService {
  constructor(ledgerUrl, jwtSecret) {
    this.ledgerUrl = ledgerUrl;
    this.jwtSecret = jwtSecret;
    this.userPartyMap = new Map(); // userId -> Canton Party
  }

  // Register new user and allocate Canton party
  async registerUser(username, email, password) {
    // 1. Create user in your database
    const userId = await this.createUserInDB(username, email, password);
    
    // 2. Allocate Canton party
    const party = await this.allocateParty(username);
    
    // 3. Map user to party
    this.userPartyMap.set(userId, party);
    
    // 4. Create UserProfile contract on ledger
    await this.createUserProfile(party, username, email);
    
    return { userId, party };
  }

  // Generate JWT token
  generateToken(userId, party) {
    return jwt.sign(
      { userId, party, timestamp: Date.now() },
      this.jwtSecret,
      { expiresIn: '24h' }
    );
  }

  // Verify JWT and return party
  verifyToken(token) {
    const decoded = jwt.verify(token, this.jwtSecret);
    return decoded.party;
  }

  async allocateParty(hint) {
    // Use Canton JSON API to allocate party
    const response = await fetch(`${this.ledgerUrl}/v1/parties/allocate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifierHint: hint })
    });
    const data = await response.json();
    return data.identifier;
  }
}

module.exports = IdentityService;
```

**4.2 Create Authentication Middleware**
```javascript
// backend/src/middleware/auth.js
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    req.party = user.party; // Canton party identifier
    next();
  });
}

module.exports = { authenticateToken };
```

---

### **PHASE 5: Build Backend API (Node.js + Canton SDK)** 🔧

#### What You'll Learn:
- Using @daml/ledger JavaScript SDK
- Creating REST endpoints
- Real-time updates with WebSocket

#### Steps:

**5.1 Initialize Backend Project**
```bash
mkdir -p backend
cd backend
npm init -y

# Install dependencies
npm install express @daml/ledger @daml/types ws jsonwebtoken bcrypt dotenv cors
npm install --save-dev nodemon
```

**5.2 Create Canton Ledger Client**
```javascript
// backend/src/services/cantonClient.js
const { Ledger } = require('@daml/ledger');
const { Party } = require('@daml/types');

class CantonClient {
  constructor(httpJsonUrl, wsUrl) {
    this.httpJsonUrl = httpJsonUrl;
    this.wsUrl = wsUrl;
    this.connections = new Map(); // party -> ledger connection
  }

  // Get or create ledger connection for a party
  async getConnection(party) {
    if (!this.connections.has(party)) {
      const ledger = new Ledger({
        token: this.generateLedgerToken(party),
        httpBaseUrl: this.httpJsonUrl,
        wsBaseUrl: this.wsUrl
      });
      this.connections.set(party, ledger);
    }
    return this.connections.get(party);
  }

  // Generate Canton ledger token for party
  generateLedgerToken(party) {
    // In production, use proper JWT with Canton's auth
    // For local dev, Canton accepts simple tokens
    return Buffer.from(JSON.stringify({
      "https://daml.com/ledger-api": {
        "ledgerId": "participant1",
        "applicationId": "iou-dapp",
        "actAs": [party]
      }
    })).toString('base64');
  }

  // Create IOU
  async createIOU(issuerParty, ownerParty, amount, currency) {
    const ledger = await this.getConnection(issuerParty);
    const result = await ledger.create('IOU:IOU', {
      issuer: issuerParty,
      owner: ownerParty,
      amount: amount.toString(),
      currency: currency
    });
    return result;
  }

  // Query IOUs for a party
  async queryIOUs(party) {
    const ledger = await this.getConnection(party);
    const ious = await ledger.query('IOU:IOU');
    return ious;
  }

  // Exercise Transfer choice
  async transferIOU(ownerParty, contractId, newOwner) {
    const ledger = await this.getConnection(ownerParty);
    const result = await ledger.exercise('IOU:IOU', contractId, 'Transfer', {
      newOwner: newOwner
    });
    return result;
  }

  // Exercise Repay choice
  async repayIOU(issuerParty, contractId) {
    const ledger = await this.getConnection(issuerParty);
    const result = await ledger.exercise('IOU:IOU', contractId, 'Repay', {});
    return result;
  }

  // Stream real-time updates
  streamUpdates(party, callback) {
    this.getConnection(party).then(ledger => {
      const stream = ledger.streamQuery('IOU:IOU');
      stream.on('change', callback);
      return stream;
    });
  }
}

module.exports = CantonClient;
```

**5.3 Create REST API Endpoints**
```javascript
// backend/src/routes/iouRoutes.js
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

module.exports = (cantonClient) => {
  // Get all IOUs for authenticated user
  router.get('/ious', authenticateToken, async (req, res) => {
    try {
      const ious = await cantonClient.queryIOUs(req.party);
      res.json({ success: true, data: ious });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Create new IOU
  router.post('/ious', authenticateToken, async (req, res) => {
    try {
      const { ownerParty, amount, currency } = req.body;
      
      // Validate inputs
      if (!ownerParty || !amount || !currency) {
        return res.status(400).json({ 
          success: false, 
          error: 'Missing required fields' 
        });
      }

      const result = await cantonClient.createIOU(
        req.party,
        ownerParty,
        parseFloat(amount),
        currency
      );

      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Transfer IOU
  router.post('/ious/:contractId/transfer', authenticateToken, async (req, res) => {
    try {
      const { contractId } = req.params;
      const { newOwner } = req.body;

      const result = await cantonClient.transferIOU(
        req.party,
        contractId,
        newOwner
      );

      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Repay IOU
  router.post('/ious/:contractId/repay', authenticateToken, async (req, res) => {
    try {
      const { contractId } = req.params;

      const result = await cantonClient.repayIOU(req.party, contractId);

      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  return router;
};
```

**5.4 Create Main Server**
```javascript
// backend/src/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const CantonClient = require('./services/cantonClient');
const IdentityService = require('./services/identityService');
const authRoutes = require('./routes/authRoutes');
const iouRoutes = require('./routes/iouRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize services
const cantonClient = new CantonClient(
  process.env.CANTON_JSON_API_URL || 'http://localhost:7575',
  process.env.CANTON_WS_URL || 'ws://localhost:7575'
);

const identityService = new IdentityService(
  process.env.CANTON_JSON_API_URL,
  process.env.JWT_SECRET
);

// Routes
app.use('/api/auth', authRoutes(identityService));
app.use('/api', iouRoutes(cantonClient));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend API running on http://localhost:${PORT}`);
  console.log(`📡 Connected to Canton at ${process.env.CANTON_JSON_API_URL}`);
});
```

**5.5 Environment Configuration**
```bash
# backend/.env
PORT=3001
CANTON_JSON_API_URL=http://localhost:7575
CANTON_WS_URL=ws://localhost:7575
JWT_SECRET=your-super-secret-key-change-in-production
DATABASE_URL=postgresql://localhost/iou_dapp
```

---

### **PHASE 6: Build Frontend (React + Web3 Integration)** ⚛️

#### What You'll Learn:
- React hooks for Canton data
- Real-time updates via WebSocket
- Modern UI with TailwindCSS + shadcn/ui

#### Steps:

**6.1 Initialize React Project**
```bash
cd ..
npx create-react-app frontend
cd frontend

# Install dependencies
npm install axios react-router-dom @tanstack/react-query lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Install shadcn/ui
npx shadcn-ui@latest init
```

**6.2 Configure TailwindCSS**
```javascript
// frontend/tailwind.config.js
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**6.3 Create Canton API Client**
```javascript
// frontend/src/services/cantonApi.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

class CantonAPI {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Add auth token to requests
    this.client.interceptors.request.use(config => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Authentication
  async login(username, password) {
    const response = await this.client.post('/auth/login', { username, password });
    localStorage.setItem('authToken', response.data.token);
    return response.data;
  }

  async register(username, email, password) {
    const response = await this.client.post('/auth/register', { 
      username, 
      email, 
      password 
    });
    return response.data;
  }

  logout() {
    localStorage.removeItem('authToken');
  }

  // IOU Operations
  async getIOUs() {
    const response = await this.client.get('/ious');
    return response.data.data;
  }

  async createIOU(ownerParty, amount, currency) {
    const response = await this.client.post('/ious', {
      ownerParty,
      amount,
      currency
    });
    return response.data.data;
  }

  async transferIOU(contractId, newOwner) {
    const response = await this.client.post(`/ious/${contractId}/transfer`, {
      newOwner
    });
    return response.data.data;
  }

  async repayIOU(contractId) {
    const response = await this.client.post(`/ious/${contractId}/repay`);
    return response.data.data;
  }
}

export default new CantonAPI();
```

**6.4 Create IOU Dashboard Component**
```jsx
// frontend/src/components/IOUDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Send, CheckCircle, Loader2 } from 'lucide-react';
import cantonApi from '../services/cantonApi';

export default function IOUDashboard() {
  const queryClient = useQueryClient();

  // Fetch IOUs
  const { data: ious, isLoading } = useQuery({
    queryKey: ['ious'],
    queryFn: () => cantonApi.getIOUs(),
    refetchInterval: 5000 // Poll every 5 seconds
  });

  // Create IOU mutation
  const createMutation = useMutation({
    mutationFn: ({ ownerParty, amount, currency }) => 
      cantonApi.createIOU(ownerParty, amount, currency),
    onSuccess: () => {
      queryClient.invalidateQueries(['ious']);
    }
  });

  // Transfer IOU mutation
  const transferMutation = useMutation({
    mutationFn: ({ contractId, newOwner }) => 
      cantonApi.transferIOU(contractId, newOwner),
    onSuccess: () => {
      queryClient.invalidateQueries(['ious']);
    }
  });

  // Repay IOU mutation
  const repayMutation = useMutation({
    mutationFn: (contractId) => cantonApi.repayIOU(contractId),
    onSuccess: () => {
      queryClient.invalidateQueries(['ious']);
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My IOUs</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Create IOU
        </button>
      </div>

      {/* IOUs as Issuer (I owe others) */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">I Owe (Debts)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ious?.filter(iou => iou.payload.issuer === currentParty).map(iou => (
            <IOUCard
              key={iou.contractId}
              iou={iou}
              type="debt"
              onRepay={() => repayMutation.mutate(iou.contractId)}
            />
          ))}
        </div>
      </section>

      {/* IOUs as Owner (Others owe me) */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Owed to Me (Credits)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ious?.filter(iou => iou.payload.owner === currentParty).map(iou => (
            <IOUCard
              key={iou.contractId}
              iou={iou}
              type="credit"
              onTransfer={(newOwner) => 
                transferMutation.mutate({ 
                  contractId: iou.contractId, 
                  newOwner 
                })
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
}

// IOU Card Component
function IOUCard({ iou, type, onRepay, onTransfer }) {
  const [showTransferModal, setShowTransferModal] = useState(false);

  return (
    <div className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm text-gray-500">
            {type === 'debt' ? 'I owe' : 'Owed by'}
          </p>
          <p className="font-semibold">
            {type === 'debt' ? iou.payload.owner : iou.payload.issuer}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm ${
          type === 'debt' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
        }`}>
          {type === 'debt' ? 'Debt' : 'Credit'}
        </span>
      </div>

      <div className="mb-4">
        <p className="text-3xl font-bold">
          {iou.payload.amount} {iou.payload.currency}
        </p>
      </div>

      <div className="flex gap-2">
        {type === 'debt' && (
          <button
            onClick={onRepay}
            className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            <CheckCircle className="w-4 h-4" />
            Repay
          </button>
        )}
        {type === 'credit' && (
          <button
            onClick={() => setShowTransferModal(true)}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            <Send className="w-4 h-4" />
            Transfer
          </button>
        )}
      </div>
    </div>
  );
}
```

**6.5 Create Login Component**
```jsx
// frontend/src/components/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import cantonApi from '../services/cantonApi';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await cantonApi.login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-center mb-8">
          Canton IOU DApp
        </h2>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

---

### **PHASE 7: Integration Testing & Documentation** ✅

#### Testing Checklist:

**7.1 Unit Tests**
```bash
# Test DAML contracts
cd daml-iou-contract-main
daml test

# Test backend API
cd backend
npm test
```

**7.2 Integration Tests**
```javascript
// backend/tests/integration/iou.test.js
const request = require('supertest');
const app = require('../../src/server');

describe('IOU API Integration Tests', () => {
  let authToken;
  let aliceParty;
  let bobParty;

  beforeAll(async () => {
    // Register test users
    const alice = await request(app)
      .post('/api/auth/register')
      .send({ username: 'alice-test', email: 'alice@test.com', password: 'test123' });
    
    authToken = alice.body.token;
    aliceParty = alice.body.party;
  });

  test('Create IOU', async () => {
    const response = await request(app)
      .post('/api/ious')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        ownerParty: bobParty,
        amount: 100,
        currency: 'USD'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
```

**7.3 End-to-End Tests**
```javascript
// frontend/cypress/e2e/iou-flow.cy.js
describe('IOU Complete Flow', () => {
  it('should create, transfer, and repay IOU', () => {
    // Login as Alice
    cy.visit('/login');
    cy.get('input[name="username"]').type('alice');
    cy.get('input[name="password"]').type('password123');
    cy.get('button[type="submit"]').click();

    // Create IOU
    cy.contains('Create IOU').click();
    cy.get('input[name="owner"]').type('Bob::1234');
    cy.get('input[name="amount"]').type('100');
    cy.get('select[name="currency"]').select('USD');
    cy.contains('Submit').click();

    // Verify IOU appears
    cy.contains('100 USD').should('be.visible');
  });
});
```

---

## 🛠️ Technology Stack Summary

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Canton SDK**: `@daml/ledger`, `@daml/types`
- **Authentication**: JWT / OAuth2 (Keycloak)
- **Database**: PostgreSQL (for user data)
- **Real-time**: WebSocket

### Frontend
- **Framework**: React 18+
- **Styling**: TailwindCSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **State Management**: @tanstack/react-query
- **Routing**: React Router
- **HTTP Client**: Axios

### Smart Contracts
- **Language**: DAML
- **Runtime**: Canton Network
- **Testing**: DAML Script

### DevOps
- **Local Development**: Canton LocalNet
- **Testing**: Canton DevNet
- **Production**: Canton Network
- **CI/CD**: GitHub Actions
- **Monitoring**: Canton Observability Dashboard

---

## 🎓 Key Concepts for Beginners

### 1. **What is a Party in Canton?**
```
Party = Digital Identity on Canton Network
- Like an Ethereum address, but with privacy
- Format: "Alice::1234abcd5678"
- Only parties in a contract can see it
```

### 2. **What is a Contract ID?**
```
Contract ID = Unique identifier for a contract instance
- Like a database primary key
- Format: "00abc123def456..."
- Used to exercise choices on contracts
```

### 3. **What is the Ledger API?**
```
Ledger API = Your app's interface to Canton
- HTTP JSON API: REST-like endpoints
- gRPC API: High-performance streaming
- WebSocket: Real-time updates
```

### 4. **Privacy Model**
```
Traditional Blockchain:
Alice → Bob transfer = EVERYONE sees it

Canton Network:
Alice → Bob transfer = ONLY Alice and Bob see it
```

### 5. **Synchronizers vs Validators**
```
Synchronizers = Traffic controllers
- Coordinate transactions
- Don't store contract data
- Ensure consistency

Validators (Participant Nodes) = Data stores
- Store contracts for their parties
- Execute DAML code
- Maintain privacy
```

---

## 📚 Learning Resources

### Official Documentation
- [Canton Network Docs](https://docs.digitalasset.com/)
- [DAML Documentation](https://docs.daml.com/)
- [Canton Network Quickstart](https://github.com/digital-asset/canton-network-quickstart)

### Video Tutorials
- Canton Network Overview (YouTube)
- DAML Fundamentals Course
- Building DApps on Canton

### Community
- [Canton Discord](https://discord.gg/canton)
- [DAML Forum](https://discuss.daml.com/)
- [GitHub Discussions](https://github.com/digital-asset/daml/discussions)

---

## 🚀 Next Steps

1. **Start with Phase 1**: Get Canton running locally
2. **Experiment**: Create parties, deploy contracts
3. **Build incrementally**: Don't try to build everything at once
4. **Test frequently**: Use DAML Script and integration tests
5. **Ask for help**: Canton community is very responsive

---

## 📝 Common Pitfalls to Avoid

### ❌ Don't Do This:
1. **Broadcasting sensitive data** - Canton is private by design
2. **Hardcoding party identifiers** - Use dynamic party allocation
3. **Skipping authorization checks** - Always verify party permissions
4. **Ignoring contract lifecycle** - Contracts must be archived properly
5. **Not handling async operations** - Canton operations are async

### ✅ Do This Instead:
1. **Use observers wisely** - Only add parties that need to see data
2. **Implement proper identity mapping** - User → Party relationship
3. **Use DAML authorization** - Let DAML enforce permissions
4. **Implement Archive choices** - Follow CompliDaml CB-001
5. **Use async/await** - Handle promises correctly

---

## 🎯 Success Criteria

You'll know you've succeeded when:
- ✅ Canton network runs locally
- ✅ Users can register and get Canton parties
- ✅ IOUs can be created via frontend
- ✅ Transfers work between parties
- ✅ Repayments archive contracts
- ✅ Real-time updates work
- ✅ Privacy is maintained (parties only see their contracts)

---

**Good luck building your Canton DApp! 🚀**

Remember: Canton is different from traditional blockchains. Embrace the privacy model, and you'll build something truly unique.
