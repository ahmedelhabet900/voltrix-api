import Joi from "joi";

const objectId = Joi.string().hex().length(24).messages({
  "string.hex": "Invalid id format",
  "string.length": "Invalid id format",
});

export const createCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),
  description: Joi.string().trim().max(300).allow("").optional(),
});

export const updateCategorySchema = Joi.object({
  categoryId: objectId.required(),
  name: Joi.string().trim().min(2).max(50).optional(),
  description: Joi.string().trim().max(300).allow("").optional(),
}).min(1);

export const categoryIdSchema = Joi.object({
  categoryId: objectId.required(),
});
