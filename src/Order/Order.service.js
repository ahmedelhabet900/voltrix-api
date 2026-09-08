import Cart from "../../DB/model/Cart.model.js";
import Order from "../../DB/model/Order.model.js";
import Product from "../../DB/model/product.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

const SHIPPING_COST = 5; 
const TAX_RATE = 0.1; 


export const createOrder = asyncHandler(async (req, res, next) => {
  const { shippingInfo, paymentMethod } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product"
  );

  if (!cart || cart.items.length === 0) {
    throw new AppError("Cart is empty", 400);
  }

  
  for (const item of cart.items) {
    if (!item.product) {
      throw new AppError("One of the products no longer exists", 400);
    }
    if (item.product.stock < item.quantity) {
      throw new AppError(`Not enough stock for ${item.product.name}`, 400);
    }
  }

  
  const orderItems = cart.items.map((item) => {
    const finalPrice =
      item.product.price - (item.product.price * item.product.discount) / 100;
    return {
      product: item.product._id,
      name: item.product.name,
      price: finalPrice,
      quantity: item.quantity,
    };
  });

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingCost = SHIPPING_COST;
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const total = Number((subtotal + shippingCost + tax).toFixed(2));

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingInfo,
    paymentMethod,
    subtotal,
    shippingCost,
    tax,
    total,
  });

  // خصم الكمية من المخزون
  await Promise.all(
    cart.items.map((item) =>
      Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity },
      })
    )
  );

 
  cart.items = [];
  await cart.save();

  return res.status(201).json({
    message: "Order placed successfully",
    order,
  });
});


export const getMyOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  return res.status(200).json({
    message: "Orders fetched successfully",
    count: orders.length,
    orders,
  });
});


export const getOrderById = asyncHandler(async (req, res, next) => {
  const { orderId } = req.params;

  const order = await Order.findById(orderId).populate("user", "full_name email");
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  const isOwner = order.user._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new AppError("You are not authorized to view this order", 403);
  }

  return res.status(200).json({
    message: "Order fetched successfully",
    order,
  });
});


export const getAllOrders = asyncHandler(async (req, res, next) => {
  const { status, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "full_name email")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    Order.countDocuments(filter),
  ]);

  return res.status(200).json({
    message: "Orders fetched successfully",
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    orders,
  });
});


export const updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { orderId } = req.params;
  const { status } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  order.status = status;
  if (status === "delivered") {
    order.paymentStatus = "paid";
  }

  await order.save();

  return res.status(200).json({
    message: "Order status updated",
    order,
  });
});