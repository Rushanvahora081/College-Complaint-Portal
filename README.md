# College Complaint Management System (CCMS)

Full-stack app: **React (Vite)** frontend, **Node.js + Express** API, **SQLite** via **Prisma** (no separate database server required).

## Features

- **Roles:** Student, Admin, Helper — separate login and registration flows
- **Student:** OTP email verification (dev OTP shown in API response), dashboard stats, file complaints with uploads, history, PDF report, post-resolution feedback, notifications, profile, optional dark mode
- **Admin:** User counts, manage complaints (assign helpers, change status), manage users, search/filter, analytics (category + daily trend)
- **Helper:** Assigned complaints, status updates (in progress → resolved), notes
- **Security:** JWT auth, bcrypt passwords, role-based routes

## Quick start

```bash
# From project root
npm install
cd server && npm install && npx prisma generate && npx prisma db push && node prisma/seed.js
cd ../client && npm install
```

Or use `npm run install:all` from the root (after root `npm install` for `concurrently`).

### Environment

Copy `server/.env.example` to `server/.env` (a default `.env` is included for local dev).

- `JWT_SECRET` — change for production
- `ADMIN_REGISTER_SECRET` — value used on admin registration (default: `admin-setup-secret-2024`)
- `DATABASE_URL` — default `file:./dev.db` (SQLite file under `server/prisma/`)

### Run

**Terminal 1 — API (port 5000)**

```bash
cd server
npm run dev
```

**Terminal 2 — Client (port 5173)**

```bash
cd client
npm run dev
```

Or from root: `npm run dev` (runs both with `concurrently`).

Open **http://localhost:5173**.

### Demo accounts (after seed)

| Role   | Email               | Password   |
|--------|---------------------|------------|
| Admin  | admin@college.edu   | admin123   |
| Helper | helper@college.edu  | helper123  |
| Student| student@college.edu | student123 |

## API overview

- `POST /api/auth/otp/request` · `POST /api/auth/otp/verify`
- `POST /api/auth/register/student|helper|admin` · `POST /api/auth/login/student|admin|helper`
- `GET /api/auth/me`
- `POST /api/complaints` (multipart) · `GET /api/complaints/mine` · `GET /api/complaints/:id` · `GET /api/complaints/:id/report.pdf` · `POST /api/complaints/:id/feedback`
- `GET /api/student/dashboard` · `PATCH /api/student/profile`
- `GET/PATCH/POST /api/notifications` …
- `GET/PATCH /api/admin/...` (dashboard, complaints, users, analytics)
- `GET/PATCH/POST /api/helper/...`

## Production notes

- Serve the built client (`client/dist`) behind nginx or similar, or set `CLIENT_URL` and enable CORS as needed.
- Use a strong `JWT_SECRET` and HTTPS.
- For production OTP, plug in SMTP (e.g. Nodemailer) in `otp/request` instead of returning `devOtp`.
