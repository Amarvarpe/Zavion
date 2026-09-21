# Zavion — Website + Secure Admin CRM

This package keeps the existing public Zavion website and adds a MongoDB/Express backend plus a private admin portal.

## What was added

### Public website
- Existing public pages/design retained.
- Contact/enquiry form now saves submissions to MongoDB.

### Private admin portal
Open `/admin/login`.

The portal is protected in **two places**:
1. React route protection hides the dashboard from unauthenticated users.
2. Every sensitive API route is protected by server-side JWT authentication and the `admin` role.

Admin features:
- Dashboard overview for reception staff.
- All enquiries with status workflow: New → Contacted → Follow-up → Converted/Closed.
- Current/upcoming bookings and client/business records.
- Payment amount entry and status: Pending, Partial, Paid, Overdue, Refunded.
- Client list.
- Workspace/space availability.
- Separate admin credentials; there is **no public admin registration endpoint**.
- **Analytics on the dashboard** — monthly revenue trend, bookings by space type, and an enquiry funnel, rendered as live interactive charts (only loaded for logged-in admins, not public visitors).
- **Excel reports** — a "Full Report" button (top-right, every admin page) downloads a 10-sheet workbook (Dashboard summary, Bookings, Clients, Spaces, Enquiries, Payments, Monthly/Space/Client Analytics, Lists & Settings). Each list page (Enquiries, Bookings, Clients, Payments, Spaces) also has its own "Export to Excel" button for that section alone.

## Setup

### 1. MongoDB
Install MongoDB locally or create a MongoDB Atlas database.

Default local database:
`mongodb://127.0.0.1:27017/zavion`

### 2. Backend
```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set:
- `MONGODB_URI`
- a long random `JWT_SECRET`
- `FRONTEND_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Create/update the first admin:
```bash
npm run seed:admin
```

Start the API:
```bash
npm run dev
```

The API runs on `http://localhost:5000`.

### 3. Frontend
```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` if required.

Start:
```bash
npm run dev
```

Then open the Vite URL shown in the terminal, normally `http://localhost:5173`.

Admin login:
`http://localhost:5173/admin/login`

## Adding 2–3 admins

There is intentionally no "Sign up" button for security.

For each authorized staff member, change `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then run:
```bash
npm run seed:admin
```

For production, these accounts should be managed through a restricted internal admin-management process rather than exposed publicly.

## Important production steps

Before deployment:
- Use MongoDB Atlas or a secured MongoDB server.
- Generate a strong random JWT secret.
- Use HTTPS.
- Set the exact production frontend origin in `FRONTEND_URL`.
- Do not commit `.env`.
- Use strong, unique passwords for every admin.
- Consider moving JWT storage from localStorage to an HttpOnly, Secure, SameSite cookie for a hardened production setup.
- Add rate limiting and audit logging before handling sensitive production data at scale.
