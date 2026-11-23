import { Request, Response, NextFunction } from "express";
import * as contentService from "../services/content.service";

/** GET /api/content/:key — reseñas u ofertas visibles. */
export async function get(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json(await contentService.get(String(req.params.key)));
  } catch (error) {
    next(error);
  }
}

/** GET /api/admin/content/:key — incluye las ocultas. */
export async function adminGet(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json(await contentService.get(String(req.params.key), true));
  } catch (error) {
    next(error);
  }
}

/** PUT /api/admin/content/:key — reemplaza la lista completa. */
export async function replace(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json(await contentService.replace(String(req.params.key), req.body));
  } catch (error) {
    next(error);
  }
}
