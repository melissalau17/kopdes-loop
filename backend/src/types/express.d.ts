import "express";

declare module "express-serve-static-core" {
  interface Request {
    user?: {
      id: string;
      koperasiRef: string;
      name: string;
      email?: string;
      role?: string;
    };
  }
}