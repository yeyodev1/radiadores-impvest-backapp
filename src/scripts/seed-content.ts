/**
 * Ejemplos para que el cliente vea cómo se ve cada bloque (13 nov): ofertas por temporada,
 * reseñas, "Más vendido" y precio en línea. Solo llena lo que está vacío: no pisa lo que él cargó.
 * Uso: pnpm seed:content
 */
import "dotenv/config";
import mongoose from "mongoose";
import { env } from "../config/env";
import { Content } from "../models/content.model";
import { Product } from "../models/product.model";

const PROMOS = [
  {
    title: "15% de descuento en radiadores solo por diciembre, comprando en línea",
    badge: "Solo online",
    image: { url: "/products/RD-KW-008.webp", publicId: null },
    href: "/#tienda",
    visible: true,
  },
  {
    title: "2x1 en tanques de radiador por la compra de tu radiador",
    badge: "2x1",
    image: { url: "/img/hero/radiator-full.webp", publicId: null },
    href: "/#tienda",
    visible: true,
  },
  {
    title: "Anticongelante de regalo en compras sobre $150",
    badge: "Regalo",
    image: { url: "/img/lines/refrigerante.webp", publicId: null },
    href: "/#tienda",
    visible: true,
  },
];

// Ejemplos de formato, ocultos: se publican cuando el cliente los cambie por reseñas reales.
const REVIEWS = [
  { author: "Ejemplo · cambiar por cliente real", branch: "Compra en línea", stars: 5, text: "La compra fue totalmente segura. 100% recomendados.", visible: false },
  { author: "Ejemplo · cambiar por cliente real", branch: "Quito Norte", stars: 5, text: "El radiador me llegó al día siguiente y quedó perfecto.", visible: false },
  { author: "Ejemplo · cambiar por cliente real", branch: "Guayaquil", stars: 5, text: "Buena atención y precio. Encontré el tanque que no tenía nadie.", visible: false },
  { author: "Ejemplo · cambiar por cliente real", branch: "Ambato", stars: 5, text: "Compré en línea y retiré en la sucursal sin problema.", visible: false },
];

async function seedBlock(key: string, items: object[]) {
  const doc = await Content.findOne({ key });
  if (doc?.items?.length) return console.log(`· ${key}: ya tiene datos, no se toca`);
  await Content.updateOne({ key }, { $set: { items } }, { upsert: true });
  console.log(`✔ ${key}: ${items.length} ejemplos`);
}

async function main() {
  await mongoose.connect(env.DB_URI);
  await seedBlock("promos", PROMOS);
  await seedBlock("reviews", REVIEWS);

  if (!(await Product.exists({ featured: true }))) {
    const best = await Product.find({ isActive: true, category: "radiador" }).sort({ createdAt: 1 }).limit(3);
    for (const p of best) await p.set({ featured: true }).save();
    console.log(`✔ Más vendido: ${best.map((p) => p.code).join(", ")}`);
  }

  if (!(await Product.exists({ $expr: { $gt: ["$compareAtCents", "$priceCents"] } }))) {
    const sale = await Product.find({ isActive: true, priceCents: { $gt: 0 } }).sort({ createdAt: 1 }).skip(3).limit(2);
    // Precio normal 15% arriba del actual: el actual queda como "precio en línea".
    for (const p of sale) await p.set({ compareAtCents: Math.round(p.priceCents / 0.85) }).save();
    console.log(`✔ Precio en línea: ${sale.map((p) => p.code).join(", ")}`);
  }

  await mongoose.disconnect();
}

main().catch((error) => {
  console.error("✖ Falló el seed:", error);
  process.exit(1);
});
