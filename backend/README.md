# Canton IOU Backend API

Backend API server for the Canton IOU DApp.

## Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
nano .env

# Start development server
npm run dev
```

## Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode

## API Endpoints

### Health & Status
- `GET /health` - Health check
- `GET /api/test-canton` - Test Canton connection

### Authentication (Phase 4)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### IOUs (Phase 5)
- `GET /api/ious` - List user's IOUs
- `POST /api/ious` - Create new IOU
- `GET /api/ious/:id` - Get IOU details
- `POST /api/ious/:id/transfer` - Transfer IOU
- `POST /api/ious/:id/repay` - Repay IOU

### Users (Phase 5)
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user profile
- `GET /api/users/search` - Search users

## Environment Variables

See `.env.example` for all available configuration options.

## Development

This backend connects to Canton Network via the JSON API and provides REST endpoints for the frontend.
