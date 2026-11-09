import { Request, Response, NextFunction } from "express";
import * as bannerService from "../services/banner.service";

/** GET /api/banners — banners del inicio en orden. */
export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json(await bannerService.list());
  } catch (error) {
    next(error);
  }
}

/** PUT /api/admin/banners — reemplaza la lista completa. */
export async function replace(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json(await bannerService.replace(req.body));
  } catch (error) {
    next(error);
  }
}
