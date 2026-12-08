# SwiftParcel — Courier Booking & Tracking System

**Course:** CHARUSAT — ITUE301 Advanced Web Development Frameworks (B.Tech Semester 5, Set A)  
**Roll Number:** `D25DCS158` | **Batch:** `C`  
**Repository:** `itue301-exam-D25DCS158-C`

---

## 1. Project Description

SwiftParcel is a full-stack courier booking and parcel tracking system built with the MERN stack (MongoDB, Express.js, React, Node.js). It enables customers to register, log in, book parcels from operational hubs with live charge estimation, track shipments with status filters, and cancel pending bookings. Courier agents can advance parcel delivery stages along a strict state machine and toggle hub operational availability, with in-memory caching and asynchronous event-driven SMS notifications.

---

## 2. Technology Stack

- **Frontend:** React 18, Vite 5, React Router DOM 6, Context API, Fetch API, Custom CSS
- **Backend:** Node.js, Express.js, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `node-cache`, Node.js `EventEmitter`, `cors`, `dotenv`
- **Database:** MongoDB (Local `mongod` or MongoDB Atlas)

---

## 3. Features

- **Role-Based JWT Authentication:** Secure registration (forced `customer` role), `bcryptjs` password hashing, 1-hour JWT tokens, and protected frontend/backend routes.
- **Live Parcel Booking:** Dynamic origin hub selection (operational hubs only), real-time charge calculation during render, and server-side charge enforcement.
- **Parcel Tracking & Filtering:** Client-side status filtering (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`) and optimistic UI updates on cancellation.
- **Agent Operations Panel (Lazy-Loaded):** Code-split with `React.lazy` and `Suspense` so customer bundles never download agent-only code.
- **In-Memory Hub Caching:** `node-cache` (`hubs:all`, 60s TTL) with `X-Cache: HIT` / `MISS` headers and automatic invalidation on hub updates.
- **Event-Driven Notifications:** Non-blocking `EventEmitter` (`parcel-booked`) simulating a 2-second async SMS notification without delaying HTTP `201` responses.

---

## 4. Project Architecture

```
React SPA (Vite :5173)
   │  HTTP + JSON + Bearer JWT
   ▼
Express REST API (/api/v1, :5000)
   ├── Middleware Pipeline: requestLogger → cors → express.json → authGuard / authorize / validateParcel → notFound → errorHandler
   ├── node-cache (hubs:all, TTL 60s)
   ├── EventEmitter (parcelEvents → notificationListener)
   └── Mongoose ODM
          ▼
       MongoDB (customers, hubs, parcels)
```

---

## 5. Folder Structure

```
itue301-exam-D25DCS158-C/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── scripts/
│   │   ├── createAgent.js
│   │   └── seedHubs.js
│   ├── utils/
│   │   ├── calculateCharge.js
│   │   └── generateTrackingId.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── screenshots/
├── .gitignore
├── D25DCS158_SetA_Report.pdf
└── README.md
```

---

## 6. Prerequisites

- Node.js v18+ (tested on Node v24.18.0) and npm
- MongoDB Community Server (local) or MongoDB Atlas connection string

---

## 7. MongoDB Setup

1. Start local MongoDB (`mongod`) on `127.0.0.1:27017` **or** create a free cluster on MongoDB Atlas.
2. Set `MONGO_URI` in `backend/.env` accordingly (e.g., `mongodb://127.0.0.1:27017/swiftparcel`).
3. Collections created automatically: `customers`, `hubs`, `parcels`.

---

## 8. Environment Configuration

Copy the `.env.example` files before running:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**`backend/.env`:**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_long_random_secret
```
*(Note: On macOS, if AirPlay Receiver occupies port `5000`, set `PORT=5001` in `backend/.env` and `VITE_API_URL=http://localhost:5001/api/v1` in `frontend/.env`.)*

**`frontend/.env`:**
```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 9. Frontend Installation & Startup

```bash
cd frontend
npm install
npm run dev
```
For production build and preview:
```bash
npm run build
npm run preview
```

---

## 10. Backend Installation & Startup

```bash
cd backend
npm install
npm start
```

---

## 11. Seed Instructions

Run the idempotent hub seed script (safe to run multiple times without duplicates):
```bash
cd backend
npm run seed:hubs
```
This inserts:
- **Ahmedabad Central Hub** (`380001`, `isOperational: true`)
- **Surat Textile Hub** (`395002`, `isOperational: true`)
- **Rajkot Saurashtra Hub** (`360001`, `isOperational: false`)

---

## 12. Agent Account Creation Instructions

Public `/auth/register` always assigns `role: "customer"`. Create an agent account using:
```bash
cd backend
npm run create:agent
```
Default agent credentials (overridable via `AGENT_EMAIL` / `AGENT_PASSWORD` env vars):
- **Email:** `agent@swiftparcel.in`
- **Password:** `Agent@123`

---

## 13. API Endpoints

Base prefix: `/api/v1`

| # | Method | Endpoint | Access Level | Description |
|---|--------|----------|--------------|-------------|
| 1 | `POST` | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| 2 | `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT |
| 3 | `GET` | `/api/v1/hubs` | Public | List all hubs (cached with `X-Cache: HIT/MISS`) |
| 4 | `PATCH` | `/api/v1/hubs/:id` | Agent (`authGuard` + `authorize("agent")`) | Toggle hub `isOperational` and invalidate `hubs:all` cache |
| 5 | `POST` | `/api/v1/parcels` | Customer/Authenticated (`authGuard`) | Book a parcel and emit `parcel-booked` event |
| 6 | `GET` | `/api/v1/parcels/my` | Customer/Authenticated (`authGuard`) | List authenticated user's parcels (newest first) |
| 7 | `PATCH` | `/api/v1/parcels/:id/cancel` | Owner (`authGuard`) | Cancel a `booked` parcel owned by caller |
| 8 | `PATCH` | `/api/v1/parcels/:id/status` | Agent (`authGuard` + `authorize("agent")`) | Advance parcel status one step forward |

---

## 14. Sample API Request Bodies

**Register (`POST /api/v1/auth/register`):**
```json
{
  "name": "Aarav Patel",
  "email": "aarav@example.com",
  "password": "Password123",
  "phone": "9876543210"
}
```

**Login (`POST /api/v1/auth/login`):**
```json
{
  "email": "aarav@example.com",
  "password": "Password123"
}
```

**Book Parcel (`POST /api/v1/parcels`):**
```json
{
  "originHubId": "6755a1b2c3d4e5f607182930",
  "destinationCity": "Pune",
  "weightKg": 2.5,
  "serviceType": "express"
}
```

**Update Parcel Status (`PATCH /api/v1/parcels/:id/status`):**
```json
{
  "status": "in-transit"
}
```

---

## 15. Sample API Responses

**Booking Success (`201 Created`):**
```json
{
  "success": true,
  "message": "Parcel booked successfully.",
  "data": {
    "trackingId": "SP1796718334821560",
    "customerId": "6755a1b2c3d4e5f607182900",
    "originHubId": "6755a1b2c3d4e5f607182930",
    "destinationCity": "Pune",
    "weightKg": 2.5,
    "serviceType": "express",
    "charge": 150,
    "status": "booked"
  }
}
```

**Validation Error (`400 Bad Request`):**
```json
{
  "success": false,
  "message": "Weight must be a number between 0.1 and 30 kg."
}
```

---

## 16. Authentication Instructions

1. Call `POST /api/v1/auth/login` to obtain a JWT `token` (valid for `1h`).
2. Pass the token in the `Authorization` header for protected endpoints:
   ```
   Authorization: Bearer <token>
   ```
3. On the frontend, `AuthContext` stores `{ customer, token, role }` in `localStorage` and automatically clears expired tokens.

---

## 17. Charge Calculation

Calculated on the frontend during render for live preview and **re-calculated authoritatively on the backend** (ignoring any client-supplied charge):
```js
const base = 50 + 20 * weightKg;
const charge = Math.round(serviceType === "express" ? base * 1.5 : base);
```
Example: `2.5 kg`, `express` → `(50 + 50) * 1.5 = ₹150`.

---

## 18. Parcel Status Transitions

Allowed linear pipeline:
```
booked → in-transit → out-for-delivery → delivered
```
The controller compares `STATUS_FLOW.indexOf(current)` and `STATUS_FLOW.indexOf(requested)` and only permits `requestedIndex === currentIndex + 1`. Backward, skipped, repeated, invalid, or post-terminal (`delivered` / `cancelled`) transitions are rejected with HTTP `400`.

---

## 19. Error Handling

Centralized `errorHandler` middleware (registered last after `notFound`) maps:
- Mongoose `ValidationError` → HTTP `400`
- MongoDB duplicate key (`code: 11000`) → HTTP `409`
- Mongoose `CastError` → HTTP `400`
- Unexpected internal errors → HTTP `500` with generic message (no stack traces exposed).

---

## 20. Richardson Maturity Model

**Level 2 (HTTP Verbs + Status Codes + Resource URIs).**  
The API exposes distinct resource-oriented endpoints (`/auth`, `/hubs`, `/parcels`) using standard HTTP methods (`GET`, `POST`, `PATCH`) and semantically accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not claim Level 3 because hypermedia HATEOAS `_links` are not included in JSON responses.

---

## 21. Lazy-Loading Bundle Size Comparison (Measured)

Measured using `vite build` (`npm run build`) in `frontend/`:

| Build Configuration | Main JS Bundle | Main Gzip | Separate `AgentPanel` Chunk | Chunk Gzip |
|---|---|---|---|---|
| **Build A:** Normal / Static Import | `181.85 kB` (`index-CkpFAt7G.js`) | `58.33 kB` | None (bundled in main) | — |
| **Build B:** `React.lazy` + `Suspense` | `179.68 kB` (`index-RTKBBJ8M.js`) | `58.07 kB` | `3.49 kB` (`AgentPanel-8LmAs7E6.js`) | `1.45 kB` |

---

## 22. Cache Response-Time Measurements (Actual)

Measured by running HTTP `GET /api/v1/hubs` against the live Express + MongoDB + `node-cache` server (clearing cache via `PATCH /api/v1/hubs/:id` before each MISS):

| Request # | Cache MISS (ms) | Cache HIT (ms) |
|---|---|---|
| 1 | `6.48 ms` | `1.80 ms` |
| 2 | `2.40 ms` | `1.62 ms` |
| 3 | `2.30 ms` | `1.56 ms` |
| **Average** | **`3.73 ms`** | **`1.66 ms`** |

---

## 23. Cache Performance Interpretation

Serving `/api/v1/hubs` from `node-cache` eliminates the MongoDB round-trip and reduces average response latency from `3.73 ms` to `1.66 ms` (a **55.5% speedup** even on localhost, with substantially larger gains against remote Atlas clusters).

---

## 24. EventEmitter Execution

`events/parcelEvents.js` exports a singleton `ParcelEventEmitter` instance. `listeners/notificationListener.js` registers a single `"parcel-booked"` listener once at server startup. When `POST /api/v1/parcels` saves a parcel, it calls `parcelEvents.emit("parcel-booked", ...)` without `await`, allowing the HTTP `201` response to flush immediately while the 2-second simulated SMS runs asynchronously inside a `try/catch`.

---

## 25. Evidence of Asynchronous Notification

Actual backend console output from `POST /api/v1/parcels`:
```text
[NOTIFY] start [2026-12-08T08:25:34.824Z] Sending SMS notification to aarav.1796718334141@example.com for parcel SP1796718334821560 -> Pune
[POST] [/api/v1/parcels] [201] [5.24 ms]
...
[NOTIFY] done [2026-12-08T08:25:36.826Z] SMS notification sent for parcel SP1796718334821560
```
The `[POST] [/api/v1/parcels] [201] [5.24 ms]` log confirms the API responded in **5.24 ms**, approximately 2 seconds before `[NOTIFY] done` executed.

---

## 26. Three-Instance Scaling Analysis

If SwiftParcel is scaled horizontally to three Node.js instances behind a load balancer, `node-cache` (in-memory per process) becomes inconsistent across instances—invalidating `hubs:all` on Instance A leaves stale data on Instances B and C for up to 60 seconds—so it should be replaced with a shared **Redis** cache. Similarly, in-process `EventEmitter` notifications are lost if an instance crashes mid-delay and cannot distribute load across workers, so background SMS jobs should move to a persistent message queue (e.g., **BullMQ + Redis**).

---

## 27. GitHub Submission Instructions

```bash
git init
git add .
git status   # Verify .env and node_modules are excluded
git commit -m "Complete SwiftParcel ITUE301 Set A implementation"
git branch -M main
git remote add origin https://github.com/MrKaushikH/itue301-exam-D25DCS158-C.git
git push -u origin main
```
