# Zipaworld Daily Shipment Dashboard

Company-use MVP for monitoring shipment operations from an internal portal.

## Current Build

This first version is a React + Vite frontend MVP. It includes:

- KPI cards for total shipments, delivered today, in transit, delayed, and customs hold.
- Shipment filters for search, status, mode, and alerts.
- Status and trend charts.
- Delay monitor table.
- Full shipment list.
- Daily report preview and text export.
- Settings screen for future internal portal API configuration.

## Run Locally

Install dependencies once:

```bash
npm install
```

Start the React dev server:

```bash
npm run dev
```

Then open:

```text
http://127.0.0.1:5173
```

## React Structure

```text
src/
  App.jsx
  main.jsx
  styles.css
  data/
    shipments.js
```

## Project Flow

1. React dashboard with mock shipment data.
2. Node.js API for dashboard metrics and shipment records.
3. Database schema for shipments, customers, users, and report logs.
4. PDF/Excel export.
5. Scheduled daily email summary.
6. Authentication and role-based access.

## Future API Shape

```http
GET /api/shipments?date=2026-06-16&status=Delayed
GET /api/dashboard/summary?date=2026-06-16
GET /api/reports/daily?date=2026-06-16
POST /api/reports/email
```

## Suggested Tech Stack

- Frontend: React, Tailwind CSS, Recharts
- Backend: Node.js, Express
- Database: PostgreSQL or MySQL
- Reports: ExcelJS, PDFKit
- Email: Nodemailer
