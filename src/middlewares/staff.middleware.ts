import { Response, NextFunction } from "express";
import { User } from "../models/user.model";
import { AuthRequest } from "../types/AuthRequest";

/** Plataforma interna: equipo de Impvest o administración. Va después de authMiddleware. */
export async function staffMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const type = req.user?.accountType;
  if (type !== "staff" && type !== "admin") {
    res.status(403).json({ message: "No tienes permiso para ver esto" });
    return;
  }
  // El token dura 30 días: si el admin desactiva a alguien, se corta aquí y no al vencer.
  if (type === "staff" && !(await User.exists({ _id: req.user!.userId, isActive: true }))) {
    res.status(401).json({ message: "Tu cuenta está desactivada" });
    return;
  }
  next();
}
