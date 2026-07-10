import { Request, Response } from "express";
import * as inventoryService from "./inventory.service";
import { ApiError } from "../../middlewares/error.middleware";

function resolveKoperasiRef(req: Request): string {
  const koperasiRef = (req.query.koperasiRef as string) ?? req.user?.koperasiRef;
  if (!koperasiRef) throw new ApiError(400, "koperasiRef is required");
  return koperasiRef;
}

export async function listStockHandler(req: Request, res: Response) {
  res.json(await inventoryService.listStock(resolveKoperasiRef(req)));
}

export async function listMasukHandler(req: Request, res: Response) {
  res.json(await inventoryService.listBarangMasuk(resolveKoperasiRef(req)));
}

export async function listKeluarHandler(req: Request, res: Response) {
  res.json(await inventoryService.listBarangKeluar(resolveKoperasiRef(req)));
}

export async function createMasukHandler(req: Request, res: Response) {
  const body = req.body ?? {};
  if (!body.barangMasukRef || !body.produkSampleId || !body.koperasiRef || !body.jumlahMasuk) {
    throw new ApiError(400, "barangMasukRef, produkSampleId, koperasiRef and jumlahMasuk are required");
  }
  const created = await inventoryService.recordBarangMasuk(body);
  res.status(201).json(created);
}

export async function createKeluarHandler(req: Request, res: Response) {
  const body = req.body ?? {};
  if (!body.rowId || !body.transaksiSampleId || !body.produkSampleId || !body.koperasiRef || !body.jumlahKeluar) {
    throw new ApiError(
      400,
      "rowId, transaksiSampleId, produkSampleId, koperasiRef and jumlahKeluar are required"
    );
  }
  const created = await inventoryService.recordBarangKeluar(body);
  res.status(201).json(created);
}