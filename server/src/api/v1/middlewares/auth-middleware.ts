import type { Request, Response, NextFunction} from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";

interface CustomJwtPayload extends JwtPayload {
  userId: string;
  role?: string;
  email?: string;
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    // Check authorization header
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authorization token required"
      });
      return;
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid authorization token"
      });
      return;
    }

    // Check JWT secret
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    // Verify token
    const decoded = jwt.verify(token, secret);

    // Ensure decoded value is an object
    if (typeof decoded === "string") {
      res.status(401).json({
        success: false,
        message: "Invalid token payload"
      });
      return;
    }

    // Validate required userId
    // const payload = decoded as CustomJwtPayload;

    const payload = decoded as CustomJwtPayload;

if (!payload.userId) {
  res.status(401).json({
    success: false,
    message: "Invalid user information in token"
  });
  return;
}

req.user = {
  id: payload.userId,
  ...(payload.email ? { email: payload.email } : {})
};

req.userId = payload.userId;

next();

    // if (
    //   typeof payload.userId !== "string" ||
    //   !payload.userId
    // ) {
    //   res.status(401).json({
    //     success: false,
    //     message: "Invalid user information in token"
    //   });
    //   return;
    // }

    // // Attach authenticated user
    // req.user = {
    //   id: payload.userId,
    //   ...(typeof payload.role === "string"
    //     ? { role: payload.role }
    //     : {}),
    //   ...(typeof payload.email === "string"
    //     ? { email: payload.email }
    //     : {})
    // };

    // req.userId = payload.userId;

    // next();

  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};