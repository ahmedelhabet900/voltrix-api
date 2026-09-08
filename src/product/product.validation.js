

import Joi from "joi";

const objectId = Joi.string().hex().length(24).messages({
  "string.hex": "Invalid id format",
  "string.length": "Invalid id format",
});

export const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(2000).allow("").optional(),
  price: Joi.number().min(0).required(),
  discount: Joi.number().min(0).max(100).optional(),
  stock: Joi.number().min(0).required(),
  category: objectId.required(),
});

export const updateProductSchema = Joi.object({
  productId: objectId.required(),
  name: Joi.string().trim().min(2).max(100).optional(),
  description: Joi.string().trim().max(2000).allow("").optional(),
  price: Joi.number().min(0).optional(),
  discount: Joi.number().min(0).max(100).optional(),
  stock: Joi.number().min(0).optional(),
  category: objectId.optional(),
}).min(1);

export const productIdSchema = Joi.object({
  productId: objectId.required(),
});

export const getProductsQuerySchema = Joi.object({
  category: Joi.string().trim().optional(), // بيقبل _id أو slug
  search: Joi.string().trim().optional(),
  minPrice: Joi.number().min(0).optional(),
  maxPrice: Joi.number().min(0).optional(),
  page: Joi.number().min(1).optional(),
  limit: Joi.number().min(1).max(100).optional(),
});