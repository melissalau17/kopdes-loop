// src/modules/product/product.routes.ts

import { Router } from 'express'
import { productController } from './product.controller'

const router = Router()

router.get('/', productController.list)                  // GET /api/product?koperasiRef=xxx
router.get('/low-stock', productController.lowStock)      // GET /api/product/low-stock?threshold=5&koperasiRef=xxx
router.get('/:id', productController.detail)              // GET /api/product/:id (id = productSampleId)
router.post('/', productController.create)                // POST /api/product
router.put('/:id', productController.update)               // PUT /api/product/:id
router.put('/:id/stock', productController.updateStock)     // PUT /api/product/:id/stock
router.delete('/:id', productController.remove)            // DELETE /api/product/:id

export default router