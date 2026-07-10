import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;

// Login pengurus dashboard. Kredensial disimpan di tabel sidecar
// kopdesaloop_app_user (bukan di shared DB PengurusKoperasi, karena
// tabel resmi itu tidak punya kolom password).
export async function login(email: string, password: string) {
  const appUser = await prisma.kopdesaloopAppUser.findUnique({ where: { email } });
  if (!appUser) {
    throw new Error("Email atau password salah");
  }

  const valid = await bcrypt.compare(password, appUser.password);
  if (!valid) {
    throw new Error("Email atau password salah");
  }

  const token = jwt.sign(
    {
      id: appUser.id,
      koperasiRef: appUser.koperasiRef,
      name: appUser.name,
    },
    process.env.JWT_SECRET || "default_secret",
    { expiresIn: "7d" }
  );

  return {
    token,
    user: {
      id: appUser.id,
      name: appUser.name,
      email: appUser.email,
      koperasiRef: appUser.koperasiRef,
    },
  };
}

// Bikin akun pengurus baru. Dipakai baik oleh endpoint POST /register
// maupun scripts/create-app-user.ts untuk setup akun pertama kali.
export async function createAppUser(params: {
  koperasiRef: string;
  name: string;
  email: string;
  password: string;
}) {
  const existing = await prisma.kopdesaloopAppUser.findUnique({ where: { email: params.email } });
  if (existing) {
    throw new Error("Email sudah terdaftar");
  }

  const hashed = await bcrypt.hash(params.password, 10);
  const created = await prisma.kopdesaloopAppUser.create({
    data: {
      id: randomUUID(),
      email: params.email,
      password: hashed,
      name: params.name,
      koperasiRef: params.koperasiRef,
    },
  });

  // Jangan pernah kembalikan hash password ke caller/response.
  const { password, ...safeUser } = created;
  return safeUser;
}