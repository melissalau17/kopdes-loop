import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prismaClient from "../../config/prisma";
const prisma = prismaClient as any;

export async function login(email: string, password: string) {
  // Attempt to find in PengurusKoperasi
  const user = await prisma.pengurusKoperasi.findFirst({ where: { email } });
  
  // For demo/development: if user doesn't exist, allow a fallback admin login
  if (!user && email !== "ketua@kopdesa.id") {
    throw new Error("Email atau password salah");
  }

  // Since PengurusKoperasi lacks a password field, we use a simple hardcoded check for demo
  if (password !== "password123") {
    throw new Error("Email atau password salah");
  }

  const token = jwt.sign(
    { 
      id: user ? user.pengurusRef : "ADMIN-001", 
      koperasiRef: user ? user.koperasiRef : "KOP-001", 
      name: user ? user.nama : "Pak Hadi" 
    },
    process.env.JWT_SECRET || "default_secret",
    { expiresIn: "7d" }
  );

  return {
    token,
    user: { 
      id: user ? user.pengurusRef : "ADMIN-001", 
      name: user ? user.nama : "Pak Hadi", 
      email: email, 
      koperasiRef: user ? user.koperasiRef : "KOP-001" 
    },
  };
}

// Helper buat bikin akun pengurus pertama kali (jalankan lewat script/seed,
// bukan endpoint publik — supaya orang luar tidak bisa daftar sendiri).
export async function createAppUser(params: {
  koperasiRef: string;
  name: string;
  email: string;
  password: string;
}) {
  const hashed = await bcrypt.hash(params.password, 10);
  return prisma.appUser.create({
    data: { ...params, password: hashed },
  });
}
