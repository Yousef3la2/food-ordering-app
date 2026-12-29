# Pizza Ordering App

[![Checks](https://github.com/Yousef3la2/food-ordering-app/actions/workflows/checks.yml/badge.svg)](https://github.com/Yousef3la2/food-ordering-app/actions/workflows/checks.yml)

A pizza ordering site in English and Arabic. Customers build a cart, place an order and pay on delivery. Admins see the orders and mark them as paid.

**[Try the live demo](https://food-ordering-app-coral-nine.vercel.app)**. Orders there are not real.

Built with Next.js 15, TypeScript, Prisma and PostgreSQL.

![Home page](docs/screenshots/home.jpg)

| Cart and checkout | Admin orders |
|---|---|
| ![Cart and checkout](docs/screenshots/cart.jpg) | ![Admin orders](docs/screenshots/admin-orders.jpg) |

![Menu in Arabic, right to left](docs/screenshots/menu-arabic.jpg)

## Features

- Menu by category, with a size, dough and extras for each pizza
- Cart that stays in the browser between visits
- Checkout for signed-in customers, with cash on delivery
- Admin page with each order's items, contact details and total
- Sign up, sign in and profile, with customer and admin roles
- English and Arabic, with right-to-left layout

## How orders stay correct

- **The server sets the price.** The browser sends product ids, options and quantities. The server reads the prices from the database.
- **The customer never pays a price they did not see.** If a price changed or an item left the menu, nothing is saved. The cart is updated and the customer confirms again.
- **Old orders do not change.** Each order line keeps its size, dough, extras and unit price from the time of the order.
- **Repeated attempts are limited.** Sign-in, sign-up and orders stop for a while after too many tries.
- **Roles are checked on the server.** Marking an order as paid checks the role in the database, so an admin who lost the role is refused.

## Run it locally

You need Node.js 22.18 or newer and PostgreSQL.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`, then fill in `DATABASE_URL` and `NEXTAUTH_SECRET`. The Cloudinary values are only needed to upload profile photos.

3. Create the tables and add a sample menu:

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npx prisma db seed
   ```

4. Start the app and open http://localhost:3000:

   ```bash
   npm run dev
   ```

To make an admin, sign up in the app, run `npx prisma studio`, and change the `role` of your user to `ADMIN`.

## Put it online

The app runs on Vercel with a Neon PostgreSQL database, both on their free plans.

1. Import this repository in Vercel.
2. Add `NEXTAUTH_SECRET` as an environment variable. `NEXTAUTH_URL` is not needed there.
3. In the project's Storage tab, create a Neon database and connect it. This adds `DATABASE_URL`. The build removes `-pooler` from its host to create the tables, because Prisma migrations need a direct connection.
4. Deploy. Only the production branch is built, because pull requests have no database. The build creates the tables and adds the sample menu to an empty database.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm test` | Run the pricing and attempt limit tests |
| `npm run lint` | Check the code style |

## Project structure

```
prisma/             Database schema, migrations and sample menu
src/app/[locale]/   Pages, one folder per route
src/components/     Shared components
src/dictionaries/   English and Arabic text
src/lib/            Pricing, database and formatting helpers
src/redux/          Cart state
src/server/         Sign-in, orders and menu queries
src/validations/    Form rules
```

## Current limits

- No online payment and no delivery status
- The menu is edited in the database, not in the admin area
- Pizza and category names are only in English
- Automated tests cover pricing and the attempt limit only

## Credits

The menu photos are CC0: [Margherita](https://commons.wikimedia.org/w/index.php?curid=176694868), [Pepperoni](https://wordpress.org/photos/photo/914636e748/), [Vegetarian](https://www.rawpixel.com/image/5916950/margherita-pizza), [Pesto Chicken](https://wordpress.org/photos/photo/511680f62e/), [Chicken Supreme](https://wordpress.org/photos/photo/9146b0fb8c/).

This is a learning project, not a real shop.
