import Category from "../../DB/model/category.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import {
  uploadFileToCloudinary,
  deleteFileFromCloudinary,
} from "../utils/cloudinary.upload.js";

const generateSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-");

export const createCategory = asyncHandler(async (req, res, next) => {
  const { name, description } = req.body;

  const slug = generateSlug(name);

  const existingCategory = await Category.findOne({
    $or: [{ name }, { slug }],
  });
  if (existingCategory) {
    throw new AppError("Category already exists", 409);
  }

  if (!req.file) {
    throw new AppError("Category image is required", 400);
  }

  const { url, public_id } = await uploadFileToCloudinary({
    file: req.file,
    folder: "categories",
  });

  const category = await Category.create({
    name,
    slug,
    description,
    image: { url, public_id },
    createdBy: req.user._id,
  });

  return res.status(201).json({
    message: "Category created successfully",
    category,
  });
});

export const getAllCategories = asyncHandler(async (req, res, next) => {
  const categories = await Category.find().populate(
    "createdBy",
    "full_name email",
  );

  return res.status(200).json({
    message: "Categories fetched successfully",
    count: categories.length,
    categories,
  });
});

export const getCategoryById = asyncHandler(async (req, res, next) => {
  const { categoryId } = req.params;

  const category = await Category.findById(categoryId);
  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return res.status(200).json({
    message: "Category fetched successfully",
    category,
  });
});

export const updateCategory = asyncHandler(async (req, res, next) => {
  const { categoryId } = req.params;
  const { name, description } = req.body;

  const category = await Category.findById(categoryId);
  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (name) {
    const slug = generateSlug(name);
    const existingCategory = await Category.findOne({
      _id: { $ne: categoryId },
      $or: [{ name }, { slug }],
    });
    if (existingCategory) {
      throw new AppError("Category name already in use", 409);
    }
    category.name = name;
    category.slug = slug;
  }

  if (description !== undefined) {
    category.description = description;
  }

  if (req.file) {
    const { url, public_id } = await uploadFileToCloudinary({
      file: req.file,
      folder: "categories",
    });

    if (category.image?.public_id) {
      await deleteFileFromCloudinary(category.image.public_id);
    }

    category.image = { url, public_id };
  }

  await category.save();

  return res.status(200).json({
    message: "Category updated successfully",
    category,
  });
});

export const deleteCategory = asyncHandler(async (req, res, next) => {
  const { categoryId } = req.params;

  const category = await Category.findByIdAndDelete(categoryId);
  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (category.image?.public_id) {
    await deleteFileFromCloudinary(category.image.public_id);
  }

  return res.status(200).json({
    message: "Category deleted successfully",
  });
});
