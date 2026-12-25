import type{ Request, Response, NextFunction } from "express";

import { ZodType } from "zod";

export const validate = (schema: ZodType) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {

    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });

    // Validation failed
    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });

      return;
    }

    // Extract validated data
    const data = result.data as {
      body?: unknown;
      params?: unknown;
      query?: unknown;
    };

    // Assign validated request body
    if (data.body !== undefined) {
      req.body = data.body;
    }

    // Assign validated request params
    if (data.params !== undefined) {
      req.params = data.params as Request["params"];
    }

    next();
  };
};