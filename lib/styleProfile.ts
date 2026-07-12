import { z } from "zod";

export const StyleProfileSchema = z.object({
  aestheticTags: z
    .array(z.string())
    .min(1)
    .describe("Overall style/aesthetic labels, e.g. 'old money', 'streetwear', 'cottagecore'"),
  colors: z.array(z.string()).min(1).describe("Dominant colors seen across the images"),
  categories: z
    .array(z.enum(["top", "bottom", "dress", "outerwear", "shoes", "accessories"]))
    .min(1)
    .describe("Garment categories present in the board"),
  formality: z
    .enum(["very casual", "casual", "smart casual", "formal"])
    .describe("Overall formality level of the outfits"),
  summary: z.string().describe("One or two sentence plain-English description of the overall style"),
});

export type StyleProfile = z.infer<typeof StyleProfileSchema>;
