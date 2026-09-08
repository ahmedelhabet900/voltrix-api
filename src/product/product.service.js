
import Product from "../../DB/model/product.model.js";
import Category from "../../DB/model/category.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import {
  uploadMultipleFilesToCloudinary,
  deleteFileFromCloudinary,
} from "../utils/cloudinary.upload.js";

const generateSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-");

export const createProduct = asyncHandler(async (req, res, next) => {
  const { name, description, price, discount, stock, category } = req.body;

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    throw new AppError("Category not found", 404);
  }

  const slug = generateSlug(name);
  const existingProduct = await Product.findOne({ slug });
  if (existingProduct) {
    throw new AppError("Product with a similar name already exists", 409);
  }

  if (!req.files || req.files.length === 0) {
    throw new AppError("At least one product image is required", 400);
  }

  const uploadedImages = await uploadMultipleFilesToCloudinary({
    files: req.files,
    folder: "products",
  });

  const product = await Product.create({
    name,
    slug,
    description,
    price,
    discount,
    stock,
    category,
    images: uploadedImages,
    createdBy: req.user._id,
  });

  return res.status(201).json({
    message: "Product created successfully",
    product,
  });
});

export const getAllProducts = asyncHandler(async (req, res, next) => {
  const { category, search, minPrice, maxPrice, page = 1, limit = 12 } = req.query;

  const filter = {};

  if (category) {
 
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(category);

    if (isObjectId) {
      filter.category = category;
    } else {
      const categoryDoc = await Category.findOne({ slug: category });
      if (!categoryDoc) {
        return res.status(200).json({
          message: "Products fetched successfully",
          total: 0,
          page: Number(page),
          totalPages: 0,
          products: [],
        });
      }
      filter.category = categoryDoc._id;
    }
  }

  if (search) filter.name = { $regex: search, $options: "i" };

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    Product.countDocuments(filter),
  ]);

  return res.status(200).json({
    message: "Products fetched successfully",
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    products,
  });
});

export const getProductById = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;

  const product = await Product.findById(productId).populate(
    "category",
    "name slug"
  );
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return res.status(200).json({
    message: "Product fetched successfully",
    product,
  });
});

export const updateProduct = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const { name, description, price, discount, stock, category } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  if (category) {
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      throw new AppError("Category not found", 404);
    }
    product.category = category;
  }

  if (name) {
    const slug = generateSlug(name);
    const existingProduct = await Product.findOne({
      _id: { $ne: productId },
      slug,
    });
    if (existingProduct) {
      throw new AppError("Product with a similar name already exists", 409);
    }
    product.name = name;
    product.slug = slug;
  }

  if (description !== undefined) product.description = description;
  if (price !== undefined) product.price = price;
  if (discount !== undefined) product.discount = discount;
  if (stock !== undefined) product.stock = stock;

  if (req.files && req.files.length > 0) {
    const uploadedImages = await uploadMultipleFilesToCloudinary({
      files: req.files,
      folder: "products",
    });

    await Promise.all(
      product.images.map((img) => deleteFileFromCloudinary(img.public_id))
    );

    product.images = uploadedImages;
  }

  await product.save();

  return res.status(200).json({
    message: "Product updated successfully",
    product,
  });
});

export const deleteProduct = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;

  const product = await Product.findByIdAndDelete(productId);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  await Promise.all(
    product.images.map((img) => deleteFileFromCloudinary(img.public_id))
  );

  return res.status(200).json({
    message: "Product deleted successfully",
  });
});