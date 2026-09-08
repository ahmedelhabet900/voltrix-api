import Joi from "joi";

const objectId = Joi.string().hex().length(24).messages({
  "string.hex": "Invalid id format",
  "string.length": "Invalid id format",
});

export const addToCartSchema = Joi.object({
  productId: objectId.required(),
  quantity: Joi.number().min(1).default(1),
});

export const updateCartItemSchema = Joi.object({
  productId: objectId.required(),
  quantity: Joi.number().min(1).required(),
});

export const removeCartItemSchema = Joi.object({
  productId: objectId.required(),
});