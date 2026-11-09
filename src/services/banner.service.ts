import { CustomError } from "../errors/customError.error";
import { Banner, IBanner } from "../models/banner.model";
import { deleteImage, isCloudinaryConfigured } from "./cloudinary.service";

const MAX_BANNERS = 10;

export function list() {
  return Banner.find().sort({ order: 1 });
}

/** Reemplaza la lista completa en el orden recibido y borra de Cloudinary las fotos que salieron. */
export async function replace(body: any) {
  const raw = Array.isArray(body?.items) ? body.items : null;
  if (!raw) throw new CustomError("Envía items como lista", 400);
  if (raw.length > MAX_BANNERS) throw new CustomError(`Máximo ${MAX_BANNERS} banners`, 400);

  const items: IBanner[] = raw.map((b: any, i: number) => {
    const url = String(b?.image?.url ?? "").trim();
    if (!url) throw new CustomError(`El banner ${i + 1} no tiene imagen`, 400);
    return {
      image: { url, publicId: b.image?.publicId ? String(b.image.publicId) : null },
      href: String(b?.href ?? "").trim().slice(0, 500),
      alt: String(b?.alt ?? "").trim().slice(0, 200),
      order: i,
    };
  });

  const previous = await Banner.find();
  await Banner.deleteMany({});
  const saved = items.length ? await Banner.insertMany(items) : [];

  const kept = new Set(items.map((b) => b.image.publicId));
  const gone = previous.map((b) => b.image.publicId).filter((p): p is string => !!p && !kept.has(p));
  if (gone.length && isCloudinaryConfigured()) {
    await Promise.all(gone.map((id) => deleteImage(id).catch((e) => console.error("[cloudinary] no se pudo borrar", id, e))));
  }
  return saved;
}
