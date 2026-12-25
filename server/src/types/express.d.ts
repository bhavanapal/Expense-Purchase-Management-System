import "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role?: string | undefined;
        email?: string | undefined;
      };

      userId?: string;
    }
  }
}

export {}; 









// import type { AuthUser } from "./common.types.js";

// declare global {
//   namespace Express {
//     interface Request {
//       userId?: string;
//     }
//   }
// }

// export {};