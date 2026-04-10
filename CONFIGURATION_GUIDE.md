# Configuration Guide for SCCMS

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (HTML/CSS/JS)                   │
│                   Responsive Web Interface                   │
└──────────────────────────┬──────────────────────────────────┘
                          │
                    HTTP/REST API
                          │
┌──────────────────────────▼──────────────────────────────────┐
│              Backend (Node.js/Express)                       │
│  - Authentication (JWT)                                     │
│  - Change Management                                        │
│  - Configuration Control                                    │
│  - Analytics & Metrics                                      │
└──────────────────────────┬──────────────────────────────────┘
                          │
┌──────────────────────────▼──────────────────────────────────┐
│         Database (SQLite3 - scm.db)                         │
│  - Users                - Metrics                           │
│  - Products             - Configuration History              │
│  - Changes              - Change History                     │
│  - Configurations                                            │
└─────────────────────────────────────────────────────────────┘
```

## Backend Configuration

### Server Settings

File: `backend/server.js`

```javascript
// Default configurations:
PORT = 5000
NODE_ENV = 'development'
JWT_SECRET = 'sccms-secret-key-2025'
JWT_EXPIRY = '24h'
Database = './scm.db'
```

### Change These for Production:

1. **JWT_SECRET**: Change to a strong random string
   ```javascript
   // Generate random secret:
   require('crypto').randomBytes(32).toString('hex')
   ```

2. **DATABASE**: Use a production database
   ```javascript
   // Consider PostgreSQL or MySQL for production:
   // Install: npm install pg
   ```

3. **CORS_ORIGIN**: Specify allowed domains
   ```javascript
   // Instead of '*', use specific domains:
   cors({
     origin: ['https://yourdomain.com', 'https://app.yourdomain.com'],
     credentials: true
   })
   ```

4. **HTTPS**: Enable SSL/TLS
   ```javascript
   const https = require('https');
   const fs = require('fs');
   
   const options = {
     key: fs.readFileSync('path/to/key.pem'),
     cert: fs.readFileSync('path/to/cert.pem')
   };
   
   https.createServer(options, app).listen(PORT);
   ```

## Frontend Configuration

### API Connection

File: `frontend/assets/js/app.js` (Line 4)

```javascript
// Current configuration:
const API_BASE_URL = 'http://localhost:5000/api';

// For production:
const API_BASE_URL = 'https://api.yourdomain.com/api';
```

### Theme Customization

File: `frontend/assets/css/styles.css` (Lines 1-15)

```css
:root {
  --primary-color: #3498db;        /* Main blue color */
  --primary-dark: #2980b9;         /* Darker blue */
  --secondary-color: #2c3e50;      /* Dark gray */
  --success-color: #27ae60;        /* Green */
  --warning-color: #f39c12;        /* Orange */
  --danger-color: #e74c3c;         /* Red */
  --light-gray: #ecf0f1;           /* Light background */
  --medium-gray: #95a5a6;          /* Medium text */
  --dark-gray: #34495e;            /* Dark text */
}
```

Modify these colors to match your brand:
```css
--primary-color: #ff6b6b;       /* Red */
--secondary-color: #1a1a1a;     /* Black */
```

## Database Configuration

### SQLite Setup (Default)

The database is automatically created on first run:
```
backend/scm.db (automatically created)
```

### PostgreSQL Setup (For Production)

1. Install PostgreSQL driver:
   ```bash
   npm install pg
   ```

2. Update `server.js`:
   ```javascript
   const { Pool } = require('pg');
   
   const pool = new Pool({
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     database: process.env.DB_NAME
   });
   ```

3. Update `.env`:
   ```
   DB_USER=sccms
   DB_PASSWORD=secure_password
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=sccms_db
   ```

## Security Configuration

### 1. Password Policy

Current: Any string accepted (demo mode)

For production, add validation in `backend/server.js`:
```javascript
function validatePassword(password) {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(password);
}
```

Requirements:
- Minimum 8 characters
- 1 uppercase letter
- 1 lowercase letter
- 1 digit
- 1 special character

### 2. Rate Limiting

Add to `backend/server.js`:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### 3. HTTPS Setup

For production deployment:
```bash
# Using Let's Encrypt (free SSL certificates)
certbot certonly --standalone -d yourdomain.com

# Configure in server.js:
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('/etc/letsencrypt/live/yourdomain.com/privkey.pem'),
  cert: fs.readFileSync('/etc/letsencrypt/live/yourdomain.com/fullchain.pem')
};

https.createServer(options, app).listen(443);
```

## Performance Tuning

### 1. Database Indexing

Add to `backend/server.js` initialization:
```javascript
db.run(`CREATE INDEX IF NOT EXISTS idx_product_id 
  ON change_requests(product_id)`);
db.run(`CREATE INDEX IF NOT EXISTS idx_status 
  ON change_requests(status)`);
```

### 2. Connection Pooling

For PostgreSQL:
```javascript
const pool = new Pool({
  max: 20,                  // Maximum connections
  idleTimeoutMillis: 30000, // Idle timeout
  connectionTimeoutMillis: 2000, // Connection timeout
});
```

### 3. Caching Strategy

```javascript
// In-memory cache for products
const ProductCache = {
  data: null,
  timestamp: null,
  TTL: 5 * 60 * 1000, // 5 minutes
  
  get() {
    if (this.data && Date.now() - this.timestamp < this.TTL) {
      return this.data;
    }
    return null;
  },
  
  set(data) {
    this.data = data;
    this.timestamp = Date.now();
  }
};
```

## Deployment Configuration

### Local Development
```bash
cd backend
npm install
npm start
# Access at http://localhost:5000
```

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm install --production

COPY backend/ .

EXPOSE 5000
CMD ["node", "server.js"]
```

Build and run:
```bash
docker build -t sccms .
docker run -p 5000:5000 sccms
```

### Environment Variables (Production)

Create `.env` file:
```
NODE_ENV=production
PORT=5000
JWT_SECRET=your-secure-random-string
DATABASE_URL=postgresql://user:pass@host:5432/sccms_db
CORS_ORIGIN=https://yourdomain.com
LOG_LEVEL=info
```

### Nginx Configuration (Reverse Proxy)

```nginx
upstream sccms_backend {
  server localhost:5000;
  keepalive 32;
}

server {
  listen 80;
  server_name api.yourdomain.com;
  
  client_max_body_size 10M;
  
  location / {
    proxy_pass http://sccms_backend;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

## Logging Configuration

Add logging to `backend/server.js`:
```javascript
const fs = require('fs');

const logStream = fs.createWriteStream('logs/app.log', { flags: 'a' });

function log(message, level = 'INFO') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level}] ${message}\n`;
  logStream.write(logMessage);
  console.log(logMessage);
}
```

## Monitoring

### Health Check Endpoint

Add to `backend/server.js`:
```javascript
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});
```

### Metrics Collection

```bash
# Use tools like:
# - Prometheus for metrics
# - Grafana for visualization
# - New Relic for APM
```

## Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

### Database Locked
```bash
# Delete lock file
rm backend/scm.db-journal
```

### Memory Leak
```bash
# Monitor with:
node --inspect server.js
# Open chrome://inspect in Chrome
```

## Regular Maintenance

1. **Weekly**: Backup database
   ```bash
   cp backend/scm.db backend/scm.db.backup
   ```

2. **Monthly**: Update dependencies
   ```bash
   npm outdated
   npm update
   ```

3. **Quarterly**: Review logs and metrics
   ```bash
   tail -100 logs/app.log
   ```

4. **Annually**: Security audit and penetration testing

---

For more information, refer to:
- README.md - Project overview
- API_DOCUMENTATION.md - API reference
- QUICK_START.md - Getting started guide
