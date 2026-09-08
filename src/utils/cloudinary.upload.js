import streamifier from "streamifier";
import cloudinary from "./cloudinary.config.js";
import { AppError } from "./AppError.js";

export const uploadFileToCloudinary = ({ file, folder }) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `ecommerce/${folder}`,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(new AppError("Failed to upload image to Cloudinary", 500));
        }
        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });
};

export const uploadMultipleFilesToCloudinary = async ({ files, folder }) => {
  const uploadPromises = files.map((file) =>
    uploadFileToCloudinary({ file, folder })
  );
  return Promise.all(uploadPromises);
};

export const deleteFileFromCloudinary = async (public_id) => {
  try {
    await cloudinary.uploader.destroy(public_id);
  } catch (error) {
    console.error("Failed to delete file from Cloudinary:", error.message);
  }
};
