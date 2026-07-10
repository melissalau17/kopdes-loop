import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthedRequest extends Request {
  user?: { id: string; koperasiRef: string; name: string };
}

// Melindungi endpoint dashboard pengurus. Payload JWT sekarang membawa
// koperasiRef, supaya setiap pengurus hanya bisa melihat/mengubah data
// koperasinya sendiri.
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token tidak ditemukan" });
  }
  try {
    const payload = jwt.verify(
      header.replace("Bearer ", ""),
      (process.env.JWT_SECRET as string) || "default_secret"
    ) as AuthedRequest["user"];
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: "Token tidak valid atau kedaluwarsa" });
  }
}

// Dipakai endpoint yang dipanggil Hermes (service-to-service, bukan pengurus login).
// Hermes mengirim koperasiRef eksplisit di body/query karena dia melayani
// BANYAK koperasi, bukan satu koperasi seperti dashboard.
export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const key = req.headers["x-api-key"];
  if (key !== process.env.WEBHOOK_SECRET) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}
