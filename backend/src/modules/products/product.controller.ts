// src/modules/product/product.controller.ts

import { Request, Response } from 'express'
import { produkService } from './product.service'

export const productController = {
  async list(req: Request, res: Response) {
    try {
      const koperasiRef = req.query.koperasiRef as string | undefined
      const data = await produkService.getAll(koperasiRef)
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal mengambil data product' })
    }
  },

  async lowStock(req: Request, res: Response) {
    try {
      const threshold = req.query.threshold ? Number(req.query.threshold) : 5
      const koperasiRef = req.query.koperasiRef as string | undefined
      const data = await produkService.getLowStock(threshold, koperasiRef)
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal mengambil data stok rendah' })
    }
  },

  async detail(req: Request, res: Response) {
    try {
      const { id } = req.params // productSampleId
      const data = await produkService.getById(id)
      if (!data) {
        return res.status(404).json({ success: false, message: 'product tidak ditemukan' })
      }
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal mengambil detail product' })
    }
  },

  async create(req: Request, res: Response) {
    try {
      const data = await produkService.create(req.body)
      res.status(201).json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal membuat product' })
    }
  },

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params
      const data = await produkService.update(id, req.body)
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal update product' })
    }
  },

  async updateStock(req: Request, res: Response) {
    try {
      const { id } = req.params
      const { stock, koperasiRef } = req.body as { stock: number; koperasiRef: string }

      if (typeof stock !== 'number' || !koperasiRef) {
        return res.status(400).json({
          success: false,
          message: 'Field "stock" (number) dan "koperasiRef" wajib diisi',
        })
      }

      const data = await produkService.updateStock(id, koperasiRef, stock)
      res.json({ success: true, data })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal update stok product' })
    }
  },

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params
      await produkService.remove(id)
      res.json({ success: true, message: 'product berhasil dihapus' })
    } catch (err) {
      console.error(err)
      res.status(500).json({ success: false, message: 'Gagal menghapus product' })
    }
  },
}