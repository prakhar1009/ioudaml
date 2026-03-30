# Deployment Guide

## Local Development Deployment

### Prerequisites
- DAML SDK installed
- Canton Network running
- Node.js 18+
- Docker (optional)

### Step 1: Deploy DAML Contracts

```bash
# Build contracts
daml build

# Deploy to Canton
./scripts/deploy-local.sh

# Allocate test parties
./scripts/allocate-parties.sh
```

### Step 2: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your settings
nano .env

# Start backend
npm run dev
```

### Step 3: Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start frontend
npm start
```

### Step 4: Verify Deployment

1. Open http://localhost:3000
2. Check backend status (should be green)
3. Check Canton status (should be green)

## Docker Deployment

### Using Docker Compose

```bash
# Build and start all services
docker-compose -f docker/docker-compose.yml up -d

# View logs
docker-compose -f docker/docker-compose.yml logs -f

# Stop services
docker-compose -f docker/docker-compose.yml down
```

## Canton DevNet Deployment

### Step 1: Configure for DevNet

Update `backend/.env`:
```
CANTON_JSON_API_URL=https://devnet.canton.network/api
```

### Step 2: Deploy Contracts

```bash
# Use DevNet deployment script
./scripts/deploy-devnet.sh
```

### Step 3: Deploy Backend

Deploy to your preferred hosting:
- Heroku
- AWS ECS
- Google Cloud Run
- Digital Ocean

### Step 4: Deploy Frontend

Deploy to:
- Netlify
- Vercel
- AWS S3 + CloudFront
- GitHub Pages

## Production Deployment

### Environment Variables

**Backend:**
```bash
NODE_ENV=production
PORT=3001
CANTON_JSON_API_URL=<production-canton-url>
JWT_SECRET=<strong-random-secret>
DATABASE_URL=<production-db-url>
```

**Frontend:**
```bash
REACT_APP_API_URL=<production-backend-url>
```

### Security Checklist

- [ ] Use HTTPS for all connections
- [ ] Set strong JWT secret
- [ ] Enable CORS only for trusted domains
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting
- [ ] Set up monitoring and logging
- [ ] Configure database backups
- [ ] Use secure password hashing (bcrypt)

### Monitoring

Set up monitoring for:
- Backend API health
- Canton Network connectivity
- Database performance
- Error rates
- Response times

### Backup Strategy

- Database: Daily automated backups
- Canton contracts: Version control DAR files
- Configuration: Store in secure vault

## Troubleshooting

### Backend won't start
- Check Canton is running: `curl http://localhost:7575/v1/query`
- Verify environment variables
- Check logs: `npm run dev`

### Frontend can't connect to backend
- Verify backend is running: `curl http://localhost:3001/health`
- Check CORS settings
- Verify API URL in `.env`

### Canton connection fails
- Ensure Canton Network is running
- Check JSON API URL
- Verify network connectivity
