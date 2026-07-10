import { Request, Response } from "express";
import * as transactionsService from "./transactions.service";
import { ApiError } from "../../middlewares/error.middleware";

export async function listHandler(req: Request, res: Response) {
  const koperasiRef = (req.query.koperasiRef as string) ?? req.user?.koperasiRef;
  if (!koperasiRef) throw new ApiError(400, "koperasiRef is required");

  res.json(await transactionsService.listTransaksi(koperasiRef));
}

export async function getHandler(req: Request, res: Response) {
  res.status(501).json({ error: "Not implemented" });
}

export async function createHandler(req: Request, res: Response) {
  const { transaksiSampleId, koperasiRef, namaPelanggan, metodePembayaran, items } = req.body ?? {};

  if (!transaksiSampleId || !koperasiRef || !Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "transaksiSampleId, koperasiRef and a non-empty items[] are required");
  }

  const created = await transactionsService.createTransaksi({
    koperasiRef,
    namaPelanggan,
    metodePembayaran,
    items,
  });
  res.status(201).json(created);
}