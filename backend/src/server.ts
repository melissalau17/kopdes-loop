import "dotenv/config";
import express from "express";
import cors from "cors";

import authRoutes from "./modules/auth/route";
import productRoutes from "./modules/products/route";
import inventoryRoutes from "./modules/inventory/route";
import transactionRoutes from "./modules/transactions/route";
import dashboardRoutes from "./modules/dashboard/route";
import whatsappRoutes from "./modules/whatsapp/route";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL?.split(",") ?? "*",
  })
);
app.use(express.json());

// Health check — dipakai Railway untuk memastikan service hidup
app.get("/ping", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/inventory", inventoryRoutes);
app.use("/transactions", transactionRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/whatsapp", whatsappRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 KopDesa Loop backend jalan di port ${PORT}`);
});
