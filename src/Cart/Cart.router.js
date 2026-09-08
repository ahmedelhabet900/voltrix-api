import { Router } from "express";
import * as cartService from "../Cart/Cart.service.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  addToCartSchema,
  updateCartItemSchema,
  removeCartItemSchema,
} from "../Cart/Cart.validation.js";
import { isAuthenticated } from "../middleware/authentication.middleware.js";

const cartRouter = Router();


cartRouter.use(isAuthenticated);

cartRouter.get("/", cartService.getCart);
cartRouter.post("/", validate(addToCartSchema), cartService.addToCart);
cartRouter.put("/", validate(updateCartItemSchema), cartService.updateCartItem);
cartRouter.delete(
  "/:productId",
  validate(removeCartItemSchema),
  cartService.removeCartItem
);
cartRouter.delete("/", cartService.clearCart);

export default cartRouter;