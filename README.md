![Voltrix storefront](docs/preview.png)

*Storefront hero. The catalogue pages are built but not wired to live product data yet.*

# Voltrix API

The REST API behind the [Voltrix store](https://e-commerce-flax-xi.vercel.app): authentication, catalog, cart and orders.

Node.js, Express and MongoDB.

## Features

- Register and login with bcrypt-hashed passwords and JWT
- Categories and products, with images uploaded to Cloudinary through Multer
- A cart per user: add an item, change quantity, remove an item, clear the cart
- Orders: place an order, list your own orders, read one order, admin status updates
- Role-based access, with admin-only write routes on the catalog and on orders
- Joi schemas on every write route, and one error handler that returns JSON

## Endpoints

| Method | Route | Access |
| --- | --- | --- |
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| GET | `/categories` | public |
| GET | `/categories/:categoryId` | public |
| POST | `/categories` | admin |
| PUT | `/categories/:categoryId` | admin |
| DELETE | `/categories/:categoryId` | admin |
| GET | `/products` | public |
| GET | `/products/:productId` | public |
| POST | `/products` | admin |
| PUT | `/products/:productId` | admin |
| DELETE | `/products/:productId` | admin |
| GET | `/cart` | signed in |
| POST | `/cart` | signed in |
| PUT | `/cart` | signed in |
| DELETE | `/cart/:productId` | signed in |
| DELETE | `/cart` | signed in |
| POST | `/orders` | signed in |
| GET | `/orders/my-orders` | signed in |
| GET | `/orders/:orderId` | signed in |
| GET | `/orders` | admin |
| PUT | `/orders/:orderId/status` | admin |

## Stack

Node.js, Express 5, MongoDB with Mongoose, JWT, bcrypt, Joi, Multer and Cloudinary, CORS limited to the storefront origins.

## Run it locally

```bash
git clone https://github.com/ahmedelhabet900/voltrix-api.git
cd voltrix-api
npm install
npm start
```

Add a `.env` file with your MongoDB connection string, JWT secret and Cloudinary credentials.
