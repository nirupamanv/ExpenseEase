# ExpenseEase

ExpenseEase is a personal expense tracker built with the MERN stack. It helps people record income and expenses, see where their money goes, and set a monthly spending limit.

> **Project status:** Core application code and local checks are in place. MongoDB Atlas connectivity and the API health endpoint have been verified; full browser-based user workflows have not been verified.

## Problem statement

Daily spending is easy to lose track of. ExpenseEase brings income, expenses, recent activity, monthly trends, category totals, and a monthly budget together in one private dashboard.

## Features

- Register and sign in with a password hash and JWT held in an HttpOnly cookie.
- View a dashboard with income, expenses, balance, current-month spending, recent activity, six-month trends, and current-month expense categories.
- Add, list, search, filter, edit, and delete income and expense transactions.
- Set and update a per-user monthly budget, with actual spending, remaining amount, and an over-budget indicator.
- Use the application on desktop and mobile, with INR currency formatting.

## Technology

**Frontend:** React, Vite, Tailwind CSS, Axios, React Router DOM, Recharts, Lucide React
**Backend:** Node.js, Express
**Database:** MongoDB with Mongoose
**Authentication:** bcryptjs password hashes, JWT, HttpOnly cookies

## Architecture

The Vite single-page application calls the Express REST API with Axios and credentialed cookies. The API validates request data, authenticates the session, and scopes financial queries to the user ID derived from the verified JWT. Mongoose models persist users, transactions, and budgets. Monetary values are stored as integer paise and converted to/from rupees at API boundaries.

```text
ExpenseEase/
  frontend/
    src/
      api/             Axios API client
      components/      Shared notices and transaction form
      features/auth/   Auth context and session loading
      layouts/         Responsive navigation shell
      pages/           Sign in, dashboard, transactions, budget
      utils/           Currency and date formatting
  backend/
    src/
      config/          MongoDB connection
      controllers/     Auth, transaction, dashboard, budget handlers
      middleware/      Authentication, Origin checks, errors
      models/          User, Transaction, Budget schemas
      routes/          REST route declarations
      utils/           Auth helpers
      validators/      Transaction validation and paise conversion
      app.js           Express middleware and route setup
      server.js        Environment, database connection, startup
```

## Data model

- **User:** name, normalized unique email, passwordHash, createdAt.
- **Transaction:** userId, type (`income` or `expense`), amountMinor (integer paise), category, description, date, timestamps. Categories are limited to the defined income and expense lists in the API validator.
- **Budget:** userId, month, year, amountMinor (integer paise), timestamps. A unique index enforces one budget per user/month/year.

## API

All routes are prefixed with `/api`. Private endpoints require the session cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API status and MongoDB connection state |
| `POST` | `/auth/register` | Register and start a session |
| `POST` | `/auth/login` | Sign in |
| `POST` | `/auth/logout` | Clear the session |
| `GET` | `/auth/me` | Return the authenticated user |
| `POST` | `/transactions` | Create a transaction |
| `GET` | `/transactions` | List transactions; optional `search`, `type`, `category`, `from`, `to` query filters |
| `GET` | `/transactions/:id` | Read one owned transaction |
| `PUT` | `/transactions/:id` | Update one owned transaction |
| `DELETE` | `/transactions/:id` | Delete one owned transaction |
| `GET` | `/dashboard/summary` | User-specific totals and recent transactions |
| `GET` | `/dashboard/analytics` | Six-month totals and current-month category breakdown |
| `POST` | `/budgets` | Create a monthly budget |
| `GET` | `/budgets?month=12&year=2026` | Read the budget for a month/year |
| `PUT` | `/budgets/:id` | Update an owned budget |

Transaction and budget amount inputs and outputs are in rupees; the database representation is paise.

## Requirements and local setup

- Node.js with npm
- A MongoDB Atlas cluster (or another MongoDB deployment)

Install dependencies from the repository root:

```bash
npm --prefix backend install
npm --prefix frontend install
```

Copy the environment examples to local `.env` files (do not commit these files):

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Set `MONGODB_URI` to your own MongoDB connection string in `backend/.env`; replace the example `JWT_SECRET` with at least 32 random characters. Never put Atlas credentials in source control. Configure Atlas network access and a database user with only the access this app needs. The API refuses to start without `MONGODB_URI`.

If Node's default DNS resolver cannot resolve Atlas SRV records on Windows, optionally set `MONGODB_DNS_SERVERS` to a comma-separated list of trusted DNS resolver IP addresses in `backend/.env`. The backend applies these only to its Node process before connecting; when unset or blank, Node's default DNS behavior is unchanged.

The backend example configures `FRONTEND_ORIGIN=http://localhost:5173`. The frontend example points to `http://localhost:5000/api`. Keep the values aligned if you change ports or hosts. Development uses `COOKIE_SECURE=false` over local HTTP; production must use HTTPS and secure cookies (`NODE_ENV=production` or `COOKIE_SECURE=true`), with the exact deployed frontend origin configured. State-changing authentication, transaction, and budget requests require that configured `Origin`.

Start each process in its own terminal:

```bash
npm --prefix backend run dev
npm --prefix frontend run dev
```

Open the Vite URL (normally `http://localhost:5173`). Check `http://localhost:5000/api/health` for API and database connection status.

## Testing and verification

Run from the repository root:

```bash
npm --prefix backend test
npm --prefix frontend run build
```

The backend test suite covers validation, paise conversion, authentication helper behavior, dashboard totals, and budget calculations using unit-level checks/mocks. The frontend build checks that Vite can compile the production bundle. Neither check substitutes for a live database or browser-based integration test.

Latest recorded results during development:

- Backend: **10 tests passed, 0 failed**.
- Frontend: production build succeeded. Vite emitted a non-blocking advisory that the main minified JavaScript chunk is approximately 693 kB, above its 500 kB guideline.
- Atlas connection and `GET /api/health` were verified; registration/login/CRUD through a running browser were **not tested**.

## Screenshots

No application screenshots were captured during this development session. Add genuine screenshots here after configuring MongoDB, starting the app, and using it with non-sensitive sample data. Do not include real names, email addresses, or financial records.

## Known limitations

- No live Atlas integration, deployment, or browser end-to-end run was performed.
- The main frontend bundle exceeds Vite's advisory chunk-size threshold; route-level code splitting can reduce the initial download.
- Tests are focused backend unit-level checks; database persistence, cookie behavior across deployed origins, and complete UI flows need a configured environment for integration verification.
- Production hosting, backups, rate limiting, and operational monitoring are outside this implementation.

## Code0 AI development experience

The following records describe actual work in this repository; they do not claim a live Atlas test or browser session.

| Activity | Prompt given to Code0 | What Code0 helped with | What I independently verified | Outcome |
| --- | --- | --- | --- | --- |
| Architecture and setup | The project brief asked to inspect the ExpenseEase repository, use the specified MERN stack, create frontend/backend setup and environment examples. | Inspected the checkout and scaffolded the Vite app, Express server, Mongo connection entry point, health route, and ignore/environment files. | Confirmed the repository location and existing README; ran the frontend build and backend test command. | Frontend skeleton built; backend test script initially contained zero tests. |
| React UI | The brief specified a responsive financial dashboard with auth, transactions, charts, and budgets. | Implemented the auth context, protected routes, layout, pages, charts, and transaction/budget forms. | Ran `npm --prefix frontend run build`; Vite completed successfully and reported its bundle-size advisory. | Production frontend bundle generated; no browser workflow was exercised. |
| Express authentication | The brief required registration/login/logout/me, bcrypt, JWT cookies, private routes, and Origin protection. | Added auth model/controllers/routes, validation, JWT cookie helpers, authentication middleware, and Origin middleware. | Ran backend tests for input validation, normalized email, and cookie flags. | Auth API implementation added; 3 focused tests passed at that point. |
| MongoDB and financial APIs | The brief required user-owned transaction records, paise amounts, dashboard analytics, and one monthly budget per user. | Added Mongoose models and user-scoped CRUD, aggregation, and budget API handlers. | Added and ran backend unit checks for paise conversion, dashboard aggregation, and budget remaining/over-limit calculations; separately verified Atlas connectivity through the health endpoint. | API implementation and 10 passing backend tests; live transaction workflows were not run against MongoDB. |
| Debugging and final checks | The brief requested testing major workflows and fixing errors before completion. | Ran the available backend test and frontend build commands and documented their actual limitations. | Re-ran both approved verification commands; backend reported 10 passing tests and Vite built successfully with a chunk-size advisory. Also checked Atlas health. | Local automated checks and Atlas connection health passed; live transaction workflows and browser checks remain outstanding. |
