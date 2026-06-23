# PIMS — Pharmacy Inventory Management System

A full-stack web application for managing pharmacy operations including inventory, billing, staff, purchase orders, distributor coordination, and AI-powered analytics.

---

## Project Description

PIMS is a MERN stack application built for pharmacies to digitize and streamline their day-to-day operations. It supports three user roles — **Pharmacy Admin**, **Staff**, and **Distributor** — each with their own dashboard and access level. The system includes a separate Python/Flask AI microservice that uses machine learning (XGBoost) to provide demand forecasting, business growth analysis, and financial insights based on real pharmacy data.

---

## Features Overview

### Pharmacy Admin
- Dashboard overview with revenue, profit, and sales stats
- Full inventory management (add, edit, delete medicines)
- Staff management — add staff, assign roles, set salaries
- Purchase order creation and tracking
- Link and manage distributors
- View stock history and daily snapshots
- Access to three AI analytics pages:
  - **Business Growth** — revenue trends, top-selling medicines, sales by category, AI recommendations
  - **Demand Forecast** — predicted medicine demand by area, seasonal trends, smart reorder suggestions
  - **Financial Analysis** — revenue vs expenses, profit margins, monthly summary table, AI insights
- In-app notifications

### Staff
- View and search medicine inventory
- Create bills for customers
- Log stock entries
- View low stock and expiry alerts
- Receive notifications

### Distributor
- View incoming purchase orders from linked pharmacies
- Track deliveries and update delivery status
- View and manage invoices
- Receive pharmacy link requests

### AI Microservice (Flask)
- **DemandModel** — XGBoost model trained on area-wise medicine demand data; predicts next-month demand per medicine for a given area
- **BusinessModel** — XGBoost model trained on revenue/customer/sales data; predicts revenue and generates business insights
- Demo mode available when live data is insufficient (`GET /ai/demo`)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router, Chart.js, Lucide React, Sonner (toasts) |
| Backend | Node.js, Express 5, Mongoose, JWT, bcryptjs |
| Database | MongoDB Atlas |
| AI Server | Python, Flask, XGBoost, Pandas, Scikit-learn, Joblib |

---

## Setup Instructions

### Prerequisites

Make sure you have the following installed:
- Node.js (v18 or above)
- npm
- Python 3.9 or above
- pip
- A MongoDB Atlas account (or local MongoDB)

---

### 1. Clone the Repository

git clone <your-repo-url>
cd PIMS-ver3

---

### 2. Backend Setup (Node.js / Express)

cd backend
npm install

Create a `.env` file in the `backend/` folder:

PORT=8002
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key

Start the backend server:

# Development (with auto-reload)
npm run dev

# Production
npm start

The backend runs on `http://localhost:8002`

---

### 3. Frontend Setup (React)

cd frontend
npm install
npm start

The frontend runs on `http://localhost:3000`

---

### 4. AI Server Setup (Flask)
cd AI
pip install -r requirements.txt


**Train the models** (only needed once):
python train_models.py

This reads `datasets/demand.csv` and `datasets/business.csv` and saves trained models to `saved_models/`.

Start the Flask server:
python app.py

The AI server runs on `http://localhost:5002`

---

### 5. Running All Three Services

You need three terminals running simultaneously:

| Terminal | Command | Port |
|---|---|---|
| Backend | `cd backend && npm run dev` | 8002 |
| Frontend | `cd frontend && npm start` | 3000 |
| AI Server | `cd AI && python app.py` | 5002 |

Once all three are running, open `http://localhost:3000` in your browser.

---

## Folder Structure

PIMS-ver1/
├── backend/
│   ├── config/         # MongoDB connection
│   ├── controllers/    # Route handlers
│   ├── middleware/     # JWT auth middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express route definitions
│   └── server.js       # Entry point
├── frontend/
│   └── src/
│       ├── pages/      # Role-based dashboards (admin, staff, distributor)
│       └── services/   # Axios API service functions
└── AI/
    ├── datasets/       # Training CSV data
    ├── models/         # DemandModel and BusinessModel classes
    ├── saved_models/   # Trained .pkl model files
    ├── app.py          # Flask entry point
    └── train_models.py # Model training script


---

## API Overview

| Base Route | Description |
|---|---|
| `/api/auth` | Login, register, logout |
| `/api/inventory` | Medicine CRUD |
| `/api/bills` | Customer billing |
| `/api/staff` | Staff management |
| `/api/orders` | Purchase orders |
| `/api/distributors` | Distributor linking |
| `/api/invoices` | Invoice management |
| `/api/dashboard` | Stats and snapshots |
| `/api/notifications` | In-app alerts |
| `/api/stock-history` | Stock change logs |
| `/api/ai` | Proxy to Flask AI server |

---

## Notes

- The `/api/ai` route in the backend acts as a proxy — it forwards requests to the Flask server at `localhost:5002`. Both must be running for AI features to work.
- If real pharmacy data is unavailable, the frontend falls back to `GET /api/ai/demo` which returns pre-computed demo results.
- **Super Admin dashboard is not functional yet** — the Super Admin role and its dashboard (pharmacy management, user oversight, pending approvals, activity logs) are currently under development and will be completed in a future release.
