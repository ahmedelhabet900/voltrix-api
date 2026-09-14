import connectDB from "../DB/connection.js";
import authRouter from "./auth/auth.router.js";
import categoryRouter from "./category/category.router.js";
import productRouter from "./product/product.router.js";

import cartRouter from "./Cart/Cart.router.js";
import orderRouter from "./Order/Order.router.js";
import cors from "cors";

export const bootstrap = async (express, app) => {
  app.use(
    cors({
      origin: [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173",
        "https://e-commerce-flax-xi.vercel.app",
      ],

      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      credentials: true,
    }),
  );

  app.use(express.json());
  await connectDB();

  app.use("/auth", authRouter);
  app.use("/categories", categoryRouter);
  app.use("/products", productRouter);

  app.use("/cart", cartRouter);
  app.use("/orders", orderRouter);

  app.use((req, res) => {
    res.status(404).json({ message: "not found" });
  });

  app.use((error, req, res, next) => {
    const status = error.statusCode || 500;
    res.status(status).json({
      message: error.message,
      ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
    });
  });
};
