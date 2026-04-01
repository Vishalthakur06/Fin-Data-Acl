# Finance Data ACL — Backend API

A production-ready REST API for finance dashboard with role-based access control.

**Stack:** Node.js + Express + MongoDB + JWT Authentication

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# 3. Start MongoDB
# Make sure MongoDB is running on localhost:27017

# 4. Run server
npm run dev        # development with nodemon
npm start          # production
```

Server runs on `http://localhost:3000`

---

## Architecture

```
src/
├── config/          # Environment configuration
├── models/          # Mongoose schemas (User, Record)
├── services/        # Business logic layer
├── controllers/     # Request/response handlers
├── routes/          # API route definitions
├── middleware/      # Auth, validation, error handling
├── validations/     # Joi schemas
└── utils/           # Helper functions
```

**Design Pattern:** Service Layer Architecture with separation of concerns

---

## Authentication

All protected routes require JWT token in header:
```
Authorization: Bearer <token>
```

Get token via `/auth/login` endpoint.

---

## Roles & Permissions

| Role | Permissions |
|---|---|
| **viewer** | Read records only |
| **analyst** | Read records + Create/Edit own records + Dashboard access |
| **admin** | Full access — Manage users + All records + Dashboard |

---

## API Endpoints

### 🔐 Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "status": "active"
  }
}
```

**Note:** First registered user automatically becomes `admin`.

---

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "viewer"
    }
  }
}
```

---

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "status": "active"
  }
}
```

---

### 👥 Users (Admin Only)

#### List All Users
```http
GET /users
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "viewer",
      "status": "active",
      "createdAt": "2024-06-01T10:00:00.000Z"
    }
  ]
}
```

---

#### Get Single User
```http
GET /users/:id
Authorization: Bearer <admin_token>
```

---

#### Create User
```http
POST /users
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "analyst",
  "status": "active"
}
```

---

#### Update User
```http
PATCH /users/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "role": "analyst",
  "status": "inactive"
}
```

**Note:** Admin cannot deactivate or delete their own account.

---

#### Delete User
```http
DELETE /users/:id
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

### 📋 Financial Records

#### List Records (with filters & pagination)
```http
GET /records?type=income&category=salary&from=2024-01-01&to=2024-12-31&page=1&limit=20
Authorization: Bearer <token>
```

**Query Parameters:**
- `type` — `income` or `expense`
- `category` — case-insensitive search
- `from` — start date (ISO format)
- `to` — end date (ISO format)
- `page` — page number (default: 1)
- `limit` — items per page (default: 20, max: 100)

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 45,
    "page": 1,
    "limit": 20,
    "pages": 3,
    "hasNext": true,
    "hasPrev": false,
    "records": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "amount": 50000,
        "type": "income",
        "category": "Salary",
        "date": "2024-06-01T00:00:00.000Z",
        "notes": "June salary",
        "createdBy": {
          "_id": "507f191e810c19729de860ea",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "createdAt": "2024-06-01T10:00:00.000Z"
      }
    ]
  }
}
```

---

#### Get Single Record
```http
GET /records/:id
Authorization: Bearer <token>
```

---

#### Create Record (Analyst + Admin)
```http
POST /records
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 50000,
  "type": "income",
  "category": "Salary",
  "date": "2024-06-01",
  "notes": "June salary credit"
}
```

**Validation Rules:**
- `amount` — positive number, max 999,999,999
- `type` — must be `income` or `expense`
- `category` — required, max 100 chars
- `date` — ISO date, cannot be future
- `notes` — optional, max 500 chars

---

#### Update Record (Analyst: own only, Admin: any)
```http
PATCH /records/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 55000,
  "notes": "Updated amount"
}
```

**Note:** Analysts can only edit records they created.

---

#### Delete Record (Admin Only — Soft Delete)
```http
DELETE /records/:id
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Record soft-deleted successfully"
}
```

**Note:** Record is hidden but remains in database with `deletedAt` timestamp.

---

### 📊 Dashboard (Analyst + Admin)

#### Summary
```http
GET /dashboard/summary
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "income": {
      "total": 150000,
      "count": 3,
      "avg": 50000,
      "max": 60000,
      "min": 40000
    },
    "expense": {
      "total": 80000,
      "count": 5,
      "avg": 16000,
      "max": 25000,
      "min": 5000
    },
    "netBalance": 70000,
    "totalRecords": 8
  }
}
```

---

#### By Category
```http
GET /dashboard/by-category
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "type": "income",
      "category": "Salary",
      "total": 150000,
      "count": 3,
      "avg": 50000
    },
    {
      "type": "expense",
      "category": "Rent",
      "total": 45000,
      "count": 3,
      "avg": 15000
    }
  ]
}
```

---

#### Trends
```http
GET /dashboard/trends?period=monthly
Authorization: Bearer <token>
```

**Query Parameters:**
- `period` — `monthly` (default) or `weekly`

**Response (monthly):**
```json
{
  "success": true,
  "data": [
    {
      "_id": { "year": 2024, "month": 6, "type": "income" },
      "total": 50000,
      "count": 1
    },
    {
      "_id": { "year": 2024, "month": 6, "type": "expense" },
      "total": 20000,
      "count": 4
    }
  ]
}
```

---

#### Recent Activity
```http
GET /dashboard/recent?limit=10
Authorization: Bearer <token>
```

**Query Parameters:**
- `limit` — number of records (default: 10, max: 50)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "amount": 50000,
      "type": "income",
      "category": "Salary",
      "date": "2024-06-01T00:00:00.000Z",
      "createdBy": {
        "_id": "507f191e810c19729de860ea",
        "name": "John Doe",
        "email": "john@example.com"
      }
    }
  ]
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate email) |
| 500 | Internal Server Error |

### Example Error Responses

**Validation Error:**
```json
{
  "success": false,
  "error": "\"amount\" must be a positive number, \"type\" must be one of [income, expense]"
}
```

**Authentication Error:**
```json
{
  "success": false,
  "error": "Missing or invalid authorization header"
}
```

**Authorization Error:**
```json
{
  "success": false,
  "error": "Access denied. Required roles: admin"
}
```

---

## Testing

### Postman Collection

Import `FinDash.postman_collection.json` into Postman for:
- Pre-configured requests for all endpoints
- Automated tests
- Auto token management
- Example payloads

### Manual Testing Flow

1. **Register first user** → becomes admin automatically
2. **Login** → copy token
3. **Create records** → test income/expense entries
4. **View dashboard** → check analytics
5. **Create more users** → test different roles
6. **Test access control** → verify role restrictions

---

## Database Schema

### User Model
```javascript
{
  name:      String (required, 2-50 chars),
  email:     String (required, unique, lowercase),
  password:  String (required, bcrypt hashed),
  role:      String (enum: viewer|analyst|admin, default: viewer),
  status:    String (enum: active|inactive, default: active),
  createdAt: Date,
  updatedAt: Date
}
```

### Record Model
```javascript
{
  amount:    Number (required, positive),
  type:      String (enum: income|expense, required),
  category:  String (required, max 100 chars),
  date:      Date (default: now),
  notes:     String (max 500 chars),
  createdBy: ObjectId (ref: User, required),
  deletedAt: Date (null = active),
  deletedBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `{ deletedAt: 1, type: 1, date: -1 }`
- `{ deletedAt: 1, category: 1 }`
- `{ createdBy: 1, deletedAt: 1 }`

---

## Design Decisions & Assumptions

### 1. First User = Admin
The first registered user automatically gets `admin` role to bootstrap the system. Subsequent users default to `viewer`.

### 2. Soft Delete
Records are never permanently deleted. `deletedAt` field marks them as deleted while preserving data for audit trails.

### 3. Analyst Ownership
Analysts can only edit records they created. Admins can edit any record. This prevents accidental data corruption.

### 4. Viewer Restrictions
Viewers cannot access dashboard analytics — only raw record viewing. Analytics are for decision-makers (analyst/admin).

### 5. Self-Protection
Admins cannot delete or deactivate their own account to prevent lockout scenarios.

### 6. JWT Expiry
Tokens expire after 7 days. No refresh token implementation for simplicity.

### 7. Pagination Defaults
Default 20 records per page, max 100 to prevent performance issues.

---

## Security Features

- ✅ Password hashing with bcrypt (cost factor 10)
- ✅ JWT token authentication
- ✅ Role-based access control (RBAC)
- ✅ Input validation with Joi
- ✅ MongoDB injection prevention (Mongoose sanitization)
- ✅ Error messages don't leak sensitive info
- ✅ `.env` file excluded from version control

---

## Performance Optimizations

- MongoDB indexes on frequently queried fields
- Pagination to limit response size
- Aggregation pipelines for dashboard analytics
- Lean queries where population not needed

---

## Future Enhancements

- [ ] Refresh token mechanism
- [ ] Rate limiting per user/IP
- [ ] Audit logs for all actions
- [ ] Export records to CSV/PDF
- [ ] Email notifications
- [ ] Two-factor authentication
- [ ] API versioning
- [ ] GraphQL support

---

## Support

For issues or questions, refer to:
- Postman collection for API examples
- Source code comments
- MongoDB logs for database issues

---

## License

ISC
