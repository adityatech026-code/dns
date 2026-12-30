# DNS Command Centre

**Prepare with Discipline. Perform with Confidence. Sail with Purpose.**

An AI-powered, 120-day preparation ecosystem built for **IMU CET** and **DNS Sponsorship** (Synergy Marine, Anglo-Eastern, Great Eastern, Fleet Management) examinations, interviews, medical awareness, and document readiness.

---

## Core Modules (15 Sections)

1. **Command Dashboard** — 120-day countdown, readiness vs syllabus completion, streak, subject accuracy, **Your Mission Today** adaptive planner, weakest topics, pending revisions & maritime updates.
2. **120-Day Roadmap** — 16-week structured programme across 4 phases with editable custom tasks, completion tracking, and adaptive weakness alerts.
3. **Study Arena** — Concepts, formulas, solved examples, mastery selectors & topic-wise MCQ practice for Mathematics, Physics, Chemistry, English, GK/Reasoning & Maritime Awareness.
4. **Full-Length CBT Mock Test Engine** — 30-min sectional, 60-min practice, and 180-min full CBT simulations with live timer, question palette, mark-for-review, negative marking & instant diagnostics.
5. **Previous Year Questions & Question Bank** — 130+ seeded exam-pattern MCQs with strict authenticity labeling (never labeling AI questions as verified PYQs), filters, bookmarks & explanations.
6. **AI Question Generator** — Google Gemini-powered fresh question generation + **Challenge My Weakness** targeted drills, persistently saved.
7. **Flashcards** — 50 Maritime Geography + 50 Shipping Terminology spaced-repetition flip cards.
8. **Maritime Knowledge Academy** — Ship types, Deck/Engine hierarchy, maritime geography, IMO/SOLAS/MARPOL/STCW/COLREG/MLC/ISM/ISPS/DG Shipping/IMU & sponsor company dossiers.
9. **AI Interview Academy** — Interactive panel simulator with voice input (Web Speech API), text-to-speech, honest 10-point scoring, 80-question bank & session history.
10. **DG Shipping Medical Eligibility** — BMI calculator, vision tracker, educational Ishihara-inspired practice plates (with explicit non-medical disclaimer) & downloadable pre-check guide.
11. **Daily Maritime Updates** — Official reference monitoring (`imu.edu.in`, `dgshipping.gov.in`, `synergyship.com`, `imo.org`) with action labels & browser notifications.
12. **Performance Analytics** — Recharts bar/line visualizations, separate Exam Readiness Score vs Roadmap Completion & Top 3 recommended focus areas.
13. **Revision Centre & Mistake Notebook** — Spaced repetition (Day 1 → 3 → 7 → 14 → 30) + automatic retakeable wrong-question notebook.
14. **My Documents** — Status tracker (Available / Pending / N/A) + CSV export.
15. **Settings & Cloud Sync** — Candidate profile, daily study hours, dark/light theme, Supabase sync & reset controls.

Plus an always-available **AI Personal Mentor** slide-over drawer.

---

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS v4
- **Icons & Charts:** Lucide React, Recharts
- **AI Engine:** Google Gemini API (`@google/genai`, server-side only)
- **Database & Auth:** Supabase PostgreSQL with Row Level Security (`supabase/schema.sql`)
- **Validation:** Zod & React Hook Form
- **Deployment:** Vercel + Vercel Cron (`vercel.json`)

---

## Local Setup

Works immediately in **Guest Mode** with all seeded data — even before adding API keys.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### 1. Google Gemini API Setup
Add `GEMINI_API_KEY` (server-side only, no `NEXT_PUBLIC_` prefix) to `.env.local`. This unlocks live AI tutoring, fresh question generation, adaptive daily mission planning, and deep mock interview scoring.

### 2. Supabase Cloud Persistence Setup
1. Create a project at [supabase.com](https://supabase.com).
2. Run the SQL in [`supabase/schema.sql`](./supabase/schema.sql) inside the Supabase SQL Editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.

### 3. Scheduled Updates (Vercel Cron)
`vercel.json` schedules `/api/cron/fetch-updates` every 12 hours (`0 */12 * * *`). Set `CRON_SECRET` in Vercel Environment Variables to protect the endpoint.

---

## Verification Commands

```bash
npx tsc --noEmit
npm run build
```
