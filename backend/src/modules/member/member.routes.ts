// src/modules/member/member.routes.ts

import { Router } from 'express'
import { memberController } from './member.controller'

const router = Router()

router.get('/', memberController.list)                          // GET    /api/member
router.get('/by-whatsapp/:whatsapp', memberController.byWhatsapp) // GET    /api/member/by-whatsapp/:whatsapp
router.get('/:id', memberController.detail)                      // GET    /api/member/:id
router.get('/:id/transactions', memberController.transactions)   // GET    /api/member/:id/transactions
router.post('/', memberController.create)                        // POST   /api/member
router.put('/:id', memberController.update)                       // PUT    /api/member/:id
router.put('/:id/point', memberController.adjustPoint)            // PUT    /api/member/:id/point
router.delete('/:id', memberController.remove)                    // DELETE /api/member/:id

export default router