# DayPilot – Personal Productivity App

A full-stack productivity application with task management, habits, calendar, reminders, analytics, and smart email inbox.

## Projects

| Project | Description | Deploy |
|---------|-------------|--------|
| `daypilot-frontend/` | React + Vite + TypeScript | Vercel |
| `daypilot-backend/`  | Java 21 + Spring Boot    | Render (Docker) |

## Tech Stack

**Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, React Router, Framer Motion, Recharts  
**Backend:** Java 21, Spring Boot 3.3, Spring Security, Spring Data JPA, Flyway, Spring AI (Ollama)  
**Database:** Supabase PostgreSQL  
**Auth:** Supabase Auth (JWT validated in Spring Security)

## Features

- **Tasks** – carry-forward logic: unfinished tasks appear every day until completed
- **Habits** – streak tracking, daily/weekday/weekend/custom schedules
- **Calendar** – monthly/weekly view with events, exams, deadlines
- **Reminders** – Web Push notifications with snooze/dismiss
- **Analytics** – completion charts, weekly/monthly views
- **Email Accounts** – connect multiple IMAP accounts (Gmail, Outlook, Yahoo, custom), syncs every hour, AI-powered action detection
- **Spring AI** – email classification via Ollama (free, local LLM)
- **PWA** – offline-ready with service worker

## Setup

### 1. Supabase

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL migrations in `daypilot-backend/src/main/resources/db/migration/` in order
3. Enable Google OAuth in Supabase Auth if desired
4. Copy your project URL and keys

### 2. Backend

```bash
cd daypilot-backend
cp .env.example .env
# Fill in .env values

# Run locally
./mvnw spring-boot:run

# Build Docker image
docker build -t daypilot-backend .
```

Required environment variables:
```
DATABASE_URL=jdbc:postgresql://...
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=...
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_JWT_SECRET=...
CORS_ALLOWED_ORIGINS=http://localhost:5173
ENCRYPTION_SECRET_KEY=change-this-32-char-minimum-key
```

### 3. Frontend

```bash
cd daypilot-frontend
cp .env.example .env.local
# Fill in .env.local values

npm install
npm run dev
```

Required environment variables:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=...
VITE_API_URL=http://localhost:8080/api  # dev; set to Render URL for prod
```

## Deployment

### Frontend → Vercel

1. Push `daypilot-frontend/` to GitHub
2. Import to Vercel, set root directory to `daypilot-frontend`
3. Add environment variables
4. Deploy

### Backend → Render

1. Push `daypilot-backend/` to GitHub
2. Create a new Web Service on Render, select Docker
3. Add environment variables from `.env.example`
4. Deploy (Render sets `PORT` automatically)

## Email Accounts Feature

Connect IMAP email accounts (Gmail, Outlook, Yahoo, or custom IMAP). The backend fetches new emails every hour using a scheduler, then classifies them using:

1. **Rule-based classification** (always available, free) – detects newsletters, invoices, meetings, action items using subject/content patterns
2. **Spring AI + Ollama** (optional, free) – run Ollama locally with `llama3.2`, set `AI_ENABLED=true` and `OLLAMA_BASE_URL`

For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833) rather than your regular password.

## Running Tests

```bash
cd daypilot-backend
./mvnw test
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard` | Today's summary |
| GET/POST | `/api/tasks` | Tasks CRUD |
| PATCH | `/api/tasks/{id}/complete` | Complete task (carry-forward) |
| GET/POST | `/api/habits` | Habits CRUD |
| POST | `/api/habits/{id}/complete` | Toggle habit completion |
| GET | `/api/calendar` | Calendar events |
| GET/POST | `/api/reminders` | Reminders |
| GET/POST | `/api/email-accounts` | Email account management |
| GET | `/api/email-accounts/emails/actionable` | Emails needing action |
| GET | `/api/analytics/weekly` | Analytics |
| GET/PUT | `/api/profile` | User profile |
| GET | `/api/health` | Health check |
