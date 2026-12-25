import jwt from "jsonwebtoken";
import crypto from "crypto";

export const generateAccessToken = (userId: string): string => {
  return jwt.sign(
    { sub: userId, type: "access" },
  //   {
  //   userId: userId.toString(),
  //   role: user.role,
  //   email: user.email
  // },
    process.env.JWT_ACCESS_SECRET!,
    { expiresIn: "15m" }
  );
};

export const generateRefreshToken = (userId: string) => {
  const token = jwt.sign(
    { sub: userId, type: "refresh", jti: crypto.randomUUID() },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: "7d" }
  );

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  return { token, tokenHash };
};