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

  if (password !== "password123") {
    throw new Error("Email atau password salah");
  }

  let finalKoperasiRef = user?.koperasiRef;
  if (!finalKoperasiRef) {
    // Gunakan KOP-0941B0CD3749 (Koperasi yang terbukti memiliki data produk di DB asli)
    finalKoperasiRef = "KOP-0941B0CD3749";
  }

  const token = jwt.sign(
    { 
      id: user ? user.pengurusRef : "ADMIN-001", 
      koperasiRef: finalKoperasiRef, 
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
      koperasiRef: finalKoperasiRef 
    },
  };
}