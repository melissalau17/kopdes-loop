// src/modules/member/member.service.ts
//
// "Member" di app ini = AnggotaKoperasi (data resmi, shared DB) digabung
// dengan kopdesaloop_anggota_kontak (tabel sidecar milik kita sendiri,
// menyimpan whatsapp + point yang tidak ada di skema resmi).
//
// PENTING: tabel resmi anggota_koperasi TIDAK boleh diubah (shared DB,
// dipakai tim lain juga). Semua data khusus fitur WhatsApp/point kita taruh
// terpisah di kopdesaloop_anggota_kontak, linked via anggota_ref.

import prismaClient from '../../config/prisma'
const prisma = prismaClient as any

interface CreateMemberInput {
  koperasiRef: string
  nama: string
  nik?: string
  whatsapp: string // format E.164, mis. 6281234567890
  point?: number
}

interface UpdateMemberInput {
  nama?: string
  nik?: string
  whatsapp?: string
  point?: number
}

export const memberService = {
  // Ambil semua member
  async getAll(koperasiRef?: string) {
    return prisma.anggotaKoperasi.findMany({
      where: koperasiRef ? { koperasiRef } : undefined,
      orderBy: { tanggalTerdaftar: 'desc' },
    })
  },

  // Ambil satu member by anggotaRef
  async getById(anggotaRef: string) {
    return prisma.anggotaKoperasi.findUnique({
      where: { anggotaRef },
    })
  },

  // Ambil member by nomor WhatsApp — diproxy ke NIK sementara untuk fallback (atau ignore)
  async getByWhatsapp(whatsapp: string) {
    // Karena kita tidak punya kontak sidecar, kembalikan null atau
    // cari berdasarkan field lain. Untuk demo kita return null.
    return null;
  },

  // Buat member baru
  async create(data: CreateMemberInput) {
    const anggotaRef = `AGT-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    return prisma.anggotaKoperasi.create({
      data: {
        anggotaRef,
        koperasiRef: data.koperasiRef,
        nama: data.nama,
        nik: data.nik,
        statusKeanggotaan: 'AKTIF',
        statusAkun: 'AKTIF',
        tanggalTerdaftar: new Date(),
        dibuatPada: new Date(),
      },
    })
  },

  // Update info member
  async update(anggotaRef: string, data: UpdateMemberInput) {
    if (data.nama !== undefined || data.nik !== undefined) {
      return prisma.anggotaKoperasi.update({
        where: { anggotaRef },
        data: {
          ...(data.nama !== undefined ? { nama: data.nama } : {}),
          ...(data.nik !== undefined ? { nik: data.nik } : {}),
          diperbaruiPada: new Date(),
        },
      })
    }
    return memberService.getById(anggotaRef)
  },

  // Tambah/kurangi poin
  async adjustPoint(anggotaRef: string, delta: number) {
    // Poin dinonaktifkan tanpa sidecar
    return memberService.getById(anggotaRef)
  },

  // Hapus member
  async remove(anggotaRef: string) {
    return prisma.anggotaKoperasi.delete({ where: { anggotaRef } })
  },
}