# BeforeUse Backend REST API Documentation

Base URL: `http://127.0.0.1:5000`

All state-changing requests (`POST`, `PUT`, `DELETE`) when authenticated via session require the `X-CSRF-Token` header (returned by `/api/auth/login`, `/api/auth/register`, and `/api/auth/me`).

---

## Authentication

### `POST /api/auth/register`
- **Auth**: None
- **Request JSON**: `{ "name": "Karthik", "email": "karthik@example.com", "password": "password123" }`
- **Response (`201`)**: `{ "user": { "id": 1, "name": "...", "email": "...", "created_at": "..." }, "csrf_token": "..." }`
- **Errors**: `400` (missing/invalid fields), `409` (email already registered)

### `POST /api/auth/login`
- **Auth**: None
- **Request JSON**: `{ "email": "karthik@example.com", "password": "password123" }`
- **Response (`200`)**: `{ "user": { ... }, "csrf_token": "..." }`
- **Errors**: `400` (missing fields), `401` (invalid credentials)

### `POST /api/auth/logout`
- **Auth**: Session + `X-CSRF-Token`
- **Response (`200`)**: `{ "message": "Logged out successfully" }`

### `GET /api/auth/me`
- **Auth**: Session
- **Response (`200`)**: `{ "user": { ... }, "csrf_token": "..." }`
- **Errors**: `401` (unauthenticated)

---

## Products

### `GET /api/products`
- **Auth**: Session
- **Query Params**: `category` (optional), `search` (optional)
- **Response (`200`)**: `{ "products": [ ... ] }`

### `POST /api/products`
- **Auth**: Session + `X-CSRF-Token`
- **Request JSON**:
  ```json
  {
    "product_name": "Organic Whole Milk",
    "category": "Dairy & Eggs",
    "purchase_date": "2026-12-18",
    "expiry_date": "2026-12-25",
    "quantity": 1,
    "unit": "Litre",
    "minimum_stock": 2,
    "notes": "Middle shelf"
  }
  ```
- **Response (`201`)**: `{ "product": { ... } }`
- **Errors**: `400` (validation failed, negative quantity, invalid date)

### `GET /api/products/<id>`
- **Auth**: Session (owner only)
- **Response (`200`)**: `{ "product": { ... } }`
- **Errors**: `404` (not found or not owned by user)

### `PUT /api/products/<id>`
- **Auth**: Session + `X-CSRF-Token` (owner only)
- **Request JSON**: Partial or full product fields
- **Response (`200`)**: `{ "product": { ... } }`

### `DELETE /api/products/<id>`
- **Auth**: Session + `X-CSRF-Token` (owner only)
- **Response (`200`)**: `{ "deleted": true }`

---

## Dashboard & Alerts

### `GET /api/dashboard/stats`
- **Auth**: Session
- **Response (`200`)**:
  ```json
  {
    "total_products": 4,
    "expired_products": 1,
    "expiring_within_7_days": 1,
    "expiring_within_30_days": 1,
    "low_stock_products": 2
  }
  ```

### `GET /api/alerts`
- **Auth**: Session
- **Response (`200`)**: `{ "expired": [...], "expiring_soon": [...], "low_stock": [...] }`

---

## Shopping List

### `GET /api/shopping-list`
- **Auth**: Session
- **Response (`200`)**: `{ "items": [ ... ] }`

### `POST /api/shopping-list`
- **Auth**: Session + `X-CSRF-Token`
- **Request JSON**: `{ "item_name": "Milk", "quantity": "2 Litres" }`
- **Response (`201`)**: `{ "item": { ... } }`

### `PUT /api/shopping-list/<id>`
- **Auth**: Session + `X-CSRF-Token` (owner only)
- **Request JSON**: `{ "is_purchased": true }` (or `item_name`, `quantity`)
- **Response (`200`)**: `{ "item": { ... } }`

### `DELETE /api/shopping-list/<id>`
- **Auth**: Session + `X-CSRF-Token` (owner only)
- **Response (`200`)**: `{ "deleted": true }`

---

## Profile

### `GET /api/profile`
- **Auth**: Session
- **Response (`200`)**: `{ "profile": { "id": 1, "name": "...", "email": "...", "created_at": "..." } }`

### `PUT /api/profile`
- **Auth**: Session + `X-CSRF-Token`
- **Request JSON**: `{ "name": "New Name", "email": "new@example.com" }`
- **Response (`200`)**: `{ "profile": { ... } }`
- **Errors**: `400` (empty fields), `409` (email in use)
