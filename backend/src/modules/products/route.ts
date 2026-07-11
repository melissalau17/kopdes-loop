import { Router } from "express";
import { productController } from "./product.controller";
import { requireAuth } from "../../middlewares/auth.middleware";

const router = Router();

// GET /products
router.get("/", requireAuth, productController.list);

// GET /products/low-stock
router.get("/low-stock", requireAuth, productController.lowStock);

// POST /products
router.post("/", requireAuth, productController.create);

// PUT /products/:id
router.put("/:id", requireAuth, productController.update);

// DELETE /products/:id
router.delete("/:id", requireAuth, productController.remove);

// PUT /products/:id/stock
router.put("/:id/stock", requireAuth, productController.updateStock);

export default router;
