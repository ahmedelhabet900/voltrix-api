import multer from "multer";


const allowedExtensions = /\.(jpe?g|png|webp)$/i;

const fileFilter = (req, file, cb) => {
  if (allowedExtensions.test(file.originalname)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (jpeg, png, webp) are allowed"), false);
  }
};


export const uploadSingleImage = (fieldName) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  return upload.single(fieldName);
};


export const uploadMultipleImages = (fieldName, maxCount = 5) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  return upload.array(fieldName, maxCount);
};
