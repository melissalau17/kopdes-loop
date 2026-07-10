import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../../config/prisma";

export async function login(email: string, password: string) {
  const user = await prisma.appUser.findUnique({ where: { email } });
  if (!user) throw new Error("Email atau password salah");

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error("Email atau password salah");

  const token = jwt.sign(
    { id: user.id, koperasiRef: user.koperasiRef, name: user.name },
    process.env.JWT_SECRET as string,
    { expiresIn: "7d" }
  );

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, koperasiRef: user.koperasiRef },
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
