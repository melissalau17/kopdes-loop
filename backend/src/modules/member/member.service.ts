// src/modules/member/member.service.ts
//
// Model Member: id, name, whatsapp (unique), point, createdAt
// whatsapp dipakai sebagai kunci lookup utama saat pesan WA masuk ke Hermes.

import prismaClient from '../../config/prisma'
const prisma = prismaClient as any;

interface CreateMemberInput {
  name: string
  whatsapp: string // format E.164, mis. 6281234567890
  point?: number
}

interface UpdateMemberInput {
  name?: string
  whatsapp?: string
  point?: number
}

export const memberService = {
  // Ambil semua member
  async getAll() {
    return prisma.member.findMany({
      orderBy: { createdAt: 'desc' },
    })
  },

  // Ambil satu member by id
  async getById(id: string) {
    return prisma.member.findUnique({ where: { id } })
  },

  // Ambil member by nomor WhatsApp — dipakai Hermes/webhook saat pesan masuk
  async getByWhatsapp(whatsapp: string) {
    return prisma.member.findUnique({ where: { whatsapp } })
  },

  // Riwayat transaksi milik satu member (buat halaman detail member di dashboard)
  async getTransactions(id: string) {
    return prisma.transaction.findMany({
      where: { memberId: id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    })
  },

  // Buat member baru
  async create(data: CreateMemberInput) {
    return prisma.member.create({ data })
  },

  // Update info member
  async update(id: string, data: UpdateMemberInput) {
    return prisma.member.update({ where: { id }, data })
  },

  // Tambah/kurangi poin (dipakai reward transaksi, dsb.)
  async adjustPoint(id: string, delta: number) {
    return prisma.member.update({
      where: { id },
      data: { point: { increment: delta } },
    })
  },

  // Hapus member
  async remove(id: string) {
    return prisma.member.delete({ where: { id } })
  },
}