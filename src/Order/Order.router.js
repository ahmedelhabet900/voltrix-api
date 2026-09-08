import { Router } from "express";
import * as orderService from "../Order/Order.service.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createOrderSchema,
  orderIdSchema,
  updateOrderStatusSchema,
} from "../Order/Order.validation.js";
import { isAuthenticated } from "../middleware/authentication.middleware.js";
import { isAuthorized } from "../middleware/authorization.middleware.js";

const orderRouter = Router();

orderRouter.use(isAuthenticated); // كل حاجة هنا محتاجة تسجيل دخول

// اليوزر العادي
orderRouter.post("/", validate(createOrderSchema), orderService.createOrder);
orderRouter.get("/my-orders", orderService.getMyOrders);
orderRouter.get("/:orderId", validate(orderIdSchema), orderService.getOrderById);

// Admin فقط
orderRouter.get("/", isAuthorized("admin"), orderService.getAllOrders);
orderRouter.put(
  "/:orderId/status",
  isAuthorized("admin"),
  validate(updateOrderStatusSchema),
  orderService.updateOrderStatus
);

export default orderRouter;