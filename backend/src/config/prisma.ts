import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import dotenv from "dotenv";
import path from "path";

// Ensure env is loaded before pool creation, as import hoisting in server.ts can cause process.env.DATABASE_URL to be undefined here
dotenv.config({ path: path.join(process.cwd(), ".env"), override: true });

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}
global.__prisma = undefined; // FORCE CLEAR CACHE FOR HOT RELOADS

const connectionString = process.env.DATABASE_URL;
console.log("INITIALIZING PRISMA WITH URL:", connectionString ? connectionString.replace(/:[^:@]*@/, ":***@") : "UNDEFINED");

const pool = new Pool({ 
  connectionString,
  ssl: { rejectUnauthorized: false }
});
const adapter = new PrismaPg(pool);

export const prisma =
  global.__prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV === "development") {
  global.__prisma = prisma;
}

export default prisma;