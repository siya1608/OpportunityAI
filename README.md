# OPPORTUNITYAI — Your Future. Reimagined by AI.

OpportunityAI is an intelligent student career platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Supabase**, and **Google Gemini AI**.

## Core Features

1. **AI Resume Analyzer** (`/tools/resume`) — Upload a PDF resume for Gemini multimodal evaluation, ATS-style scoring (0–100), extracted technical skills, missing keywords, project critique, and prioritized recommendations.
2. **Smart Internship Matcher** (`/explore`) — Filter clearly labelled sample opportunities across AI/GenAI, Data Science, Data Analytics, Software Engineering, Cloud Computing, and Cybersecurity with dynamic skill-match percentages and explanations.
3. **AI Skill Gap & Career Roadmap** (`/tools/roadmap`) — Compare existing skills against target careers (`GenAI Engineer`, `AI Engineer`, `Data Scientist`, `Data Analyst`, `Machine Learning Engineer`) and generate interactive 30, 60, or 90-day learning plans with task progress tracking.
4. **AI Career Assistant** (`/tools/assistant`) — Conversational Gemini career mentor grounded in the student's profile, latest resume score, and active roadmap, with saved conversation history.

## Environment Setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configure the keys:

- `GEMINI_API_KEY`: Free-tier key from Google AI Studio (`https://aistudio.google.com/`).
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`: From your Supabase project settings.

> **Labelled Demo / Local Mode**: If `GEMINI_API_KEY` or Supabase credentials are omitted, OpportunityAI automatically runs in a clearly labelled Demo Mode with local `.data/demo-db.json` persistence, real PDF text parsing via `unpdf`, and deterministic heuristic fallbacks so every workflow remains testable.

## Supabase Database & Storage Setup

1. Create a Supabase project.
2. Open the **SQL Editor** and execute `supabase/schema.sql`. This provisions `profiles`, `resume_analyses`, `roadmaps`, `career_goals`, `recommended_projects`, `chat_sessions`, `chat_messages`, `saved_internships`, `interview_sessions`, `user_progress`, Row-Level Security policies, and the private `resumes` Storage bucket. The schema is **idempotent** — safe to re-run.

### Auth & Redirect URL Configuration

In your Supabase Dashboard, navigate to **Authentication → URL Configuration** and add the following to **Redirect URLs**:

- `http://localhost:3000/**` (for local development)
- `https://your-production-domain.com/**` (for production)

### Email Template (Password Reset)

In **Authentication → Email Templates → Reset Password**, ensure the confirmation URL uses your site domain. The app automatically handles the `/auth/callback?type=recovery` redirect flow.

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes (Supabase mode) | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes (Supabase mode) | Supabase anon/public key |
| `GEMINI_API_KEY` | Yes (AI features) | Google AI Studio key |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Full URL of the app (default: `http://localhost:3000`) — used for email redirect links |
| `DEMO_SESSION_SECRET` | Optional | Secret for demo session signing (auto-generated if omitted) |

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deployment Preparation (Embarko / Vercel / Node)
Deployment Link:https://opportunityai.netlify.app

```bash
npm run lint
npm run build
npm run start
```

Set `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `DEMO_SESSION_SECRET` in your deployment environment variables.

