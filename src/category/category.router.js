import { Router } from "express";
import * as categoryService from "./category.service.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
} from "./category.validation.js";
import { isAuthenticated } from "../middleware/authentication.middleware.js";
import { isAuthorized } from "../middleware/authorization.middleware.js";
import { uploadSingleImage } from "../utils/multer.js";

const categoryRouter = Router();

categoryRouter.get("/", categoryService.getAllCategories);

categoryRouter.get(
  "/:categoryId",
  validate(categoryIdSchema),
  categoryService.getCategoryById
);

categoryRouter.post(
  "/",
  isAuthenticated,
  isAuthorized("admin"),
  uploadSingleImage("image"),
  validate(createCategorySchema),
  categoryService.createCategory
);

categoryRouter.put(
  "/:categoryId",
  isAuthenticated,
  isAuthorized("admin"),
  uploadSingleImage("image"),
  validate(updateCategorySchema),
  categoryService.updateCategory
);

categoryRouter.delete(
  "/:categoryId",
  isAuthenticated,
  isAuthorized("admin"),
  validate(categoryIdSchema),
  categoryService.deleteCategory
);

export default categoryRouter;
