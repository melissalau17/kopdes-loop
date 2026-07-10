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

// Gabungkan satu baris AnggotaKoperasi dengan kontak sidecar-nya (kalau ada)
function mergeMember(anggota: any) {
  if (!anggota) return null
  const kontak = anggota.kopdesaloopAnggotaKontak ?? null
  return {
    anggotaRef: anggota.anggotaRef,
    koperasiRef: anggota.koperasiRef,
    nama: anggota.nama,
    nik: anggota.nik,
    statusKeanggotaan: anggota.statusKeanggotaan,
    whatsapp: kontak?.whatsapp ?? null,
    point: kontak?.point ?? 0,
  }
}

export const memberService = {
  // Ambil semua member (anggota + kontak sidecar) milik satu koperasi
  async getAll(koperasiRef?: string) {
    const anggotaList = await prisma.anggotaKoperasi.findMany({
      where: koperasiRef ? { koperasiRef } : undefined,
      include: { kopdesaloopAnggotaKontak: true },
      orderBy: { tanggalTerdaftar: 'desc' },
    })
    return anggotaList.map(mergeMember)
  },

  // Ambil satu member by anggotaRef
  async getById(anggotaRef: string) {
    const anggota = await prisma.anggotaKoperasi.findUnique({
      where: { anggotaRef },
      include: { kopdesaloopAnggotaKontak: true },
    })
    return mergeMember(anggota)
  },

  // Ambil member by nomor WhatsApp — dipakai Hermes/webhook saat pesan masuk
  async getByWhatsapp(whatsapp: string) {
    const kontak = await prisma.kopdesaloopAnggotaKontak.findUnique({
      where: { whatsapp },
      include: { anggotaKoperasi: true },
    })
    if (!kontak) return null
    return mergeMember({ ...kontak.anggotaKoperasi, kopdesaloopAnggotaKontak: kontak })
  },

  // Buat member baru: satu baris AnggotaKoperasi + satu baris kontak sidecar
  async create(data: CreateMemberInput) {
    const anggotaRef = `AGT-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    const [anggota, kontak] = await prisma.$transaction([
      prisma.anggotaKoperasi.create({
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
      }),
      prisma.kopdesaloopAnggotaKontak.create({
        data: {
          anggotaRef,
          whatsapp: data.whatsapp,
          point: data.point ?? 0,
        },
      }),
    ])

    return mergeMember({ ...anggota, kopdesaloopAnggotaKontak: kontak })
  },

  // Update info member (bisa update salah satu atau keduanya)
  async update(anggotaRef: string, data: UpdateMemberInput) {
    if (data.nama !== undefined || data.nik !== undefined) {
      await prisma.anggotaKoperasi.update({
        where: { anggotaRef },
        data: {
          ...(data.nama !== undefined ? { nama: data.nama } : {}),
          ...(data.nik !== undefined ? { nik: data.nik } : {}),
          diperbaruiPada: new Date(),
        },
      })
    }

    if (data.whatsapp !== undefined || data.point !== undefined) {
      await prisma.kopdesaloopAnggotaKontak.upsert({
        where: { anggotaRef },
        update: {
          ...(data.whatsapp !== undefined ? { whatsapp: data.whatsapp } : {}),
          ...(data.point !== undefined ? { point: data.point } : {}),
        },
        create: {
          anggotaRef,
          whatsapp: data.whatsapp ?? '',
          point: data.point ?? 0,
        },
      })
    }

    return memberService.getById(anggotaRef)
  },

  // Tambah/kurangi poin (dipakai reward transaksi, dsb.)
  async adjustPoint(anggotaRef: string, delta: number) {
    await prisma.kopdesaloopAnggotaKontak.upsert({
      where: { anggotaRef },
      update: { point: { increment: delta } },
      create: { anggotaRef, whatsapp: '', point: Math.max(0, delta) },
    })
    return memberService.getById(anggotaRef)
  },

  // Hapus member (kontak sidecar dulu, baru anggota resmi)
  async remove(anggotaRef: string) {
    await prisma.$transaction([
      prisma.kopdesaloopAnggotaKontak.deleteMany({ where: { anggotaRef } }),
      prisma.anggotaKoperasi.delete({ where: { anggotaRef } }),
    ])
  },
}