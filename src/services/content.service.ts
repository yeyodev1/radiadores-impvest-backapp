import { CustomError } from "../errors/customError.error";
import { CATEGORIES } from "../config/business";
import { Content } from "../models/content.model";

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const image = (v: any) => {
  const url = str(v?.url, 1000);
  return url ? { url, publicId: v?.publicId ? String(v.publicId) : null } : null;
};

/** Cada bloque valida sus campos: el panel no puede guardar cualquier cosa. */
const SCHEMAS: Record<string, { max: number; parse: (raw: any, i: number) => Record<string, unknown> }> = {
  reviews: {
    max: 12,
    parse: (r, i) => {
      const text = str(r?.text, 400);
      if (!text) throw new CustomError(`La reseña ${i + 1} no tiene texto`, 400);
      const stars = Math.min(5, Math.max(1, Math.round(Number(r?.stars) || 5)));
      return { author: str(r?.author, 80), branch: str(r?.branch, 80), stars, text, visible: r?.visible === true };
    },
  },
  // Fotos y textos de la sección "Productos" del inicio (una por línea; lo vacío usa el valor por defecto del front).
  lines: {
    max: CATEGORIES.length,
    parse: (l, i) => {
      const category = str(l?.category, 40);
      if (!(CATEGORIES as readonly string[]).includes(category)) throw new CustomError(`Línea ${i + 1}: categoría no válida`, 400);
      return { category, title: str(l?.title, 80), text: str(l?.text, 200), image: image(l?.image) };
    },
  },
  promos: {
    max: 12,
    parse: (p, i) => {
      const title = str(p?.title, 120);
      if (!title) throw new CustomError(`La oferta ${i + 1} no tiene título`, 400);
      return { title, badge: str(p?.badge, 40), image: image(p?.image), href: str(p?.href, 500), visible: p?.visible !== false };
    },
  },
};

function schemaFor(key: string) {
  const schema = SCHEMAS[key];
  if (!schema) throw new CustomError("Bloque no encontrado", 404);
  return schema;
}

/** Público: solo lo marcado como visible. */
export async function get(key: string, includeHidden = false) {
  schemaFor(key);
  const doc = await Content.findOne({ key });
  const items = (doc?.items ?? []) as { visible?: boolean }[];
  return includeHidden ? items : items.filter((i) => i.visible !== false);
}

export async function replace(key: string, body: any) {
  const schema = schemaFor(key);
  const raw = Array.isArray(body?.items) ? body.items : null;
  if (!raw) throw new CustomError("Envía items como lista", 400);
  if (raw.length > schema.max) throw new CustomError(`Máximo ${schema.max}`, 400);
  const items = raw.map(schema.parse);
  await Content.updateOne({ key }, { $set: { items } }, { upsert: true });
  return items;
}
