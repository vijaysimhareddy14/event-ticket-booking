# Test Report

Generated on 11 Dec 2026 by running the test suites locally.

| Suite | Tool | Test files | Tests | Result |
|---|---|---|---|---|
| Backend API | Jest + Supertest | 13 | 86 | ✅ all passing |
| Frontend | Vitest + Testing Library | 4 | 19 | ✅ all passing |

Run them yourself:

```bash
cd backend && npm test                 # or: npm run test:coverage
cd frontend && npm test
```

## Backend coverage

```
-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-----------------------|---------|----------|---------|---------|-------------------
All files              |   96.67 |    84.88 |    96.9 |   97.13 |                   
 src                   |   94.87 |    84.61 |      50 |   94.87 |                   
  app.ts               |   94.28 |    66.66 |   33.33 |   94.28 | 34,49             
  config.ts            |     100 |       90 |     100 |     100 | 10                
 src/db                |   93.75 |        0 |     100 |   93.75 |                   
  database.ts          |   93.75 |        0 |     100 |   93.75 | 58                
 src/errors            |     100 |    33.33 |     100 |     100 |                   
  AppError.ts          |     100 |    33.33 |     100 |     100 | 22-28             
 src/middleware        |   83.33 |     87.5 |     100 |   83.33 |                   
  auth.ts              |     100 |      100 |     100 |     100 |                   
  errorHandler.ts      |   58.33 |       50 |     100 |   58.33 | 14-19             
 src/repositories      |    97.5 |     91.3 |   96.42 |     100 |                   
  bookingRepository.ts |     100 |      100 |     100 |     100 |                   
  eventRepository.ts   |   96.36 |    86.66 |   92.85 |     100 | 66,150            
  userRepository.ts    |     100 |      100 |     100 |     100 |                   
 src/routes            |     100 |      100 |     100 |     100 |                   
  authRoutes.ts        |     100 |      100 |     100 |     100 |                   
  bookingRoutes.ts     |     100 |      100 |     100 |     100 |                   
  eventRoutes.ts       |     100 |      100 |     100 |     100 |                   
 src/services          |   97.72 |     82.6 |     100 |   97.64 |                   
  authService.ts       |     100 |    85.71 |     100 |     100 | 20                
  bookingService.ts    |   94.59 |       70 |     100 |   94.44 | 29,58             
  eventService.ts      |     100 |      100 |     100 |     100 |                   
 src/types             |     100 |      100 |     100 |     100 |                   
  event.ts             |     100 |      100 |     100 |     100 |                   
  user.ts              |     100 |      100 |     100 |     100 |                   
 src/validation        |     100 |    93.33 |     100 |     100 |                   
  authSchemas.ts       |     100 |      100 |     100 |     100 |                   
  bookingSchemas.ts    |     100 |      100 |     100 |     100 |                   
  eventSchemas.ts      |     100 |    91.66 |     100 |     100 | 42                
  validate.ts          |     100 |      100 |     100 |     100 |                   
-----------------------|---------|----------|---------|---------|-------------------
```

## Backend tests

```
PASS tests/bookings.book.test.ts
  POST /api/events/:id/book
    ✓ books tickets, stores the booking and reduces the seats
    ✓ allows booking every remaining seat
    ✓ keeps the price paid even if the ticket price changes later
    ✓ rejects zero tickets with 400 and leaves the seats unchanged
    ✓ rejects negative tickets with 400 and leaves the seats unchanged
    ✓ rejects fractional tickets with 400 and leaves the seats unchanged
    ✓ rejects tickets as a string with 400 and leaves the seats unchanged
    ✓ rejects missing tickets with 400 and leaves the seats unchanged
    ✓ rejects more tickets than seats available and leaves the seats unchanged
    ✓ rejects booking a sold-out event
    ✓ rejects booking an event that has already started
    ✓ returns 404 for an unknown event
    ✓ requires a logged-in user
PASS tests/events.search.test.ts
  GET /api/events/search
    ✓ matches part of the name, ignoring case
    ✓ matches part of the venue
    ✓ filters by category
    ✓ filters by an inclusive date range
    ✓ filters by an inclusive price range
    ✓ combines filters
    ✓ never returns events that have already started
    ✓ rejects invalid filters {"category": "party"} with 400
    ✓ rejects invalid filters {"minPrice": "cheap"} with 400
    ✓ rejects invalid filters {"from": "yesterday"} with 400
    ✓ rejects invalid filters {"maxPrice": "100", "minPrice": "500"} with 400
PASS tests/bookings.cancel.test.ts
  POST /api/bookings/:id/cancel
    ✓ cancels the booking and returns its tickets to the event
    ✓ shows the cancellation in My Bookings
    ✓ refuses to cancel the same booking twice and does not return seats again
    ✓ does not let another user cancel someone else's booking
    ✓ does not let an admin cancel a user's booking
    ✓ refuses to cancel once the event has started
    ✓ returns 404 for an unknown booking
  deleting an event that has bookings
    ✓ is refused while confirmed bookings exist
    ✓ is allowed once every booking is cancelled
PASS tests/auth.test.ts
  POST /api/auth/register
    ✓ creates a user and returns 201 without exposing the password
  POST /api/auth/register - validation
    ✓ rejects a second registration with the same email (case-insensitive)
    ✓ rejects invalid input {"email": "a@b.com", "password": "secret123"} with 400
    ✓ rejects invalid input {"email": "not-an-email", "name": "Jay", "password": "secret123"} with 400
    ✓ rejects invalid input {"email": "a@b.com", "name": "Jay", "password": "123"} with 400
  POST /api/auth/login
    ✓ returns a JWT and the user for valid credentials
    ✓ rejects a wrong password with 401
    ✓ rejects an unknown email with the same 401 message
PASS tests/events.add-seats.test.ts
  POST /api/events/:id/add-seats
    ✓ lets an admin add seats to an event
    ✓ makes a sold-out event bookable again
    ✓ rejects {"seats": 0} with 400
    ✓ rejects {"seats": -5} with 400
    ✓ rejects {"seats": 2.5} with 400
    ✓ rejects {"seats": "10"} with 400
    ✓ rejects {} with 400
    ✓ returns 404 for an unknown event
    ✓ forbids regular users
PASS tests/bookings.me.test.ts
  GET /api/bookings/me
    ✓ returns only the logged-in user's bookings, with event details
    ✓ returns an empty list for a user with no bookings
    ✓ requires a logged-in user
PASS tests/events.update-delete.test.ts
  PUT /api/events/:id
    ✓ lets an admin update some of the details
    ✓ lets an event keep its own code
    ✓ rejects changing the code to another event's code
    ✓ validates the fields being changed
    ✓ rejects an empty update
    ✓ returns 404 for an unknown event
    ✓ forbids regular users
  DELETE /api/events/:id
    ✓ lets an admin delete an event
    ✓ returns 404 for an unknown event
    ✓ returns 400 for an id that is not a number
    ✓ forbids regular users
PASS tests/events.list.test.ts
  GET /api/events
    ✓ lists only upcoming events, soonest first
    ✓ returns an empty list when there are no events
PASS tests/events.create.test.ts
  POST /api/events
    ✓ lets an admin create an event and returns it with an id
    ✓ forbids regular users from creating events
    ✓ rejects missing name with 400
    ✓ rejects unknown category with 400
    ✓ rejects negative price with 400
    ✓ rejects fractional seats with 400
    ✓ rejects negative seats with 400
    ✓ rejects invalid date with 400
  unique event code
    ✓ rejects a second event with the same code
    ✓ treats codes case-insensitively
PASS tests/authMiddleware.test.ts
  protected routes
    ✓ reject requests without a token
    ✓ reject a token signed with a different secret
    ✓ reject a malformed Authorization header
    ✓ allow requests with a valid token
PASS tests/health.test.ts
  app
    ✓ responds with JSON 404 for unknown routes
PASS tests/eventRepository.test.ts
  EventRepository.takeSeats
    ✓ takes seats when enough are left
    ✓ refuses and changes nothing when too few are left (no overselling)
PASS tests/config.test.ts
  loadConfig
    ✓ reads settings from the environment
    ✓ falls back to sensible defaults
    ✓ refuses to start without a JWT secret
```

## Frontend tests

```
 ✓ src/components/EventCard.test.tsx > EventCard > shows the key event details
 ✓ src/components/EventCard.test.tsx > EventCard > lets the user choose a number of tickets and book them
 ✓ src/components/EventCard.test.tsx > EventCard > does not let the ticket count go above the seats available
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event has already started
 ✓ src/components/EventCard.test.tsx > EventCard > shows admin actions only to admins
 ✓ src/components/BookingRow.test.tsx > BookingRow > shows the event, ticket count, total and status
 ✓ src/components/BookingRow.test.tsx > BookingRow > lets the user cancel a confirmed booking for an upcoming event
 ✓ src/components/BookingRow.test.tsx > BookingRow > has no Cancel button for a cancelled booking
 ✓ src/components/BookingRow.test.tsx > BookingRow > has no Cancel button once the event has started
 ✓ src/api/client.test.ts > apiRequest > sends JSON with the bearer token and returns the parsed body
 ✓ src/api/client.test.ts > apiRequest > throws an ApiError carrying the server's message and status
 ✓ src/api/client.test.ts > apiRequest > returns undefined for 204 No Content
 ✓ src/lib/eventRules.test.ts > bookingAvailability > is bookable when it is upcoming and has seats
 ✓ src/lib/eventRules.test.ts > bookingAvailability > is not bookable when sold out
 ✓ src/lib/eventRules.test.ts > bookingAvailability > is not bookable once the event has started
 ✓ src/lib/eventRules.test.ts > canCancel > allows cancelling a confirmed booking for an upcoming event
 ✓ src/lib/eventRules.test.ts > canCancel > does not allow cancelling twice
 ✓ src/lib/eventRules.test.ts > canCancel > does not allow cancelling after the event starts
```
