import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthedRequest } from "./auth";

// Beberapa endpoint (inventory update, transactions) dipanggil oleh DUA pihak:
//   1. Dashboard pengurus → kirim JWT di header Authorization
//   2. n8n / Hermes       → kirim API key statis di header x-api-key
// Middleware ini menerima salah satu dari keduanya.
export function requireAuthOrApiKey(req: AuthedRequest, res: Response, next: NextFunction) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey && apiKey === process.env.WEBHOOK_SECRET) {
    req.user = { id: "hermes", role: "SERVICE", name: "Hermes" };
    return next();
  }

  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try {
      const payload = jwt.verify(
        header.replace("Bearer ", ""),
        process.env.JWT_SECRET as string
      ) as AuthedRequest["user"];
      req.user = payload;
      return next();
    } catch {
      // fall through to 401 below
    }
  }

  return res.status(401).json({ error: "Unauthorized — perlu token pengurus atau API key layanan" });
}
