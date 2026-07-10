import { Request, Response } from "express";
import * as whatsappService from "./whatsapp.service";
import { ApiError } from "../../middlewares/error.middleware";

export async function sendTextHandler(req: Request, res: Response) {
  const { to, message } = req.body ?? {};
  if (!to || !message) throw new ApiError(400, "to and message are required");

  res.json(await whatsappService.sendTextMessage(to, message));
}

export async function sendTemplateHandler(req: Request, res: Response) {
  const { to, templateName, languageCode = "id", parameters = [] } = req.body ?? {};
  if (!to || !templateName) throw new ApiError(400, "to and templateName are required");

  res.json(await whatsappService.sendTemplateMessage(to, templateName, languageCode, parameters));
}