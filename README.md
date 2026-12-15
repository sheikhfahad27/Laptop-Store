# Laptop Store — React + Node.js

This is a full-stack migration of the uploaded ASP.NET Core MVC SimpleShop starter project.

## Technology

- Frontend: React 18, Vite, JavaScript, Bootstrap 5, Bootstrap Icons, custom CSS
- Backend: Node.js, Express REST API, express-session
- Database: SQLite using better-sqlite3

## Features migrated

### Customer storefront
- Product catalogue, featured products, category filters, search and sorting
- Product details and related products
- Session-based shopping cart with quantity updates and removal
- Checkout, order creation and stock deduction
- Customer registration, sign-in and order history

### Admin
- Admin dashboard summary and low-stock list
- Product create, edit, delete and image upload
- Category create, edit and delete (categories with products are protected)
- Order list, status filter and fulfillment status updates

## Existing data and accounts

The original `SimpleShop.db` SQLite database is included in `backend/`. Laptop-specific product artwork and sample catalogue are included. Prices are editable sample PKR values; verify actual stock and prices before publishing. The backend keeps the original table names and columns so existing records are retained. The login API supports the ASP.NET Core Identity V3 password hashes from the original project; newly registered accounts use bcrypt hashes.

Demo accounts from the original seed data:

- Admin: `admin@simpleshop.com` / `Admin@123`
- Customer: `customer@simpleshop.com` / `User@123`

Change the demo admin password before deploying this application publicly.

## Run locally

Requirements: Node.js 20 or later and npm.

### 1. Start the backend

Open a terminal:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set a long random `SESSION_SECRET`.

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### 2. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment settings

Backend `.env`:

```env
PORT=5000
SESSION_SECRET=use-a-long-random-secret
CLIENT_URL=http://localhost:5173
DB_FILE=./SimpleShop.db
```

Optional frontend `.env` if the API is hosted elsewhere:

```env
VITE_API_URL=http://localhost:5000/api
```

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/categories`, `GET /api/products`, `GET /api/products/:id`
- `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:id`, `DELETE /api/cart/items/:id`
- `POST /api/orders`, `GET /api/orders/mine`
- Admin: `/api/admin/dashboard`, `/api/admin/products`, `/api/admin/categories`, `/api/admin/orders`

## Before production deployment

This is a local-development migration baseline. For production, configure HTTPS and secure cookies, replace Express's in-memory session store with a persistent store, set a strong secret, rotate demo credentials, add request rate limiting and CSRF protection, validate uploaded image content, and configure backups for the SQLite database and uploaded files. If frontend and API are deployed on different sites, configure cookie `SameSite`/`Secure` and CORS for that exact deployment topology.


## Laptop catalogue
The starter catalogue contains sample Dell, HP, Lenovo, ASUS, Acer and Apple laptop listings. Product descriptions include processor, memory, storage and display details. Manage live prices, specifications, images and stock from the admin product screen.
