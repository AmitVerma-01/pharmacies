# UPFSDA Pharmacy Platform — Setup & API Documentation

## 1. Architecture Overview
- **Frontend (`frontend/`)**: Next.js 16 (App Router, TypeScript, Tailwind CSS v4, bilingual English/Hindi).
- **Backend (`backend/`)**: NestJS 11 + Prisma ORM (SQLite for zero-config local dev; PostgreSQL + Redis ready via `docker-compose.yml`).

## 2. Local Development Setup

### Backend
```bash
cd backend
pnpm install
pnpm prisma generate
pnpm prisma db push
./node_modules/.bin/tsx prisma/seed.ts
pnpm dev
```
Backend runs on `http://localhost:4000/api`.

### Frontend
```bash
cd frontend
pnpm install
pnpm dev
```
Frontend runs on `http://localhost:3000` (proxies `/api/*` to `http://127.0.0.1:4000/api/*`).

## 3. REST API Endpoints

### Auth
- `POST /api/auth/login` — Email/password login, sets `httpOnly` JWT access & refresh cookies.
- `POST /api/auth/refresh` — Rotates refresh token and issues new access token.
- `POST /api/auth/logout` — Clears auth cookies.
- `GET /api/auth/me` — Returns authenticated session user.

### Public (No Login Required)
- `GET /api/public/pharmacy?pharmacy=<slug|host>` — Resolves active pharmacy, active licences, consented pharmacists, QR metadata.
- `GET /api/public/stock?pharmacy=<slug>&q=&category=&status=&sort=&page=&pageSize=&format=json|csv` — Queries latest `PUBLISHED` snapshot only.
- `GET /api/public/price-list?pharmacy=<slug>&q=&format=json|csv` — Hospital PTR/PTC/MRP price list + price change history.
- `GET /api/public/qr?pharmacy=<slug>&format=svg|png&download=1` — Generates scannable QR code.

### Pharmacy Admin (JWT + Tenant Isolation)
- `GET /api/admin/overview`
- `PUT /api/admin/profile`
- `POST /api/admin/licences`, `DELETE /api/admin/licences?id=`
- `POST /api/admin/pharmacists`, `DELETE /api/admin/pharmacists?id=`
- `POST /api/admin/inventory`, `DELETE /api/admin/inventory?id=`
- `POST /api/admin/inventory/publish` (`PUBLISH | CONFIRM_UNCHANGED | ROLLBACK`)
- `GET /api/admin/inventory/import?template=csv|xlsx`, `POST /api/admin/inventory/import`
- `PUT /api/admin/settings`
- `POST /api/admin/tickets`

### Kodees Labs Super Admin (`SUPER_ADMIN` role)
- `GET /api/super-admin/overview?export=csv`
- `POST /api/super-admin/tenants`, `PATCH /api/super-admin/tenants`
- `PUT /api/super-admin/rules`
- `POST /api/super-admin/announcements`, `PATCH /api/super-admin/tickets`
