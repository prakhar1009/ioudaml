# 🏗️ Canton IOU DApp - Architecture Deep Dive

## 🎯 System Overview

This document explains how all components work together in your Canton DApp.

---

## 📐 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              React Frontend (Port 3000)                   │  │
│  │  • Login/Register UI                                      │  │
│  │  • IOU Dashboard                                          │  │
│  │  • Create/Transfer/Repay IOUs                            │  │
│  │  • Real-time updates via WebSocket                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕ HTTP/WebSocket
┌─────────────────────────────────────────────────────────────────┐
│                    Backend API (Port 3001)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   Express.js Server                       │  │
│  │  • REST API endpoints                                     │  │
│  │  • JWT authentication                                     │  │
│  │  • User → Party mapping                                   │  │
│  │  • Business logic validation                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              @daml/ledger SDK Client                      │  │
│  │  • Create contracts                                       │  │
│  │  • Exercise choices                                       │  │
│  │  • Query contracts                                        │  │
│  │  • Stream updates                                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕ HTTP JSON API / gRPC
┌─────────────────────────────────────────────────────────────────┐
│              Canton Network (Local/DevNet)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           JSON API Server (Port 7575)                     │  │
│  │  • HTTP endpoints for ledger operations                   │  │
│  │  • WebSocket for streaming                                │  │
│  │  • Authentication & authorization                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Participant Node 1 (Alice's node)                 │  │
│  │  • Stores contracts for Alice                             │  │
│  │  • Executes DAML code                                     │  │
│  │  • Maintains privacy                                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Participant Node 2 (Bob's node)                   │  │
│  │  • Stores contracts for Bob                               │  │
│  │  • Independent from Alice's node                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Synchronizer (Domain)                        │  │
│  │  • Coordinates transactions                               │  │
│  │  • Ensures consistency                                    │  │
│  │  • Doesn't store contract data                            │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕ DAML Runtime
┌─────────────────────────────────────────────────────────────────┐
│                    DAML Smart Contracts                         │
│  • IOU.daml - Debt tracking contract                           │
│  • User.daml - User profile management                         │
│  • IOUProposal.daml - Approval workflow                        │
│  • AuditLog.daml - Transaction history                         │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Examples

### Example 1: Creating an IOU

```
User Action: Alice creates IOU for Bob (100 USD)

1. Frontend (React)
   ├─ User fills form: owner=Bob, amount=100, currency=USD
   ├─ Clicks "Create IOU"
   └─ Sends POST /api/ious with JWT token

2. Backend (Express)
   ├─ Validates JWT → extracts Alice's party ID
   ├─ Validates input (amount > 0, valid currency)
   ├─ Calls cantonClient.createIOU(aliceParty, bobParty, 100, "USD")
   └─ Returns contract ID to frontend

3. Canton SDK (@daml/ledger)
   ├─ Generates ledger token for Alice
   ├─ Calls JSON API: POST /v1/create
   └─ Sends contract payload

4. Canton JSON API
   ├─ Authenticates request
   ├─ Validates Alice can create contract
   ├─ Forwards to participant node
   └─ Returns contract ID

5. Participant Node (Alice's)
   ├─ Validates DAML contract rules (ensure amount > 0)
   ├─ Checks Alice is signatory
   ├─ Stores contract in ledger
   └─ Notifies synchronizer

6. Synchronizer
   ├─ Coordinates with Bob's participant node
   ├─ Ensures Bob can see contract (he's observer)
   └─ Confirms transaction

7. Participant Node (Bob's)
   ├─ Receives contract (Bob is observer)
   ├─ Stores in Bob's ledger view
   └─ Bob can now query and see this IOU

8. Real-time Update
   ├─ WebSocket stream detects new contract
   ├─ Backend pushes update to frontend
   └─ Frontend updates UI without refresh
```

**Key Privacy Point:** Prakhar's participant node NEVER receives this contract because she's not a signatory or observer.

---

### Example 2: Transferring an IOU

```
User Action: Bob transfers IOU to Prakhar

1. Frontend
   ├─ Bob clicks "Transfer" on IOU card
   ├─ Selects Prakhar from user list
   └─ POST /api/ious/:contractId/transfer

2. Backend
   ├─ Validates Bob owns this IOU (he's current owner)
   ├─ Calls cantonClient.transferIOU(bobParty, contractId, carolParty)
   └─ Returns new contract ID

3. Canton SDK
   ├─ Calls JSON API: POST /v1/exercise
   ├─ Template: IOU:IOU
   ├─ Choice: Transfer
   └─ Argument: { newOwner: carolParty }

4. Canton Network
   ├─ Validates Bob is controller of Transfer choice
   ├─ Archives old IOU (Alice → Bob)
   ├─ Creates new IOU (Alice → Prakhar)
   └─ Updates all affected participant nodes

5. Privacy Changes
   ├─ Bob's node: Old IOU archived, no longer visible
   ├─ Prakhar's node: New IOU appears (she's now observer)
   └─ Alice's node: Sees both (she's issuer on both)

6. Frontend Updates
   ├─ Bob's dashboard: IOU disappears from "Credits"
   ├─ Prakhar's dashboard: IOU appears in "Credits"
   └─ Alice's dashboard: Still shows in "Debts" (owner changed)
```

---

### Example 3: Repaying an IOU

```
User Action: Alice repays debt to Prakhar

1. Frontend
   ├─ Alice clicks "Repay" on IOU
   └─ POST /api/ious/:contractId/repay

2. Backend
   ├─ Validates Alice is issuer
   ├─ Calls cantonClient.repayIOU(aliceParty, contractId)
   └─ Returns success

3. Canton Network
   ├─ Validates Alice is controller of Repay choice
   ├─ Executes Repay choice (returns ())
   └─ Archives contract

4. Result
   ├─ Contract no longer exists on ledger
   ├─ Alice's node: IOU disappears
   ├─ Prakhar's node: IOU disappears
   └─ Audit log created (if implemented)

5. Frontend Updates
   ├─ Alice's dashboard: IOU removed from "Debts"
   ├─ Prakhar's dashboard: IOU removed from "Credits"
   └─ Success notification shown
```

---

## 🔐 Identity & Authentication Flow

### User Registration

```
1. User submits: username, email, password

2. Backend validates input

3. Backend allocates Canton party:
   POST /v1/parties/allocate
   { "identifierHint": "username" }
   → Returns: "username::abc123..."

4. Backend creates user in database:
   {
     username: "alice",
     email: "alice@example.com",
     password_hash: bcrypt.hash(password),
     canton_party: "alice::abc123..."
   }

5. Backend creates UserProfile contract on Canton:
   Template: User:UserProfile
   Payload: {
     userId: "alice::abc123...",
     username: "alice",
     email: "alice@example.com",
     role: "user"
   }

6. Backend returns JWT token:
   {
     userId: 1,
     username: "alice",
     party: "alice::abc123...",
     exp: timestamp + 24h
   }

7. Frontend stores token in localStorage

8. Frontend redirects to dashboard
```

### Authenticated Request

```
1. Frontend makes API request:
   GET /api/ious
   Headers: { Authorization: "Bearer <JWT>" }

2. Backend auth middleware:
   ├─ Extracts JWT from header
   ├─ Verifies signature
   ├─ Checks expiration
   └─ Attaches user info to req object

3. Route handler:
   ├─ Accesses req.user.party
   ├─ Queries Canton for this party's IOUs
   └─ Returns filtered results

4. Canton ensures privacy:
   ├─ Only returns contracts where party is signatory/observer
   └─ Other parties' contracts invisible
```

---

## 🔌 Canton SDK Integration

### Creating Ledger Connection

```javascript
// backend/src/services/cantonClient.js

const { Ledger } = require('@daml/ledger');

class CantonClient {
  constructor(httpJsonUrl, wsUrl) {
    this.httpJsonUrl = httpJsonUrl;
    this.wsUrl = wsUrl;
  }

  // Create connection for specific party
  async getConnection(party) {
    const ledger = new Ledger({
      token: this.generateToken(party),
      httpBaseUrl: this.httpJsonUrl,
      wsBaseUrl: this.wsUrl
    });
    return ledger;
  }

  // Generate JWT for Canton
  generateToken(party) {
    const payload = {
      "https://daml.com/ledger-api": {
        "ledgerId": "participant1",
        "applicationId": "iou-dapp",
        "actAs": [party],
        "readAs": []
      }
    };
    return Buffer.from(JSON.stringify(payload)).toString('base64');
  }
}
```

### Contract Operations

```javascript
// Create contract
const result = await ledger.create('IOU:IOU', {
  issuer: 'alice::123',
  owner: 'bob::456',
  amount: '100.0',
  currency: 'USD'
});
// Returns: { contractId: '00abc...', payload: {...} }

// Query contracts
const ious = await ledger.query('IOU:IOU');
// Returns: [{ contractId, payload, signatories, observers }]

// Exercise choice
const result = await ledger.exercise(
  'IOU:IOU',
  contractId,
  'Transfer',
  { newOwner: 'carol::789' }
);
// Returns: { exerciseResult, events: [...] }

// Stream updates
const stream = ledger.streamQuery('IOU:IOU');
stream.on('change', (contracts) => {
  console.log('IOUs updated:', contracts);
});
```

---

## 🌐 Real-Time Updates Architecture

### WebSocket Flow

```
1. Frontend connects to WebSocket:
   const ws = new WebSocket('ws://localhost:3001/ws');

2. Backend authenticates connection:
   ├─ Validates JWT from query param
   ├─ Extracts party ID
   └─ Creates Canton stream for this party

3. Backend subscribes to Canton updates:
   const stream = ledger.streamQuery('IOU:IOU');
   stream.on('change', (contracts) => {
     ws.send(JSON.stringify({
       type: 'IOU_UPDATE',
       data: contracts
     }));
   });

4. Frontend receives updates:
   ws.onmessage = (event) => {
     const { type, data } = JSON.parse(event.data);
     if (type === 'IOU_UPDATE') {
       updateIOUList(data);
     }
   };

5. UI updates automatically:
   ├─ React Query invalidates cache
   ├─ Components re-render
   └─ User sees changes instantly
```

### Update Scenarios

**Scenario 1: Alice creates IOU for Bob**
- Alice's frontend: Sees new IOU in "Debts" immediately
- Bob's frontend: Sees new IOU in "Credits" immediately (via WebSocket)
- Prakhar's frontend: No update (she's not involved)

**Scenario 2: Bob transfers to Prakhar**
- Bob's frontend: IOU disappears from "Credits"
- Prakhar's frontend: IOU appears in "Credits"
- Alice's frontend: Owner changes from Bob to Prakhar

---

## 🗄️ Data Models

### Database Schema (PostgreSQL)

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  canton_party VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Sessions table (optional, for refresh tokens)
CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  refresh_token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Audit log table (optional, for tracking actions)
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  action VARCHAR(50) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  resource_id VARCHAR(255),
  details JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Canton Contract Models

```daml
-- IOU Contract
template IOU
  with
    issuer : Party      -- Who owes the money
    owner : Party       -- Who is owed the money
    amount : Decimal    -- How much
    currency : Text     -- USD, EUR, etc.
  where
    signatory issuer
    observer owner
    ensure amount > 0.0

-- User Profile Contract
template UserProfile
  with
    userId : Party
    username : Text
    email : Text
    role : Text
    metadata : Map Text Text
  where
    signatory userId

-- IOU Proposal Contract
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
      do create IOU with ..
    
    choice Reject : ()
      controller owner
      do return ()
```

---

## 🔒 Security Architecture

### Authentication Layers

```
Layer 1: Frontend → Backend
├─ JWT token in Authorization header
├─ Token contains: userId, party, exp
└─ Validated by Express middleware

Layer 2: Backend → Canton
├─ Canton ledger token
├─ Token contains: party, applicationId
└─ Validated by Canton JSON API

Layer 3: Canton Authorization
├─ DAML contract rules (signatory/observer)
├─ Choice controllers
└─ Enforced by Canton runtime
```

### Security Best Practices

1. **Password Security**
   - Hash with bcrypt (cost factor 10+)
   - Never store plain text passwords
   - Implement password strength requirements

2. **JWT Security**
   - Use strong secret (256-bit random)
   - Short expiration (24 hours)
   - Implement refresh tokens
   - Store securely (httpOnly cookies in production)

3. **API Security**
   - Rate limiting on auth endpoints
   - Input validation on all endpoints
   - CORS configuration
   - HTTPS in production

4. **Canton Security**
   - Party isolation (contracts only visible to participants)
   - Choice authorization (only controllers can exercise)
   - Immutable audit trail

---

## 📊 Performance Considerations

### Caching Strategy

```
Frontend:
├─ React Query cache (5 minutes)
├─ localStorage for auth token
└─ In-memory cache for user list

Backend:
├─ Canton connection pooling
├─ Redis cache for user → party mapping
└─ Response caching for public data

Canton:
├─ Participant node caches contracts
├─ Synchronizer caches transaction metadata
└─ Database indexes on contract fields
```

### Optimization Tips

1. **Query Optimization**
   - Use specific template IDs in queries
   - Filter on Canton side, not in application
   - Paginate large result sets

2. **WebSocket Optimization**
   - One connection per user
   - Reconnect with exponential backoff
   - Heartbeat to detect disconnections

3. **Frontend Optimization**
   - Lazy load components
   - Virtualize long lists
   - Debounce search inputs
   - Optimize re-renders with React.memo

---

## 🚀 Deployment Architecture

### Development Environment

```
Local Machine:
├─ Canton LocalNet (Docker)
├─ Backend (Node.js dev server)
├─ Frontend (React dev server)
└─ PostgreSQL (Docker)
```

### Production Environment

```
Cloud Infrastructure:
├─ Canton DevNet/Network (managed)
├─ Backend (Kubernetes/ECS)
│   ├─ Load balancer
│   ├─ Multiple instances
│   └─ Auto-scaling
├─ Frontend (CDN + S3/Netlify)
├─ Database (RDS PostgreSQL)
└─ Redis (ElastiCache)
```

---

## 🔍 Monitoring & Observability

### Metrics to Track

```
Application Metrics:
├─ API response times
├─ Error rates
├─ Active WebSocket connections
└─ User activity

Canton Metrics:
├─ Transaction throughput
├─ Contract creation rate
├─ Participant node health
└─ Synchronizer latency

Business Metrics:
├─ Total IOUs created
├─ Average IOU amount
├─ Transfer frequency
└─ Repayment rate
```

### Logging Strategy

```
Frontend:
├─ User actions (analytics)
├─ API errors
└─ WebSocket events

Backend:
├─ Request logs (Morgan)
├─ Error logs (Winston)
├─ Canton API calls
└─ Authentication events

Canton:
├─ Transaction logs
├─ Contract events
└─ Node health logs
```

---

## 🎯 Summary

This architecture provides:
- ✅ **Privacy**: Only involved parties see contracts
- ✅ **Security**: Multi-layer authentication and authorization
- ✅ **Scalability**: Stateless backend, distributed Canton
- ✅ **Real-time**: WebSocket updates for instant UI refresh
- ✅ **Maintainability**: Clear separation of concerns
- ✅ **Testability**: Each layer independently testable

**Next Steps:** Start implementing following the `IMPLEMENTATION_ROADMAP.md`!
