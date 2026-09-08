import bcrypt from "bcrypt";

export const hash = ({ plaintext, salt = 10 }) => {
  return bcrypt.hash(plaintext, salt);
};

export const compareHash = ({ plaintext, hash }) => {
  return bcrypt.compare(plaintext, hash);
};
