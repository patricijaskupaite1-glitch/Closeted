import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CATALOG, filterCatalog } from "@/lib/catalog";
import { rankCatalog } from "@/lib/matching";
import { StyleProfileSchema } from "@/lib/styleProfile";

export const runtime = "nodejs";

const RequestSchema = z.object({
  profile: StyleProfileSchema,
  country: z.string().min(2),
  minPrice: z.number().min(0),
  maxPrice: z.number().min(0),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { profile, country, minPrice, maxPrice } = parsed.data;
  const filtered = filterCatalog(CATALOG, { country, minPrice, maxPrice });
  const results = rankCatalog(filtered, profile);

  return NextResponse.json({ results });
}
