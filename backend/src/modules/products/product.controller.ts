import { Request, Response } from "express";
import * as productsService from "./product.service";
import { ApiError } from "../../middlewares/error.middleware";

export async function listHandler(req: Request, res: Response) {
  const koperasiRef = (req.query.koperasiRef as string) ?? req.user?.koperasiRef;
  if (!koperasiRef) throw new ApiError(400, "koperasiRef is required");

  res.json(await productsService.listProducts(koperasiRef));
}

export async function getHandler(req: Request, res: Response) {
  res.json(await productsService.getProduct(req.params.id));
}

export async function createHandler(req: Request, res: Response) {
  const { produkSampleId, koperasiRef, kodeBarcode, namaProduk, unit } = req.body ?? {};
  if (!produkSampleId || !koperasiRef) {
    throw new ApiError(400, "produkSampleId and koperasiRef are required");
  }
  const created = await productsService.createProduct({
    produkSampleId,
    koperasiRef,
    kodeBarcode,
    namaProduk,
    unit,
  });
  res.status(201).json(created);
}

export async function updateHandler(req: Request, res: Response) {
  const updated = await productsService.updateProduct(req.params.id, req.body ?? {});
  res.json(updated);
}

export async function deleteHandler(req: Request, res: Response) {
  await productsService.deleteProduct(req.params.id);
  res.status(204).send();
}