# Stubs: Event Ticket Booking System

A full-stack ticket booking app built for the Incubyte TDD kata. Users sign up, browse and search upcoming events, book tickets, and cancel their bookings. Admins create, edit and delete events and add seats.

![Events dashboard](docs/screenshots/03-events.png)

| | |
|---|---|
| **Backend** | Node.js, TypeScript, Express 5, SQLite (`better-sqlite3`), JWT, Zod |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| **Tests** | Jest + Supertest (86 API tests), Vitest + Testing Library (19 UI tests) |
| **Coverage** | ~97% of backend lines ([test report](docs/TEST_REPORT.md)) |

---

## Features

**Users**
- Register and log in; the session survives page reloads
- See all upcoming events, soonest first
- Search by name and filter by venue, category, date range and price range
- Choose how many tickets to book. The Book button is disabled when an event is sold out or has started
- My Bookings page shows totals and lets you cancel bookings that can still be cancelled

**Admins**
- Create, edit and delete events
- Add seats to an event (this also makes sold-out events bookable again)

### Business rules (all enforced by the API and covered by tests)

| Rule | How it's enforced |
|---|---|
| Unique event code | `UNIQUE COLLATE NOCASE` column plus a service check → `409`. `abc-1` and `ABC-1` count as the same code |
| Ticket count is a whole number ≥ 1 and ≤ seats available | Zod validation plus a service check → `400`; seats stay unchanged |
| No booking of past or started events | Compared against an injectable clock → `400` |
| Booking stores user, event, tickets, total price, time and status | `bookings` table; `totalPrice` = price at booking time × tickets, so later price changes don't affect it |
| Only the booker can cancel, only before the event, only once | `403` / `400` / `409`. Cancelling returns the seats in the same transaction |
| No overselling under concurrent requests | Seats are taken with a conditional `UPDATE … WHERE seats_available >= ?` inside a transaction |
| Events with confirmed bookings can't be deleted | `409` until those bookings are cancelled |

---

## Running it locally

You need **Node.js 20+** and npm. No separate database server is needed: SQLite stores everything in a file under `backend/data/`.

### 1. Backend (http://localhost:4000)

```bash
cd backend
npm install
cp .env.example .env        # then change JWT_SECRET to a long random string
npm run seed                # creates the admin account and 6 sample events
npm run dev
```

The admin login comes from `.env`. By default it's **admin@example.com / Admin@123**.

### 2. Frontend (http://localhost:5173)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

During development, Vite forwards `/api` requests to the backend. For a deployed build, set `VITE_API_URL` to the backend's URL.

### 3. Tests

```bash
cd backend && npm test             # npm run test:coverage for the coverage table
cd frontend && npm test
```

### Environment variables (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | API port |
| `DATABASE_PATH` | `./data/events.db` | SQLite file |
| `JWT_SECRET` | *(required)* | Secret used to sign tokens |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `CORS_ORIGIN` | `*` | Allowed frontend origin |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@example.com` / `Admin@123` | Account created by `npm run seed` |

---

## API

All routes except `/api/auth/*` need an `Authorization: Bearer <token>` header. Errors always look like `{ "error": "message" }`.

| Method | Path | Who | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | anyone | `{ name, email, password }` → `201 { user }` |
| POST | `/api/auth/login` | anyone | `{ email, password }` → `{ token, user }` |
| GET | `/api/events` | user | Upcoming events, soonest first |
| GET | `/api/events/search` | user | Query: `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| POST | `/api/events` | admin | `{ code, name, venue, category, dateTime, price, seatsAvailable }` |
| PUT | `/api/events/:id` | admin | Any subset of the fields above |
| DELETE | `/api/events/:id` | admin | `204`, or `409` if it has confirmed bookings |
| POST | `/api/events/:id/book` | user | `{ "tickets": 2 }` → `201 { booking }` |
| POST | `/api/events/:id/add-seats` | admin | `{ "seats": 50 }` |
| GET | `/api/bookings/me` | user | The caller's bookings, with event details |
| POST | `/api/bookings/:id/cancel` | booking owner | Returns the seats to the event |

Categories: `concert`, `conference`, `sports`, `theatre`.

---

## Project structure

```
backend/
  src/
    app.ts              # wires repositories → services → routes (dependency injection)
    server.ts           # entry point: loads config, opens the DB, starts listening
    config.ts
    db/database.ts      # schema + transaction helper
    repositories/       # SQL only, no business rules
    services/           # business rules (auth, events, bookings)
    routes/             # HTTP only: validate input, call a service, send JSON
    middleware/         # JWT auth, admin guard, error handler
    validation/         # Zod schemas
    errors/AppError.ts  # typed errors that map to HTTP status codes
  tests/                # one file per feature, each test gets a fresh in-memory DB
  scripts/seed.ts
frontend/
  src/
    api/                # fetch client + typed endpoint functions
    auth/               # session context
    components/         # EventCard, BookingRow, SearchFilters, admin dialogs, …
    lib/                # booking rules, formatting
    pages/
docs/
  screenshots/
  TEST_REPORT.md
prompts/                # full AI chat history (see "My AI Usage")
```

### Design notes

- **Layers.** Routes handle HTTP only, services hold the business rules, and repositories hold the SQL. Each layer receives what it needs through its constructor, so tests can swap the database and clock.
- **Injectable clock.** `createApp({ now })` lets tests freeze time or move it forward, so rules like "can't book a started event" are tested exactly at the start time.
- **Tests run against the real HTTP stack.** Supertest calls the Express app backed by a fresh in-memory SQLite database per test. The app itself uses a file-based SQLite database.
- **Frontend mirrors the backend rules** (`lib/eventRules.ts`) to disable buttons early. The API remains the source of truth.

---

## Screenshots

| Login | Register |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Register](docs/screenshots/02-register.png) |

| Events dashboard | After booking |
|---|---|
| ![Events](docs/screenshots/03-events.png) | ![Booked](docs/screenshots/04-booked.png) |

| Search and filters | My Bookings |
|---|---|
| ![Search](docs/screenshots/05-search-filters.png) | ![My bookings](docs/screenshots/06-my-bookings.png) |

| Admin view | Admin: new event |
|---|---|
| ![Admin](docs/screenshots/07-admin-events.png) | ![New event](docs/screenshots/08-admin-new-event.png) |

<img src="docs/screenshots/09-mobile.png" alt="Mobile view" width="300" />

---

## Development process (TDD)

The commit history follows **Red → Green → Refactor**:

- `test: …` commits add failing tests (red)
- `feat: …` commits make them pass (green)
- `refactor: …` / `style: …` commits clean up with all tests still passing

You can see the pattern with:

```bash
git log --oneline --reverse
```

---

## My AI Usage

### Tools used
- **Claude (claude.ai, Claude Opus model)**: the only AI tool used on this project.

### How I used it
- **Building the project with Claude.** I gave Claude the assessment PDF. Claude wrote both the code and the tests, one feature at a time in red → green → refactor steps, and ran the test suite before every commit. Every commit Claude contributed to has a `Co-authored-by: Claude` trailer.
- **Backend:** project setup, database schema, repositories, services, routes, validation schemas and all 86 API tests.
- **Frontend:** the React components, pages, Tailwind styling and the 19 UI tests.
- **Docs:** the screenshots (taken with a headless browser script), the test report and this README.
- **Planning:** choosing the stack (Node/TypeScript/SQLite) and the order of features.

The complete, unedited chat history is in [`prompts/`](prompts/).

### Reflection

> Claude was very helpful in designing the event booking application in relation to the given requirements. Areas that were helpful when the tool was used include structure of the project, the backend API, frontend and test cases. The code was reviewed and it included understanding how the authentication system worked, event search, and booking functionalities. The knowledge on TDD was acquired through Git commit history, which is the Red-Green-Refactor process and involves testing before coding. I understood booking functionality well, including availability of seats, booking process, cancellation process and no overbooking. In case the same project was to be repeated in future, I would have implemented the features independently and performed testing at the same time.
