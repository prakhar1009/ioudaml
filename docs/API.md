# API Documentation

## Base URL
```
http://localhost:3001/api
```

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Health & Status

#### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "Canton IOU Backend",
  "canton": "http://localhost:7575",
  "timestamp": "2024-03-30T10:00:00.000Z",
  "version": "1.0.0"
}
```

#### GET /api/test-canton
Test Canton Network connection.

**Response:**
```json
{
  "success": true,
  "message": "Canton connection successful",
  "packages": 5
}
```

### Authentication (Phase 4)

#### POST /api/auth/register
Register a new user.

**Request:**
```json
{
  "username": "alice",
  "email": "alice@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "alice",
    "email": "alice@example.com",
    "party": "alice::1234abc..."
  }
}
```

#### POST /api/auth/login
Login user.

**Request:**
```json
{
  "username": "alice",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "alice",
    "party": "alice::1234abc..."
  }
}
```

### IOUs (Phase 5)

#### GET /api/ious
Get all IOUs for authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "contractId": "00abc123...",
      "payload": {
        "issuer": "alice::1234abc...",
        "owner": "bob::5678def...",
        "amount": "100.0",
        "currency": "USD"
      }
    }
  ]
}
```

#### POST /api/ious
Create a new IOU.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "ownerParty": "bob::5678def...",
  "amount": 100.0,
  "currency": "USD"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "contractId": "00abc123...",
    "payload": {
      "issuer": "alice::1234abc...",
      "owner": "bob::5678def...",
      "amount": "100.0",
      "currency": "USD"
    }
  }
}
```

#### POST /api/ious/:contractId/transfer
Transfer IOU to new owner.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "newOwner": "prakhar::9012ghi..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "contractId": "00def456...",
    "payload": {
      "issuer": "alice::1234abc...",
      "owner": "prakhar::9012ghi...",
      "amount": "100.0",
      "currency": "USD"
    }
  }
}
```

#### POST /api/ious/:contractId/repay
Repay and archive IOU.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "IOU repaid successfully"
}
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Common Error Codes

- `400` - Bad Request (invalid input)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error
