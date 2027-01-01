# Career 360 AI
**AI-Powered Career Guidance, Skill Assessment & Job Readiness Platform (MERN + Google Gemini AI)**

Career 360 AI helps college students, engineering students, graduates, and freshers explore careers, assess their actual technical knowledge through secure backend-evaluated quizzes, identify skill gaps, follow personalized learning roadmaps, analyze PDF resumes, practice AI mock interviews, match with jobs, and track their Career Readiness Score.

---

## Tech Stack
- **Frontend:** React 18 (Vite), JavaScript, Tailwind CSS, React Router v7, Axios, Recharts, Lucide React, jsPDF
- **Backend:** Node.js, Express.js, JWT, bcryptjs, Multer, `pdf-parse`, `express-validator`, `express-rate-limit`, Helmet
- **Database:** MongoDB + Mongoose ODM (21 structured models)
- **AI Integration:** Google Gemini API via official `@google/genai` SDK (backend-only, configurable `GEMINI_MODEL`, rate-limited, daily per-user quota, usage logged)
- **Testing:** Jest, Supertest, `mongodb-memory-server`

---

## Project Structure
```
career-360-ai/
  backend/
    config/         # MongoDB connection
    controllers/    # 18 modular controllers
    middleware/     # JWT auth, role authorization, rate limiters, Multer upload, error handler
    models/         # 21 Mongoose models
    routes/         # Express REST API routes
    seeds/          # Seed script + 10 careers, skills, quizzes, resources, jobs, interview bank
    services/       # centralized geminiService.js, readinessService.js, notificationService.js
    tests/          # Jest + Supertest end-to-end API tests
    utils/          # AppError, asyncHandler, slugify
  frontend/
    src/
      components/   # ProtectedRoute, shared UI components
      context/      # AuthContext
      layouts/      # Responsive SaaS DashboardLayout (Student & Admin)
      pages/        # 23 Student/Public pages + 10 Admin pages
      services/     # Axios client with JWT interceptor
```

---

## Setup & Installation

### 1. Prerequisites
- Node.js 18+ (tested on Node 24)
- MongoDB Atlas connection string (or local MongoDB)
- Google AI Studio Gemini API Key (`https://aistudio.google.com/apikey`)

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/career360ai
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_MODEL=gemini-3.8-flash
GEMINI_DAILY_LIMIT_PER_USER=30
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@career360.ai
ADMIN_PASSWORD=ChangeMeAdmin123!
ADMIN_NAME=Platform Administrator
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Career 360 AI
```

### 4. Seed the Database
Seeds 10 career tracks, distinct career-specific skills, career-skill mappings, verified official learning resources, sample quizzes, sample jobs, interview question bank, and the dev admin account (if `ADMIN_EMAIL` & `ADMIN_PASSWORD` are set):
```bash
npm run seed
```

### 5. Run Locally
Open two terminals:
```bash
# Terminal 1: Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2: Frontend App (http://localhost:5173)
npm run dev:frontend
```

---

## Running Tests & Production Build
```bash
# Backend integration tests (uses in-memory MongoDB; no external DB required)
npm run test:backend

# Frontend production build check
npm run build:frontend
```

---

## Key API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/admin/login`, `GET /api/auth/me`
- `GET /api/careers`, `GET /api/careers/:idOrSlug`, `PUT /api/users/select-career`
- `POST /api/career-recommendations`, `GET /api/career-recommendations/history`
- `GET /api/skill-assessment/gap`, `POST /api/skill-assessment/gap/explain`
- `GET /api/quizzes`, `GET /api/quizzes/:id/take`, `POST /api/quizzes/generate-ai`, `POST /api/quiz-attempts`
- `GET /api/roadmaps/my`, `POST /api/roadmaps/generate`, `PATCH /api/roadmaps/tasks/:taskId`
- `GET /api/resources`, `POST /api/resources/:id/save`, `POST /api/resources/:id/complete`
- `POST /api/resumes/upload`, `POST /api/resume-analysis/analyze`, `POST /api/resume-analysis/:id/match-job`
- `POST /api/interviews/start`, `POST /api/interviews/:id/answer`, `POST /api/interviews/:id/finish`
- `GET /api/jobs`, `POST /api/jobs/:id/save`, `POST /api/job-applications`, `PATCH /api/job-applications/:id`
- `GET /api/dashboard/student`, `GET /api/dashboard/progress-report`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`
- `/api/admin/*` (protected by `protect` + `authorize('admin')`)

---

## Troubleshooting
- **MongoDB connection fails:** Verify `MONGODB_URI` in `backend/.env` and ensure your IP is whitelisted in MongoDB Atlas Network Access.
- **Gemini AI returns 503 / 429:** Ensure `GEMINI_API_KEY` is set in `backend/.env`. Check `GEMINI_MODEL` availability in Google AI Studio. Free-tier rate limits and daily per-user limits (`GEMINI_DAILY_LIMIT_PER_USER`) are enforced to prevent unexpected billing.
- **PDF upload fails:** Ensure the file is a text-based PDF under 5MB (scanned image-only PDFs without selectable text cannot be parsed by `pdf-parse`).
