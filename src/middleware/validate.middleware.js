import { AppError } from "../utils/AppError.js";


export const validate = (schema) => {
  return (req, res, next) => {
   
    const cleanBody = {};
    for (const key in req.body) {
      cleanBody[key.trim()] = req.body[key];
    }

    const dataToValidate = {
      ...cleanBody,
      ...req.params,
      ...req.query,
    };

    const { error } = schema.validate(dataToValidate, { abortEarly: false });

    if (error) {
      const messages = error.details.map((detail) => detail.message);
      return next(new AppError(messages.join(", "), 400));
    }

    req.body = cleanBody;
    next();
  };
};
