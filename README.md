# XYZ Store

Responsive multi-page storefront with a luxury fashion homepage, featured banner carousel, and a small Node.js backend for order records.

## Run locally

Install Node.js, open this folder in PowerShell, then run:

```powershell
npm start
```

Open `http://localhost:3000`. The server uses Node.js built-in modules, so no package install is needed.

## Backend routes

- `GET /api/health` reports whether the local server is running.
- `POST /api/orders` validates a cart and saves an order in `data/orders.json`.
- `GET /api/orders` lists order IDs, dates, totals, and statuses.

The homepage carousel sits in the hero's right image panel and uses one fixed-size frame for all three supplied banners. It has next/previous controls, dots, and pauses while hovered or focused.

This is a learning/demo backend. It stores orders locally and does not include payment processing, sign-in security, or a hosted database.
This is a demo project of ecom website.
