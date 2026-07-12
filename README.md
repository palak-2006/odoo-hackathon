# TransitOps

A smart transport operations platform for managing vehicles, drivers, trips, maintenance, fuel expenses, and fleet analytics — built with role-based access control and real-time dashboards.

---

## Features

- **Fleet Management** — Track vehicles, statuses, odometer readings, acquisition costs, and load capacities
- **Driver Management** — Manage driver profiles, license info, safety scores, and trip completion rates
- **Trip Dispatching** — Create, dispatch, and complete trips with cargo weight and distance tracking
- **Live Tracking** — Real-time vehicle tracking view
- **Maintenance Logs** — Record and monitor vehicle maintenance history and costs
- **Fuel Logs** — Track fuel consumption per vehicle
- **Expense Tracking** — Log and categorize operational expenses
- **Reports & Analytics** — Carbon emissions reports, operational cost analysis, and fleet ROI breakdowns
- **Dashboard KPIs** — At-a-glance metrics: active vehicles, trips, driver availability, fleet utilization
- **Role-Based Access Control (RBAC)** — Four roles with granular module-level permissions

---

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend  | Node.js, Express, TypeScript                    |
| Database | MongoDB (Mongoose, Atlas)                       |
| Auth     | JWT (JSON Web Tokens)                           |

---

## Roles & Permissions

| Module      | Fleet Manager | Dispatcher | Safety Officer | Financial Analyst |
|-------------|:-------------:|:----------:|:--------------:|:-----------------:|
| Dashboard   | Full          | Full       | Full           | Full              |
| Fleet       | Full          | View       | View           | View              |
| Drivers     | Full          | View       | Full           | —                 |
| Trips       | Full          | Full       | View           | —                 |
| Maintenance | Full          | View       | View           | View              |
| Expenses    | View          | View       | —              | Full              |
| Reports     | View          | View       | View           | Full              |

---

## Project Structure

```
odoo-hackathon/
├── backend/
│   └── src/
│       ├── controllers/     # Business logic (expenses, fuel, maintenance)
│       ├── middleware/       # JWT auth middleware
│       ├── models/           # Mongoose models (Trip, Driver, Vehicle, FuelLog, etc.)
│       ├── routes/           # Express route definitions
│       ├── utils/            # Carbon calculation helpers
│       └── index.ts          # Express app entry point
└── frontend/
    └── src/
        ├── components/       # Reusable UI components (shadcn/ui + layout)
        ├── context/          # Theme context
        ├── lib/              # RBAC permissions, utilities
        ├── pages/            # Page components (Dashboard, Fleet, Trips, etc.)
        ├── stores/           # Auth store (Zustand)
        └── types/            # Shared TypeScript interfaces
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB Atlas account (or local MongoDB instance)

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
DATABASE_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

Start the development server:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`. Health check: `GET /api/health`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## API Endpoints

| Method | Endpoint                  | Description                    |
|--------|---------------------------|--------------------------------|
| POST   | `/api/auth/login`         | Login and receive JWT          |
| POST   | `/api/auth/register`      | Register a new user            |
| GET    | `/api/vehicles`           | List all vehicles              |
| POST   | `/api/vehicles`           | Add a vehicle                  |
| GET    | `/api/drivers`            | List all drivers               |
| POST   | `/api/drivers`            | Add a driver                   |
| GET    | `/api/trips`              | List all trips                 |
| POST   | `/api/trips`              | Create a trip                  |
| PATCH  | `/api/trips/:id`          | Update trip status             |
| GET    | `/api/maintenance`        | List maintenance logs          |
| POST   | `/api/maintenance`        | Add a maintenance log          |
| GET    | `/api/fuel`               | List fuel logs                 |
| POST   | `/api/fuel`               | Add a fuel log                 |
| GET    | `/api/expenses`           | List expenses                  |
| POST   | `/api/expenses`           | Add an expense                 |
| GET    | `/api/reports/carbon`     | Carbon emissions report        |
| GET    | `/api/reports/costs`      | Operational costs & ROI report |

All protected routes require `Authorization: Bearer <token>` header.

---

## Carbon Tracking

CO₂ emissions are calculated using:

```
CO₂ (kg) = Fuel consumed (liters) × 2.68
```

Reports break down emissions by vehicle and driver across completed trips.

---

## License

MIT
