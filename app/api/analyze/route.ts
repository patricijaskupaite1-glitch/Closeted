import { NextRequest, NextResponse } from "next/server";
import { analyzeStyleImages, type ImageInput } from "@/lib/anthropic";

export const runtime = "nodejs";

const MAX_IMAGES = 8;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

class ClientError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

async function imagesFromFormData(request: NextRequest): Promise<ImageInput[]> {
  const formData = await request.formData();
  const files = formData.getAll("images").filter((f): f is File => f instanceof File);

  if (files.length === 0) throw new ClientError("Upload at least one image.");
  if (files.length > MAX_IMAGES) throw new ClientError(`Upload at most ${MAX_IMAGES} images.`);

  const images: ImageInput[] = [];
  for (const file of files) {
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new ClientError(`Unsupported file type: ${file.type || "unknown"}`);
    }
    if (file.size > MAX_FILE_BYTES) {
      throw new ClientError(`${file.name} is larger than 5MB.`);
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    images.push({
      mediaType: file.type as ImageInput["mediaType"],
      base64: buffer.toString("base64"),
    });
  }
  return images;
}

async function imagesFromUrls(request: NextRequest): Promise<ImageInput[]> {
  let body: { imageUrls?: unknown };
  try {
    body = await request.json();
  } catch {
    throw new ClientError("Expected JSON body with an 'imageUrls' array, or multipart form data.");
  }

  const urls = Array.isArray(body.imageUrls) ? body.imageUrls.filter((u) => typeof u === "string") : [];
  if (urls.length === 0) throw new ClientError("Provide at least one image URL.");
  if (urls.length > MAX_IMAGES) throw new ClientError(`Provide at most ${MAX_IMAGES} image URLs.`);

  const images: ImageInput[] = [];
  for (const url of urls) {
    const response = await fetch(url);
    if (!response.ok) continue;
    const mediaType = response.headers.get("content-type")?.split(";")[0];
    if (!mediaType || !ALLOWED_TYPES.has(mediaType)) continue;
    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_FILE_BYTES) continue;
    images.push({
      mediaType: mediaType as ImageInput["mediaType"],
      base64: Buffer.from(arrayBuffer).toString("base64"),
    });
  }

  if (images.length === 0) {
    throw new ClientError("Couldn't fetch any of the provided image URLs.", 422);
  }
  return images;
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";

  let images: ImageInput[];
  try {
    images = contentType.includes("multipart/form-data")
      ? await imagesFromFormData(request)
      : await imagesFromUrls(request);
  } catch (error) {
    if (error instanceof ClientError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("analyze: image collection error", error);
    return NextResponse.json({ error: "Failed to read uploaded images." }, { status: 400 });
  }

  try {
    const profile = await analyzeStyleImages(images);
    return NextResponse.json({ profile });
  } catch (error) {
    console.error("analyze: model error", error);
    const message = error instanceof Error ? error.message : "Failed to analyze images.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
