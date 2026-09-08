import Joi from "joi";

export const createOrderSchema = Joi.object({
  shippingInfo: Joi.object({
    full_name: Joi.string().trim().min(3).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().trim().min(8).max(20).required(),
    address: Joi.string().trim().min(5).max(200).required(),
    city: Joi.string().trim().required(),
    postalCode: Joi.string().trim().required(),
  }).required(),
  paymentMethod: Joi.string()
    .valid("card", "cash_on_delivery", "paypal")
    .required(),
});

const objectId = Joi.string().hex().length(24).messages({
  "string.hex": "Invalid id format",
  "string.length": "Invalid id format",
});

export const orderIdSchema = Joi.object({
  orderId: objectId.required(),
});

export const updateOrderStatusSchema = Joi.object({
  orderId: objectId.required(),
  status: Joi.string()
    .valid("pending", "confirmed", "shipped", "delivered", "cancelled")
    .required(),
});