# TaskFlow API 🚀

A **scalable REST API** with JWT authentication, role-based access control, and task management. Built with Node.js, Express, and MongoDB.

---

## Features

- ✅ **JWT Authentication** — Access + refresh token flow
- ✅ **Role-Based Access Control** — `user` and `admin` roles
- ✅ **Task CRUD** — Full create, read, update, delete with filters & pagination
- ✅ **API Versioning** — All routes under `/api/v1/`
- ✅ **Swagger Docs** — Auto-generated at `/api/docs`
- ✅ **Input Validation** — express-validator on all inputs
- ✅ **Security** — Helmet, CORS, rate limiting, bcrypt hashing
- ✅ **Structured Logging** — Winston logger with file output
- ✅ **Docker Ready** — Full docker-compose setup
- ✅ **Frontend UI** — Vanilla JS SPA to test all APIs

---

## Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Runtime    | Node.js 20                         |
| Framework  | Express 4                          |
| Database   | MongoDB + Mongoose                 |
| Auth       | JWT (jsonwebtoken) + bcryptjs      |
| Docs       | Swagger UI (swagger-jsdoc)         |
| Logging    | Winston + Morgan                   |
| Security   | Helmet, express-rate-limit, CORS   |
| Deployment | Docker + docker-compose            |

---

## Quick Start

### Option A: Docker (Recommended)

```bash
# Clone and start everything
git clone <your-repo-url>
cd taskflow
docker-compose up -d
```

- **API**: http://localhost:5000
- **Frontend**: http://localhost:3000
- **Swagger**: http://localhost:5000/api/docs

### Option B: Manual Setup

**Prerequisites:** Node.js 18+, MongoDB running locally

```bash
# 1. Setup backend
cd backend
cp .env.example .env        # Edit with your values
npm install
npm run dev                 # Starts on port 5000

# 2. Open frontend
# Open frontend/index.html in your browser
# Or serve it: npx serve frontend -p 3000
```

---

## Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_key_min_32_chars
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

---

## API Reference

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints

| Method | Endpoint        | Description              | Auth Required |
|--------|----------------|--------------------------|---------------|
| POST   | /auth/register  | Register new user        | No            |
| POST   | /auth/login     | Login, get JWT tokens    | No            |
| POST   | /auth/refresh   | Refresh access token     | No            |
| POST   | /auth/logout    | Logout (invalidate token)| Yes           |
| GET    | /auth/me        | Get current user profile | Yes           |

### Task Endpoints

| Method | Endpoint       | Description                    | Auth Required |
|--------|---------------|--------------------------------|---------------|
| GET    | /tasks         | List tasks (paginated, filtered)| Yes          |
| POST   | /tasks         | Create new task                | Yes           |
| GET    | /tasks/:id     | Get single task                | Yes           |
| PUT    | /tasks/:id     | Update task                    | Yes           |
| DELETE | /tasks/:id     | Delete task                    | Yes           |
| GET    | /tasks/stats   | Task statistics                | Admin only    |

**Query Parameters for GET /tasks:**
- `status` — `todo` | `in-progress` | `completed`
- `priority` — `low` | `medium` | `high`
- `page` — page number (default: 1)
- `limit` — items per page (default: 10)
- `search` — search in title & description
- `sort` — sort field (default: `-createdAt`)

### Admin Endpoints

| Method | Endpoint                    | Description            |
|--------|-----------------------------|------------------------|
| GET    | /admin/stats                | Dashboard statistics   |
| GET    | /admin/users                | List all users         |
| PATCH  | /admin/users/:id/role       | Update user role       |
| PATCH  | /admin/users/:id/status     | Toggle user active     |

---

## Database Schema

### User
```
{
  name:         String (required, 2–50 chars)
  email:        String (required, unique)
  password:     String (hashed with bcrypt, salt=12)
  role:         Enum ['user', 'admin'] (default: 'user')
  isActive:     Boolean (default: true)
  refreshToken: String (hashed, not returned in responses)
  lastLogin:    Date
  createdAt:    Date
  updatedAt:    Date
}
```

### Task
```
{
  title:       String (required, 3–100 chars)
  description: String (max 500 chars)
  status:      Enum ['todo', 'in-progress', 'completed']
  priority:    Enum ['low', 'medium', 'high']
  dueDate:     Date
  tags:        [String]
  owner:       ObjectId → User (required)
  createdAt:   Date
  updatedAt:   Date
}
```

---

## Security

- **Passwords**: bcrypt with salt rounds = 12
- **JWT**: Short-lived access tokens (15m) + long-lived refresh tokens (7d)
- **Rate Limiting**: 200 req/15min globally; 20 req/15min on auth routes
- **Helmet**: Sets secure HTTP headers
- **CORS**: Restricted to `CLIENT_URL` origin
- **Input Sanitization**: express-validator on all inputs
- **Payload Limit**: 10kb max body size
- **Role Check**: Middleware enforced on every protected route

---

## Scalability Notes

### Horizontal Scaling
The stateless JWT design allows multiple API server instances behind a load balancer (nginx/AWS ALB). No session state is stored server-side.

### Database
- MongoDB supports sharding for horizontal data scaling
- Indexes added on `owner + status` and `owner + createdAt` for efficient task queries
- Connection pooling handled by Mongoose

### Caching (Optional — Redis)
Add Redis caching for:
- Frequently read tasks/user profiles
- Rate limiting counters across instances
- Refresh token blacklist on logout

### Microservices Path
Current modular structure (`auth`, `tasks`, `admin`) maps cleanly to separate microservices. Each module can be extracted with minimal refactoring:
- Auth Service
- Task Service  
- Admin/Analytics Service

### Docker & Orchestration
Containerized with Docker; can be deployed to:
- **AWS ECS / Fargate**
- **Google Cloud Run**
- **Kubernetes** (HPA for auto-scaling)

---

## API Documentation

Swagger UI available at: **http://localhost:5000/api/docs**

Raw OpenAPI JSON: **http://localhost:5000/api/docs.json**

Import `TaskFlow_API.postman_collection.json` into Postman for pre-built requests with auto token capture.

---

## Project Structure

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express app entry point
│   │   ├── config/
│   │   │   ├── database.js     # MongoDB connection
│   │   │   └── swagger.js      # Swagger/OpenAPI config
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── taskController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT protect + RBAC authorize
│   │   │   ├── validate.js     # Input validation rules
│   │   │   └── errorHandler.js # Global error handler
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Task.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── taskRoutes.js
│   │   │   └── adminRoutes.js
│   │   └── utils/
│   │       ├── apiResponse.js  # Standardized responses
│   │       └── logger.js       # Winston logger
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
├── frontend/
│   └── index.html              # SPA frontend
├── docker-compose.yml
├── TaskFlow_API.postman_collection.json
└── README.md
```
