# Expense Tracker API

REST API backend for a daily expense tracker app, built with Express.js and PostgreSQL.

## Setup

### 1. PostgreSQL

Install PostgreSQL locally (or via Docker):

```bash
# Using Docker
docker run -d --name expense-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=expense_tracker -p 5432:5432 postgres:16
```

Or install PostgreSQL directly and create the database:

```bash
createdb expense_tracker
```

### 2. Environment

Copy `.env.example` to `.env` and adjust values if needed (defaults work with local Docker setup above).

### 3. Initialize Database

```bash
npm run db:init
```

This runs `schema.sql` (creates tables) then `seed.sql` (inserts default categories).

### 4. Run

```bash
# Development with auto-reload
npm run dev

# Production
npm start
```

Server starts on `http://localhost:3000`.

## API Endpoints

| Method | Endpoint                | Description          |
| ------ | ----------------------- | -------------------- |
| GET    | /api/health             | Health check         |
| GET    | /api/expenses           | List expenses (paginated) |
| GET    | /api/expenses/summary   | Monthly summary      |
| GET    | /api/expenses/:id       | Get single expense   |
| POST   | /api/expenses           | Create expense       |
| PUT    | /api/expenses/:id       | Update expense       |
| DELETE | /api/expenses/:id       | Delete expense       |
| GET    | /api/categories         | List categories      |
