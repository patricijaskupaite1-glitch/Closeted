import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";

export const runtime = "nodejs";

const FALLBACK_MESSAGE =
  "Pinterest boards load most pins dynamically, so this board couldn't be imported automatically. Please save a few images from the board and upload them instead.";

function isPinterestUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return /(^|\.)pinterest\.[a-z.]+$/i.test(hostname) || /(^|\.)pin\.it$/i.test(hostname);
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  let body: { url?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON body with a 'url' field." }, { status: 400 });
  }

  const url = typeof body.url === "string" ? body.url.trim() : "";
  if (!url || !isPinterestUrl(url)) {
    return NextResponse.json(
      { error: "Please provide a valid pinterest.com (or pin.it) board URL." },
      { status: 400 }
    );
  }

  let html: string;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; StyleMatchBot/1.0)" },
      redirect: "follow",
    });
    if (!response.ok) throw new Error(`Pinterest returned ${response.status}`);
    html = await response.text();
  } catch (error) {
    console.error("pinterest-import: fetch error", error);
    return NextResponse.json(
      { error: "Couldn't reach that Pinterest board. Please save the images and upload them instead." },
      { status: 502 }
    );
  }

  const $ = cheerio.load(html);
  const imageUrls = new Set<string>();

  $('meta[property="og:image"]').each((_, el) => {
    const content = $(el).attr("content");
    if (content) imageUrls.add(content);
  });

  $("img").each((_, el) => {
    const src = $(el).attr("src") || $(el).attr("data-src");
    if (src && /pinimg\.com/.test(src)) {
      imageUrls.add(src.replace(/\/\d+x(?:\d+)?\//, "/736x/"));
    }
  });

  const images = Array.from(imageUrls).slice(0, 20);

  if (images.length === 0) {
    return NextResponse.json({ error: FALLBACK_MESSAGE }, { status: 422 });
  }

  return NextResponse.json({ images });
}
