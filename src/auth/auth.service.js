import User from "../../DB/model/user.model.js";
import { hash, compareHash } from "../utils/hash.js";
import { createToken } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

export const register = asyncHandler(async (req, res, next) => {
  const { full_name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    throw new AppError("Password does not match", 400);
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const hashedPassword = await hash({ plaintext: password, salt: 10 });

  const user = await User.create({
    full_name,
    email,
    password: hashedPassword,
  });

  const userObj = user.toObject();
  delete userObj.password;

  return res.status(201).json({
    message: "User created successfully",
    user: userObj,
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password || password.trim() === "") {
    throw new AppError("Email and password are required!", 400);
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await compareHash({
    plaintext: password,
    hash: user.password,
  });

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const access_token = createToken(
    { id: user._id, email },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "30m" }
  );

  const refreshToken = createToken(
    { id: user._id, email },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

  return res.status(200).json({
    message: "user logged in",
    access_token,
    refreshToken,
  });
});
