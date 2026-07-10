import { Router } from "express";
import authRoutes from "./modules/auth/auth.routes";
import dashboardRoutes from "./modules/dashboard/dashboard.routes";
import productRoutes from "./modules/products/product.routes";
import inventoryRoutes from "./modules/inventory/inventory.routes";
import transactionsRoutes from "./modules/transactions/transactions.routes";
import whatsappRoutes from "./modules/whatsapp/whatsapp.routes";
import koperasiRoutes from "./modules/koperasi/koperasi.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/products", productRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/transactions", transactionsRoutes);
router.use("/whatsapp", whatsappRoutes);
router.use("/koperasi", koperasiRoutes);

export default router;
