# SCCMS API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### 1. Register User
**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

**Error Response:**
```json
{
  "error": "Email already exists"
}
```

---

### 2. Login User
**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-id-uuid",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "user"
  }
}
```

---

## Product Endpoints

### 1. Get All Products
**Endpoint:** `GET /products`

**Response:**
```json
[
  {
    "id": "prod-001",
    "name": "Web Application",
    "version": "2.1.0",
    "description": "Main web application",
    "owner_id": "user-001",
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-15T10:30:00Z"
  }
]
```

---

### 2. Create Product
**Endpoint:** `POST /products`

**Request Body:**
```json
{
  "name": "Mobile App",
  "version": "1.0.0",
  "description": "iOS/Android application"
}
```

**Response:**
```json
{
  "id": "prod-002",
  "name": "Mobile App",
  "version": "1.0.0",
  "description": "iOS/Android application",
  "owner_id": "user-001"
}
```

---

## Change Request Endpoints

### 1. Get All Changes
**Endpoint:** `GET /changes`

**Query Parameters:**
- `status` - Filter by status
- `priority` - Filter by priority
- `type` - Filter by type

**Response:**
```json
[
  {
    "id": "change-001",
    "product_id": "prod-001",
    "title": "Fix login bug",
    "description": "Users unable to login with special characters",
    "type": "bug-fix",
    "priority": "high",
    "status": "approved",
    "requester_id": "user-001",
    "requester_name": "John Doe",
    "created_at": "2025-01-15T08:00:00Z",
    "updated_at": "2025-01-15T09:30:00Z"
  }
]
```

---

### 2. Get Single Change
**Endpoint:** `GET /changes/:id`

**Response:**
```json
{
  "id": "change-001",
  "product_id": "prod-001",
  "title": "Fix login bug",
  "description": "Users unable to login with special characters",
  "type": "bug-fix",
  "priority": "high",
  "status": "approved",
  "requester_id": "user-001",
  "requester_name": "John Doe",
  "product_name": "Web Application",
  "created_at": "2025-01-15T08:00:00Z",
  "updated_at": "2025-01-15T09:30:00Z"
}
```

---

### 3. Create Change Request
**Endpoint:** `POST /changes`

**Request Body:**
```json
{
  "productId": "prod-001",
  "title": "Add dark mode",
  "description": "Implement dark theme support",
  "type": "feature",
  "priority": "medium"
}
```

**Valid Types:**
- `bug-fix`
- `feature`
- `enhancement`
- `security`
- `maintenance`

**Valid Priorities:**
- `low`
- `medium`
- `high`
- `critical`

**Response:**
```json
{
  "id": "change-002",
  "productId": "prod-001",
  "title": "Add dark mode",
  "description": "Implement dark theme support",
  "type": "feature",
  "priority": "medium",
  "status": "draft"
}
```

---

### 4. Update Change Status
**Endpoint:** `PATCH /changes/:id/status`

**Request Body:**
```json
{
  "status": "approved",
  "comment": "Approved for implementation"
}
```

**Valid Statuses:**
- `draft` - Initial state
- `review` - Under technical review
- `approved` - Approved by manager
- `implementation` - Being implemented
- `testing` - In testing phase
- `release` - Ready for release
- `completed` - Released successfully
- `rejected` - Change rejected

**Response:**
```json
{
  "success": true,
  "status": "approved"
}
```

---

## Configuration Endpoints

### 1. Get Configuration Items
**Endpoint:** `GET /configs/:productId`

**Response:**
```json
[
  {
    "id": "config-001",
    "product_id": "prod-001",
    "key": "database_host",
    "value": "db.example.com",
    "type": "string",
    "description": "Primary database server",
    "version": "1.0",
    "status": "active",
    "created_at": "2025-01-10T14:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  }
]
```

---

### 2. Create Configuration Item
**Endpoint:** `POST /configs`

**Request Body:**
```json
{
  "productId": "prod-001",
  "key": "api_timeout",
  "value": "30000",
  "type": "number",
  "description": "API request timeout in milliseconds"
}
```

**Valid Types:**
- `string`
- `number`
- `boolean`
- `json`

**Response:**
```json
{
  "id": "config-002",
  "productId": "prod-001",
  "key": "api_timeout",
  "value": "30000",
  "type": "number",
  "status": "active"
}
```

---

### 3. Update Configuration Value
**Endpoint:** `PUT /configs/:id`

**Request Body:**
```json
{
  "value": "60000"
}
```

**Response:**
```json
{
  "success": true,
  "id": "config-002",
  "oldValue": "30000",
  "newValue": "60000"
}
```

---

## Metrics & Analytics Endpoints

### 1. Get Product Metrics
**Endpoint:** `GET /metrics/:productId`

**Response:**
```json
{
  "totalChanges": 45,
  "successfulChanges": 42,
  "failedChanges": 3,
  "changeEfficiency": 93.33,
  "failureRate": 6.67
}
```

---

### 2. Get Dashboard Statistics
**Endpoint:** `GET /dashboard/stats`

**Response:**
```json
{
  "totalChanges": 127,
  "pendingReview": 5,
  "approved": 12,
  "inProgress": 3,
  "completed": 105
}
```

---

## Error Handling

All error responses follow this format:

```json
{
  "error": "Error description"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Server Error |

---

## Rate Limiting

Currently, rate limiting is disabled for testing. In production:
- 100 requests per minute per IP
- 1000 requests per hour per user

---

## Data Models

### User Model
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "password": "hashed-password",
  "name": "Full Name",
  "role": "user|manager|admin",
  "created_at": "ISO-8601-timestamp"
}
```

### Change Request Model
```json
{
  "id": "uuid",
  "product_id": "uuid",
  "title": "string",
  "description": "string",
  "type": "bug-fix|feature|enhancement|security|maintenance",
  "priority": "low|medium|high|critical",
  "status": "draft|review|approved|implementation|testing|release|completed|rejected",
  "requester_id": "uuid",
  "reviewer_id": "uuid",
  "created_at": "ISO-8601-timestamp",
  "updated_at": "ISO-8601-timestamp",
  "reviewed_at": "ISO-8601-timestamp"
}
```

### Configuration Item Model
```json
{
  "id": "uuid",
  "product_id": "uuid",
  "key": "string",
  "value": "string",
  "type": "string|number|boolean|json",
  "description": "string",
  "version": "string",
  "status": "active|deprecated",
  "created_at": "ISO-8601-timestamp",
  "updated_at": "ISO-8601-timestamp"
}
```

---

## Examples

### Complete Change Request Creation Flow

```bash
# 1. Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dev@example.com",
    "password": "SecurePass123!",
    "name": "Developer Name"
  }'

# 2. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dev@example.com",
    "password": "SecurePass123!"
  }'

# 3. Create Product
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "E-Commerce Platform",
    "version": "3.0.0",
    "description": "Main e-commerce platform"
  }'

# 4. Create Change Request
curl -X POST http://localhost:5000/api/changes \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "prod-001",
    "title": "Implement payment gateway",
    "description": "Add Stripe integration",
    "type": "feature",
    "priority": "high"
  }'

# 5. Update Status
curl -X PATCH http://localhost:5000/api/changes/change-001/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "approved",
    "comment": "Ready for development"
  }'
```

---

## Response Time

- Simple GET requests: < 50ms
- POST requests: 50-200ms
- Database operations: < 100ms

---

## Best Practices

1. **Always use HTTPS in production**
2. **Store tokens securely in httpOnly cookies**
3. **Implement rate limiting**
4. **Validate all input data**
5. **Use pagination for large datasets**
6. **Cache frequently accessed data**
7. **Log all API calls**
8. **Monitor error rates**

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-01-15 | Initial release |

---

## Contact & Support

For API issues or documentation updates, contact the development team.
