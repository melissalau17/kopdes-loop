import { Request, Response, NextFunction } from "express";

// Dipakai khusus untuk endpoint yang dipanggil oleh n8n / Hermes,
// bukan oleh dashboard pengurus. Auth berbasis API key statis,
// bukan JWT, karena ini panggilan service-to-service tanpa user login.
// Catatan: ini BUKAN EVOLUTION_API_KEY (itu dipakai backend untuk memanggil
// Evolution API keluar). Ini WEBHOOK_SECRET terpisah untuk panggilan MASUK dari n8n.
export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const key = req.headers["x-api-key"];
  if (key !== process.env.WEBHOOK_SECRET) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}
