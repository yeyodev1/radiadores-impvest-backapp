import { Types } from "mongoose";
import { CustomError } from "../errors/customError.error";
import { User } from "../models/user.model";

const MAX_STAFF = 30;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const view = (u: any) => ({
  id: String(u._id),
  email: u.email,
  name: u.name,
  isActive: u.isActive,
  lastLoginAt: u.lastLoginAt,
});

/** Cuentas del equipo (plataforma interna). Las de admin no se tocan desde aquí. */
export async function listStaff() {
  return (await User.find({ accountType: "staff" }).sort({ name: 1 })).map(view);
}

function checkPassword(password: string) {
  if (password.length < 8) throw new CustomError("La contraseña debe tener al menos 8 caracteres", 400);
}

export async function createStaff(body: any) {
  const email = String(body?.email ?? "").toLowerCase().trim();
  const name = String(body?.name ?? "").trim().slice(0, 80);
  const password = String(body?.password ?? "");
  if (!EMAIL.test(email)) throw new CustomError("Correo inválido", 400);
  checkPassword(password);
  if ((await User.countDocuments({ accountType: "staff" })) >= MAX_STAFF) {
    throw new CustomError(`Máximo ${MAX_STAFF} cuentas`, 400);
  }
  if (await User.exists({ email })) throw new CustomError("Ya existe una cuenta con ese correo", 409);
  return view(await User.create({ email, name, password, accountType: "staff" }));
}

/** body: { name?, isActive?, password? } */
export async function updateStaff(id: string, body: any) {
  if (!Types.ObjectId.isValid(id)) throw new CustomError("Cuenta no encontrada", 404);
  const user = await User.findOne({ _id: id, accountType: "staff" });
  if (!user) throw new CustomError("Cuenta no encontrada", 404);
  if (body?.name !== undefined) user.name = String(body.name).trim().slice(0, 80);
  if (body?.isActive !== undefined) user.isActive = body.isActive === true;
  if (body?.password) {
    checkPassword(String(body.password));
    user.password = String(body.password);
  }
  await user.save();
  return view(user);
}
