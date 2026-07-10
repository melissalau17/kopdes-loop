// src/modules/member/member.controller.ts

import { Request, Response } from 'express'
import { memberService } from './member.service'

export const memberController = {
  async list(_req: Request, res: Response) {
    try {
      const data = await memberService.getAll()
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal mengambil data member' })
    }
  },

  async detail(req: Request, res: Response) {
    try {
      const { id } = req.params
      const data = await memberService.getById(id)
      if (!data) {
        return res.status(404).json({ success: false, message: 'Member tidak ditemukan' })
      }
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal mengambil detail member' })
    }
  },

  // Dipakai Hermes/webhook: cari member berdasarkan nomor WhatsApp pengirim
  async byWhatsapp(req: Request, res: Response) {
    try {
      const { whatsapp } = req.params
      const data = await memberService.getByWhatsapp(whatsapp)
      if (!data) {
        return res.status(404).json({ success: false, message: 'Nomor WhatsApp belum terdaftar sebagai anggota' })
      }
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal mencari member' })
    }
  },

  async transactions(req: Request, res: Response) {
    try {
      const { id } = req.params
      const data = await memberService.getTransactions(id)
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal mengambil riwayat transaksi member' })
    }
  },

  async create(req: Request, res: Response) {
    try {
      const data = await memberService.create(req.body)
      res.status(201).json({ success: true, data })
    } catch (err: any) {
      console.error(err)
      // P2002 = unique constraint violation (nomor WhatsApp sudah terdaftar)
      if (err?.code === 'P2002') {
        return res.status(409).json({ success: false, message: 'Nomor WhatsApp sudah terdaftar' })
      }
      res.status(500).json({ success: false, message: 'Gagal membuat member' })
    }
  },

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params
      const data = await memberService.update(id, req.body)
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal update member' })
    }
  },

  async adjustPoint(req: Request, res: Response) {
    try {
      const { id } = req.params
      const { delta } = req.body as { delta: number }
      if (typeof delta !== 'number') {
        return res.status(400).json({ success: false, message: 'Field "delta" (number) wajib diisi' })
      }
      const data = await memberService.adjustPoint(id, delta)
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal update poin member' })
    }
  },

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params
      await memberService.remove(id)
      res.json({ success: true, message: 'Member berhasil dihapus' })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal menghapus member' })
    }
  },
}