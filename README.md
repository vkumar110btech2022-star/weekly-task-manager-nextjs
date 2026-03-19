# Weekly Task Manager

Production-grade full-stack weekly planner built with Next.js App Router, MongoDB, Mongoose, and JWT authentication.

## Features

- JWT authentication (signup/login/logout)
- Weekly planner grid (Mon-Sun, 24-hour slots)
- Add, edit, delete, and complete tasks
- Overlap prevention per day/hour slot
- Smart status system (`pending`, `completed`, `missed`)
- Drag-and-drop task scheduling
- Browser reminder notifications (10 minutes before task)
- Weekly report API and UI (stats + bar chart)
- Automatic end-of-week report generation (server-side)
- Sunday 23:59 cron-based report generation (Vercel)
- Productivity score in weekly report
- JSON and CSV report download
- Manual report generation button
- Reuse previous weekly plan
- Dark mode toggle
- Route protection using middleware
- User-scoped data access in all APIs

## Tech Stack

- Frontend: Next.js (App Router), React hooks
- Backend: Next.js Route Handlers
- Database: MongoDB + Mongoose
- Auth: JWT + bcrypt password hashing
- Styling: Modern responsive CSS

## Project Structure

```
app/
	api/
		login/route.js
		report/route.js
		signup/route.js
		tasks/route.js
		tasks/[id]/route.js
		tasks/[id]/status/route.js
	dashboard/page.js
	login/page.js
	report/page.js
	signup/page.js
	layout.js
	page.js
components/
	Navbar.js
	ReportCard.js
	TaskCard.js
	TaskModal.js
	WeeklyGrid.js
lib/
	auth.js
	db.js
	utils.js
models/
	Task.js
	User.js
styles/
	globals.css
middleware.js
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example` and set your values:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/weekly_task_manager
JWT_SECRET=replace_with_a_long_random_secret
CRON_SECRET=replace_with_a_long_random_secret_for_cron
```

3. Deploy with Vercel cron enabled (configured in [vercel.json](vercel.json)):

- Path: `/api/cron/weekly-report`
- Schedule: `59 23 * * 0` (Sunday 23:59, UTC)

4. Run development server:

```bash
npm run dev
```

5. Open:

http://localhost:3000

## Production Verification

```bash
npm run lint
npm run build
```

Both commands pass in this workspace.
