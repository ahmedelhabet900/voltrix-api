import Cart from "../../DB/model/Cart.model.js";
import Product from "../../DB/model/product.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

// بيجيب كارت اليوزر، ولو مش موجودة يعمله واحدة فاضية
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

export const getCart = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
    "name price discount images stock"
  );

  if (!cart || cart.items.length === 0) {
    return res.status(200).json({
      message: "Cart is empty",
      cart: { items: [], subtotal: 0 },
    });
  }

  const itemsWithDetails = cart.items.map((item) => {
    const finalPrice =
      item.product.price - (item.product.price * item.product.discount) / 100;
    return {
      product: item.product,
      quantity: item.quantity,
      lineTotal: finalPrice * item.quantity,
    };
  });

  const subtotal = itemsWithDetails.reduce((sum, i) => sum + i.lineTotal, 0);

  return res.status(200).json({
    message: "Cart fetched successfully",
    cart: { items: itemsWithDetails, subtotal },
  });
});

export const addToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  if (product.stock < quantity) {
    throw new AppError("Not enough stock available", 400);
  }

  const cart = await getOrCreateCart(req.user._id);

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();

  return res.status(200).json({
    message: "Item added to cart",
    cart,
  });
});

export const updateCartItem = asyncHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new AppError("Cart not found", 404);
  }

  const item = cart.items.find((item) => item.product.toString() === productId);
  if (!item) {
    throw new AppError("Item not found in cart", 404);
  }

  const product = await Product.findById(productId);
  if (product.stock < quantity) {
    throw new AppError("Not enough stock available", 400);
  }

  item.quantity = quantity;
  await cart.save();

  return res.status(200).json({
    message: "Cart item updated",
    cart,
  });
});

export const removeCartItem = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new AppError("Cart not found", 404);
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  await cart.save();

  return res.status(200).json({
    message: "Item removed from cart",
    cart,
  });
});

export const clearCart = asyncHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }

  return res.status(200).json({
    message: "Cart cleared",
  });
});