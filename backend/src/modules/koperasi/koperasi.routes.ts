import { Router } from "express";
import prismaClient from "../../config/prisma";

const prisma = prismaClient as any;
const router = Router();

// GET /api/koperasi
router.get("/", async (req, res) => {
  try {
    const koperasis = await prisma.profilKoperasi.findMany({
      select: {
        koperasiRef: true,
        namaKoperasi: true,
      },
    });
    res.json(koperasis);
  } catch (error: any) {
    res.status(500).json({ error: "Gagal memuat daftar koperasi" });
  }
});

export default router;
