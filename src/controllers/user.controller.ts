import { Request, Response, NextFunction } from "express";
import * as userService from "../services/user.service";

/** GET /api/admin/users — cuentas del equipo. */
export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json(await userService.listStaff());
  } catch (error) {
    next(error);
  }
}

/** POST /api/admin/users — body: { email, name, password } */
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(201).json(await userService.createStaff(req.body));
  } catch (error) {
    next(error);
  }
}

/** PATCH /api/admin/users/:id — body: { name?, isActive?, password? } */
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json(await userService.updateStaff(String(req.params.id), req.body));
  } catch (error) {
    next(error);
  }
}
