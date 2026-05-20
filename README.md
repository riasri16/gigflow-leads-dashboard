# ⚡ GigFlow — Smart Leads Dashboard

A full-stack Lead Management Dashboard built with the MERN stack + TypeScript.

## Features

- **JWT Authentication** — Register/Login with bcrypt password hashing
- **Role-Based Access Control** — Admin & Sales User roles
- **Full Lead CRUD** — Create, Read, Update, Delete leads
- **Advanced Filtering** — Filter by status, source; search by name/email (debounced)
- **Sorting** — Latest or Oldest first
- **Pagination** — Backend pagination, 10 records per page
- **CSV Export** — Admin-only lead export
- **Dark Mode** — Toggle light/dark theme
- **Docker Support** — Full docker-compose setup

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, TypeScript, TailwindCSS, Vite |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Containerization | Docker + Docker Compose |

## Project Structure

```
gigflow/
├── client/               # React + TypeScript frontend
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Route-level pages
│   │   ├── hooks/        # useLeads, useDebounce
│   │   ├── services/     # Axios API instance
│   │   ├── context/      # AuthContext
│   │   └── types/        # TypeScript interfaces
│   └── Dockerfile
├── server/               # Node + Express backend
│   ├── src/
│   │   ├── controllers/  # authController, leadController
│   │   ├── models/       # User.ts, Lead.ts (Mongoose)
│   │   ├── routes/       # auth.ts, leads.ts
│   │   ├── middleware/   # auth.ts, errorHandler.ts
│   │   └── types/        # Shared TypeScript types
│   └── Dockerfile
└── docker-compose.yml
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Docker (optional)

### Local Development

**1. Clone the repo**
```bash
git clone https://github.com/YOUR_USERNAME/gigflow-leads-dashboard.git
cd gigflow-leads-dashboard
```

**2. Setup server**
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run dev
```

**3. Setup client**
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:3000`

### Docker Setup

```bash
# Copy and fill env file
cp server/.env.example server/.env

# Run everything
docker-compose up --build
```

App: `http://localhost:3000` | API: `http://localhost:5000`

## API Documentation

### Auth Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/auth/me` | Get current user | 🔒 Token |

### Lead Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/leads` | Get all leads (filtered, paginated) | 🔒 Token |
| GET | `/api/leads/:id` | Get single lead | 🔒 Token |
| POST | `/api/leads` | Create lead | 🔒 Token |
| PUT | `/api/leads/:id` | Update lead | 🔒 Token |
| DELETE | `/api/leads/:id` | Delete lead | 🔒 Token |
| GET | `/api/leads/export` | Export CSV | 🔒 Admin only |

### Query Parameters (GET /api/leads)

| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Records per page (default: 10) |
| `status` | string | New / Contacted / Qualified / Lost |
| `source` | string | Website / Instagram / Referral |
| `search` | string | Search by name or email |
| `sort` | string | `latest` or `oldest` |

### Example Response

```json
{
  "success": true,
  "data": [...],
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## Environment Variables

### Server (`server/.env`)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/gigflow
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

### Client (`client/.env`)
```
VITE_API_URL=http://localhost:5000/api
```

## Deployment

- **Frontend**: Deploy `client/` to [Vercel](https://vercel.com)
- **Backend**: Deploy `server/` to [Render](https://render.com)
- **Database**: [MongoDB Atlas](https://cloud.mongodb.com) (free tier)

## Author

**Riya Srivastava**  
B.Tech IT — MMMUT, Gorakhpur  
[GitHub](https://github.com/YOUR_USERNAME) | [LinkedIn](https://linkedin.com/in/YOUR_PROFILE)
