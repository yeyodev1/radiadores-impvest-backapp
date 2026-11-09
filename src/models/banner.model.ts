import mongoose, { Schema } from "mongoose";
import { IProductImage } from "./product.model";

/** Banners informativos del inicio (Halloween 3x1, etc.). El admin los reemplaza en bloque. */
export interface IBanner {
  image: IProductImage;
  href: string;
  alt: string;
  order: number;
}

const bannerSchema = new Schema<IBanner>(
  {
    image: {
      url: { type: String, required: true, trim: true },
      publicId: { type: String, default: null },
    },
    href: { type: String, default: "", trim: true },
    alt: { type: String, default: "", trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

bannerSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret: any) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

export const Banner =
  (mongoose.models.Banner as mongoose.Model<IBanner>) ||
  mongoose.model<IBanner>("Banner", bannerSchema);
