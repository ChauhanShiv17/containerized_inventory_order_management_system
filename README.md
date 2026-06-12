# Ethara Inventory & Order Management

A complete inventory and order management system built with React, FastAPI, PostgreSQL, Docker, and Docker Compose.

## Project structure

- `/backend` — FastAPI backend with SQLAlchemy models, routers, and database configuration.
- `/frontend` — Vite-based React frontend with custom UI, responsive layout, and centralized API calls.
- `docker-compose.yml` — multi-service setup for backend, frontend, and PostgreSQL.

## Features

- Product CRUD with unique SKU validation and stock controls.
- Customer CRUD with unique email validation.
- Order creation with stock deduction, total calculation, and order detail view.
- Order deletion restores stock for inventory consistency.
- Dashboard with metrics and low-stock alerts.
- Responsive dark UI with custom typography and polished interactions.

## Startup

1. Copy the environment examples to real `.env` files if needed:
   - `cp backend/.env.example backend/.env`
   - `cp frontend/.env.example frontend/.env`

2. Run Docker Compose:
   ```bash
   docker compose up --build
   ```

3. Visit the frontend at:
   - `http://localhost:4173`

4. The backend API is available at:
   - `http://localhost:8000`

## Backend

- Build context: `/backend`
- FastAPI server at `/backend/main.py`
- Database models in `/backend/models.py`
- API schemas in `/backend/schemas.py`
- Routers in `/backend/routers`

### Backend environment variables

- `DATABASE_HOST`
- `DATABASE_PORT`
- `DATABASE_NAME`
- `DATABASE_USER`
- `DATABASE_PASSWORD`
- `FRONTEND_URL`

## Frontend

- Build context: `/frontend`
- App entry: `/frontend/src/main.jsx`
- Pages in `/frontend/src/pages`
- API abstraction in `/frontend/src/api`
- Styles in `/frontend/src/styles/globals.css`

### Frontend environment variables

- `VITE_API_BASE_URL`

## Notes

- The backend uses environment variables to configure database connectivity, keeping credentials out of source code.
- PostgreSQL persistence is managed through a named Docker volume `db_data`.
- The UI is optimized for desktop and mobile screens with a collapsible sidebar and responsive form layouts.
