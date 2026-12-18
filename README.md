# ShopEase — Smart Online Shopping Platform

A full-stack e-commerce web application built for **CodeAlpha Task 1**. It features a curated storefront, product search & filtering, wishlist & shopping cart, coupon discounts, order tracking, user authentication, and an admin dashboard.

It also includes a built-in in-browser `LocalBackend` (`localStorage`) fallback so the application runs seamlessly both with the Node.js/Express backend **and** as a static site on **GitHub Pages** without 404 errors.

## Live Demo

- **GitHub Pages:** [https://starboy1405.github.io/codealpha_task1/](https://starboy1405.github.io/codealpha_task1/)
- **Repository:** [https://github.com/starboy1405/codealpha_task1](https://github.com/starboy1405/codealpha_task1)

---

## Features

- **Storefront & Catalog:** Browse curated categories, search products, filter/sort listings, and view product details & customer reviews.
- **Cart & Wishlist:** Add/remove items, update quantities, and persist selections across sessions.
- **Coupons & Checkout:** Apply promo codes (e.g. `WELCOME10`), manage delivery addresses, and place orders.
- **Order Tracking:** Track order status and timeline updates via `#/tracking`.
- **Authentication & Profile:** Register, log in, edit profile details, and manage saved addresses.
- **Admin Dashboard:** Manage products, view store statistics, and update order statuses via `#/admin`.
- **Light & Dark Mode:** Toggle between light and dark themes from the navigation bar.
- **Offline / Static Fallback:** Automatically switches to `LocalBackend` when opened via `file://` or hosted on GitHub Pages.

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Hash-based SPA)
- **Backend:** Node.js, Express.js, Mongoose (MongoDB)
- **Auth:** Custom HMAC-SHA256 JWT tokens (`crypto`)

---

## Project Structure

```text
.
├── index.html               # GitHub Pages root redirect to public/
├── 404.html                 # Static fallback redirect for GitHub Pages
├── .nojekyll                # Disables Jekyll processing on GitHub Pages
├── server.js                # Express server & REST API
├── package.json             # Project metadata and npm scripts
├── .env.example             # Environment variable template
├── src/
│   ├── db.js                # Database connection & data access layer
│   └── seed.js              # Initial categories, products, and seed data
└── public/
    ├── index.html           # Main SPA HTML entry point
    ├── css/
    │   └── styles.css       # Application styles & theme variables
    ├── images/
    │   └── shopease-logo.png
    └── js/
        ├── api.js           # API client + LocalBackend fallback
        ├── app.js           # Router & application bootstrap
        ├── fallback-data.js # Seeded catalog data for static mode
        ├── pages.js         # Page views & UI rendering
        └── store.js         # Client state management
```

---

## Getting Started (Local Full-Stack Setup)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/starboy1405/codealpha_task1.git
   cd codealpha_task1
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and update values if needed:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/shopease
   JWT_SECRET=shopease_premium_secret_key_2026
   ```

4. **Seed the database (optional):**
   ```bash
   npm run seed
   ```

5. **Start the server:**
   ```bash
   npm start
   ```
   Or run in watch mode during development:
   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000` in your browser.

---

## Demo Accounts (Static / LocalBackend Mode)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `arjun@shopease.in` | `ShopEase@123` |
| **Admin** | `admin@shopease.in` | `Admin@123` |

---

## License

This project was created for internship submission under **CodeAlpha**.
