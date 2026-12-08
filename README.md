# SwiftParcel — Courier Booking & Tracking System

Full-stack courier booking, hub management, and parcel tracking application built for **ITUE301 Practical Exam (Set A)**.

---

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios, plain CSS
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, `jsonwebtoken`, `bcrypt`, `node-cache`, `dotenv`, `cors`, Node.js `events`

---

## MongoDB Setup Steps

1. Install **MongoDB Community Server** (or use a local `mongod` instance) and ensure MongoDB is running on `127.0.0.1:27017`.
2. Copy the environment templates:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
3. In `backend/.env`, set:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_secret_key_here
   PORT=5000
   ```
4. Seed the database with 3 hubs (1 non-operational), 1 demo customer, 1 demo agent, and sample parcels:
   ```bash
   cd backend
   npm run seed
   ```

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm run seed
npm start
```
The API listens at `http://localhost:5000/api/v1`.

### Frontend
Ensure `frontend/.env` contains `VITE_API_URL=http://localhost:5000/api/v1`, then run:
```bash
cd frontend
npm install
npm run dev
```
Open the local Vite URL printed in the terminal (default `http://localhost:5173`).

---

## Demo Credentials (Seeded)

| Role     | Email                       | Password       |
|----------|-----------------------------|----------------|
| Customer | `customer@swiftparcel.in`   | `Password@123` |
| Agent    | `agent@swiftparcel.in`      | `Password@123` |

---

## Richardson Maturity Model (RMM) Level

This API reaches **Level 2** on the Richardson Maturity Model.  
Every entity is modeled as a distinct resource URI (`/api/v1/auth/...`, `/api/v1/hubs`, `/api/v1/parcels`) and manipulated using semantic HTTP verbs (`GET`, `POST`, `PATCH`) with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while stopping short of Level 3 because responses do not embed hypermedia (HATEOAS) action links.

---

## Bundle Size Comparison (Task 2 — Lazy Loading)

Run `npm run build` in `/frontend` once without `React.lazy` on `AgentPanel` and once with `React.lazy` + `Suspense` enabled, then record the output below:

| Build Configuration | Main JS Bundle Size | AgentPanel Chunk Size | Notes |
|---------------------|---------------------|-----------------------|-------|
| Without `React.lazy` | `250.19 kB` (`82.93 kB` gzip) | Included in main bundle | Static import of `AgentPanel` |
| With `React.lazy`    | `247.77 kB` (`82.76 kB` gzip) | `3.95 kB` (`1.50 kB` gzip, `AgentPanel-D1BHzzGu.js`) | Separate async chunk verified |

---

## Cache Timing Table (Task 5b — `GET /api/v1/hubs`)

### Measured Response Times (`GET /api/v1/hubs`)

*(Measured against `http://localhost:5000/api/v1/hubs` using `node utils/measureCache.js`; update with your Postman UI timings if needed.)*

| Request Type | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
|--------------|------------|------------|------------|--------------|
| `X-Cache: MISS` | `24.37` | `22.97` | `11.97` | `19.77` |
| `X-Cache: HIT`  | `3.43`  | `10.42` | `5.19`  | `6.35`  |

**Interpretation:** Cache HIT requests are faster than cache MISS requests because `node-cache` serves the hub list directly from in-memory RAM instead of executing a MongoDB query and network round-trip.

### Automated Measurement Script & `curl` Commands

Run the included Node measurement script (with the backend running):
```bash
cd backend
node utils/measureCache.js
```

Or check headers manually with `curl`:
```bash
curl -i http://localhost:5000/api/v1/hubs
```

---

## Horizontal Scaling Analysis (Task 5d)

With 3 backend instances behind a load balancer, `node-cache` is per-process, so each instance keeps its own copy and can serve stale hub data after a `PATCH /api/v1/hubs/:id` invalidation hits a different instance. Likewise, the in-process `EventEmitter` loses pending notification jobs if an instance crashes or restarts and binds background work to that single process. To scale reliably, replace `node-cache` with a shared distributed cache like **Redis** and replace `EventEmitter` with a durable message broker/queue such as **RabbitMQ**, **BullMQ**, or **Kafka**. Because authentication already uses stateless **JWTs**, moving cache and event state out of process keeps every API instance completely stateless behind the load balancer.

---

## Error-Mapping Example

Duplicate email registration (`MongoServerError` code `11000`) is mapped cleanly to HTTP `409` without exposing raw Mongoose errors or stack traces:

```json
{
  "success": false,
  "message": "Duplicate value for email: record already exists"
}
```

Invalid parcel payloads (`ValidationError` or `validateParcel`) return HTTP `400`:

```json
{
  "success": false,
  "message": "Weight must be a valid number; Destination city is required",
  "errors": [
    "Weight must be a valid number",
    "Destination city is required"
  ]
}
```
