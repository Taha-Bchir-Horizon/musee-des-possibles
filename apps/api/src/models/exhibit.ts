import mongoose from "mongoose";
import type { MuseumExhibit } from "@repo/types";

const exhibitSchema = new mongoose.Schema<MuseumExhibit>(
  {
    id: { type: String, required: true, unique: true, trim: true },
    years: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    isProjection: { type: Boolean, required: true },
    iconKey: {
      type: String,
      enum: [
        "globe",
        "lightbulb",
        "community",
        "intelligence",
        "sun",
        "water",
        "leaf",
        "sparkles",
      ],
      required: true,
    },
    accent: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
    sortOrder: { type: Number, required: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

export const Exhibit = mongoose.models.Exhibit
  ? mongoose.model<MuseumExhibit>("Exhibit")
  : mongoose.model<MuseumExhibit>("Exhibit", exhibitSchema);
