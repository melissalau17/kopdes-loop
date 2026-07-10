import { Request, Response, NextFunction, RequestHandler } from "express";

export function asyncHandler(fn: RequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error(err);

  if (err instanceof ApiError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err?.code === "P2002") {
    return res.status(409).json({ message: "Duplicate value violates a unique constraint" });
  }
  if (err?.code === "P2025") {
    return res.status(404).json({ message: "Record not found" });
  }

  return res.status(500).json({ message: "Internal server error" });
}