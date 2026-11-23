import mongoose, { Schema } from "mongoose";

/** Bloques editables desde el panel (reseñas, ofertas por temporada). Uno por `key`. */
export interface IContent {
  key: string;
  items: any[];
}

const contentSchema = new Schema<IContent>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    items: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true },
);

export const Content =
  (mongoose.models.Content as mongoose.Model<IContent>) ||
  mongoose.model<IContent>("Content", contentSchema);
