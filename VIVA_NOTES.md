# SwiftParcel — Viva Notes (ITUE301 Set A)

Simple walkthrough of every task and how the code works end to end.

---

## Task 1 — React Architecture & UI Flow

- **`AuthContext` (`frontend/src/context/AuthContext.jsx`)**: Holds `customer`, `token`, and `role`. On `login(userData, authToken)`, it saves both to `localStorage` and React state so page refreshes keep the user logged in. `logout()` clears both.
- **`ProtectedRoute` (`frontend/src/components/ProtectedRoute.jsx`)**: Checks if `token` exists in `AuthContext`. If missing, redirects immediately to `/` using `<Navigate to="/" replace />`.
- **`NavBar` (`frontend/src/components/NavBar.jsx`)**: Sticky top bar using React Router `<Link>` components (no full-page reload) showing role-appropriate links (`Book Parcel` + `My Parcels` for customers, `Agent Panel` for agents).
- **`ParcelCard` (`frontend/src/components/ParcelCard.jsx`)**: Purely presentational component (no API calls). Uses a `STATUS_COLOR_MAP` object for status badge colors (`booked`=blue, `in-transit`=purple, `out-for-delivery`=orange, `delivered`=green, `cancelled`=grey), renders an `EXPRESS` tag only when `serviceType === 'express'`, and shows the `Cancel` button only when `status === 'booked'` (calling `onCancel(trackingId)`).
- **`BookParcelPage` (`frontend/src/pages/BookParcelPage.jsx`)**: Loads operational hubs from `GET /api/v1/hubs` and filters `hub.isOperational === true`. The live estimated charge is **derived directly during render** (`const estimate = ...`) from `weightKg` and `serviceType`, never stored in a separate `useState`.

---

## Task 2 — API Consumption & Lazy Loading

- **`MyParcelsPage` (`frontend/src/pages/MyParcelsPage.jsx`)**:
  - Uses `useEffect` to fetch `GET /api/v1/parcels/my` with `Authorization: Bearer <token>`.
  - Tracks `parcels`, `loading`, and `error` states, setting `loading = false` inside `finally`.
  - If the server returns `401`, it calls `logout()` and navigates to `/`.
  - Filters `parcels` client-side at render time via `.filter()` without triggering another network call.
  - On cancel, maps `trackingId` back to `_id`, calls `PATCH /api/v1/parcels/:id/cancel`, and updates just that item in state.
- **`AgentPanel` (`frontend/src/pages/AgentPanel.jsx`)**:
  - Loaded lazily in `App.jsx` via `React.lazy(() => import('./pages/AgentPanel'))` wrapped in `<Suspense fallback={...}>` showing `"Loading agent tools..."`.
  - Checks `role !== 'agent'` and redirects non-agents to `/my-parcels`.
  - Lets agents toggle hub operational state (`PATCH /api/v1/hubs/:id`) and advance parcel status (`PATCH /api/v1/parcels/:id/status`).

---

## Task 3 — Express API & Middleware Pipeline

- **Middleware Order (`backend/app.js`)**:
  1. `requestLogger`: hooks `res.on('finish')` to log `METHOD PATH STATUS DURATIONms`.
  2. `cors(...)` and `express.json()`: enables cross-origin requests and parses JSON bodies.
  3. Routers mounted under `/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels` (8 endpoints total).
  4. `notFoundHandler`: catches unknown routes with `404` `{ success: false, message }`.
  5. `errorHandler`: catches forwarded errors and maps them safely without stack traces.
- **Security**:
  - `POST /auth/register` ignores any `role` in `req.body` and hardcodes `role: 'customer'`. Passwords are hashed with `bcrypt` and never returned (`select: false` on schema + explicit response fields).
  - `authGuard` verifies the Bearer JWT and sets `req.user = { id, role }`, returning `401` if invalid/missing.
  - `authorize(...roles)` checks `req.user.role` and returns `403` if not permitted.
  - `validateParcel` validates `originHubId`, `destinationCity`, `weightKg`, and `serviceType` before any database call.

---

## Task 4 — Mongoose Schemas & Business Rules

- **Schemas**: `Customer`, `Hub`, and `Parcel` all enable `{ timestamps: true }`. `Parcel` defines a compound index `{ customerId: 1, createdAt: -1 }` to optimize `GET /api/v1/parcels/my`.
- **Server-side Charge Rule**: `calculateShippingCharge` computes `Math.round((50 + 20 * weightKg) * (express ? 1.5 : 1))` on the server, ignoring any client-supplied charge.
- **Status Flow**: `advanceParcelStatus` enforces `const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']` and only allows `nextIndex === currentIndex + 1` (returning `400` on skips or backward moves).
- **Error Mapping (`backend/middleware/errorHandler.js`)**: Maps `ValidationError` → `400`, duplicate key `11000` → `409`, and `CastError` → `400`.

---

## Task 5 — Caching & Async Events

- **Caching (`backend/controllers/hubController.js` & `backend/utils/cache.js`)**:
  - `GET /api/v1/hubs` checks `node-cache` under key `'hubs:all'` (60s TTL). Returns `X-Cache: HIT` when cached, or queries MongoDB, caches the result, and returns `X-Cache: MISS`.
  - `PATCH /api/v1/hubs/:id` calls `appCache.del('hubs:all')` so the next `GET` fetches fresh data (`MISS`).
- **Event-Driven Notification (`backend/events/parcelEvents.js` & `backend/listeners/notificationListener.js`)**:
  - `parcelEvents` exports one shared `EventEmitter` singleton.
  - `notificationListener.js` is required once in `server.js` and listens for `'parcel-booked'`.
  - After saving a parcel, `bookParcel` emits `'parcel-booked'` and sends `201` immediately without waiting for the 2-second simulated SMS delay, so `POST /api/v1/parcels 201` appears in the logs before `[NOTIFY] done`.
