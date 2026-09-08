import { Router } from "express";
import * as productService from "./product.service.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createProductSchema,
  updateProductSchema,
  productIdSchema,
  getProductsQuerySchema,
} from "./product.validation.js";
import { isAuthenticated } from "../middleware/authentication.middleware.js";
import { isAuthorized } from "../middleware/authorization.middleware.js";
import { uploadMultipleImages } from "../utils/multer.js";

const productRouter = Router();

productRouter.get("/", validate(getProductsQuerySchema), productService.getAllProducts);

productRouter.get(
  "/:productId",
  validate(productIdSchema),
  productService.getProductById
);

productRouter.post(
  "/",
  isAuthenticated,
  isAuthorized("admin"),
  uploadMultipleImages("images", 5),
  validate(createProductSchema),
  productService.createProduct
);

productRouter.put(
  "/:productId",
  isAuthenticated,
  isAuthorized("admin"),
  uploadMultipleImages("images", 5),
  validate(updateProductSchema),
  productService.updateProduct
);

productRouter.delete(
  "/:productId",
  isAuthenticated,
  isAuthorized("admin"),
  validate(productIdSchema),
  productService.deleteProduct
);

export default productRouter;
