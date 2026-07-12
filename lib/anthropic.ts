import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { StyleProfileSchema, type StyleProfile } from "./styleProfile";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to .env.local (see .env.local.example)."
    );
  }
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

export type ImageInput = {
  mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
  base64: string;
};

const SYSTEM_PROMPT = `You are a fashion stylist analyzing a moodboard of clothing/outfit images (e.g. from a Pinterest board).
Look across ALL the images together and describe the overall style as a single cohesive aesthetic, not each image individually.
Respond with ONLY a single JSON object, no prose, no markdown fences, matching exactly this shape:
{
  "aestheticTags": string[],   // 3-6 short aesthetic/style labels, lowercase, e.g. "old money", "streetwear", "cottagecore", "minimalist", "y2k", "coastal grandmother", "dark academia", "preppy", "boho", "edgy", "quiet luxury", "romantic", "scandinavian"
  "colors": string[],          // 3-6 dominant colors seen, lowercase, e.g. "black", "camel", "sage"
  "categories": string[],      // garment categories present, only from: "top", "bottom", "dress", "outerwear", "shoes", "accessories"
  "formality": string,         // one of: "very casual", "casual", "smart casual", "formal"
  "summary": string            // one or two plain-English sentences describing the overall vibe
}`;

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("No JSON object found in model response");
  }
  return JSON.parse(trimmed.slice(start, end + 1));
}

export async function analyzeStyleImages(images: ImageInput[]): Promise<StyleProfile> {
  const anthropic = getClient();

  const content: Anthropic.MessageParam["content"] = [
    ...images.map(
      (img): Anthropic.ImageBlockParam => ({
        type: "image",
        source: { type: "base64", media_type: img.mediaType, data: img.base64 },
      })
    ),
    {
      type: "text",
      text: "Analyze this moodboard and return the JSON style profile described in your instructions.",
    },
  ];

  const runOnce = async () => {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content }],
    });
    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("Model response contained no text");
    }
    const parsed = extractJson(textBlock.text);
    return StyleProfileSchema.parse(parsed);
  };

  try {
    return await runOnce();
  } catch {
    // one retry — vision JSON extraction occasionally needs a second attempt
    return await runOnce();
  }
}
