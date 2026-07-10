import { Request, Response } from "express";
import * as dashboardService from "./dashboard.service";
import { ApiError } from "../../middlewares/error.middleware";

function resolveKoperasiRef(req: Request): string {
  const koperasiRef = (req.query.koperasiRef as string) ?? req.user?.koperasiRef;
  if (!koperasiRef) throw new ApiError(400, "koperasiRef is required");
  return koperasiRef;
}

export async function summaryHandler(req: Request, res: Response) {
  res.json(await dashboardService.getSummary(resolveKoperasiRef(req)));
}

export async function recentTransactionsHandler(req: Request, res: Response) {
  const take = req.query.take ? Number(req.query.take) : 10;
  res.json(await dashboardService.getRecentTransactions(resolveKoperasiRef(req), take));
}