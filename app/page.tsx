"use client";

import { useEffect, useState } from "react";
import UploadZone from "@/components/UploadZone";
import PinterestImportForm from "@/components/PinterestImportForm";
import FilterPanel from "@/components/FilterPanel";
import StyleProfileSummary from "@/components/StyleProfileSummary";
import ResultsGrid from "@/components/ResultsGrid";
import { getPriceBounds } from "@/lib/catalog";
import type { StyleProfile } from "@/lib/styleProfile";
import type { MatchResult } from "@/lib/matching";

const PRICE_BOUNDS = getPriceBounds();

type InputMode = "upload" | "pinterest";

export default function Home() {
  const [mode, setMode] = useState<InputMode>("upload");
  const [files, setFiles] = useState<File[]>([]);
  const [pinterestImages, setPinterestImages] = useState<string[]>([]);

  const [profile, setProfile] = useState<StyleProfile | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [country, setCountry] = useState("US");
  const [minPrice, setMinPrice] = useState(PRICE_BOUNDS.min);
  const [maxPrice, setMaxPrice] = useState(PRICE_BOUNDS.max);

  const [results, setResults] = useState<MatchResult[]>([]);
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);

  const hasImages = mode === "upload" ? files.length > 0 : pinterestImages.length > 0;

  async function handleAnalyze() {
    setAnalyzing(true);
    setAnalyzeError(null);
    setProfile(null);
    setResults([]);
    try {
      let res: Response;
      if (mode === "upload") {
        const formData = new FormData();
        files.forEach((file) => formData.append("images", file));
        res = await fetch("/api/analyze", { method: "POST", body: formData });
      } else {
        res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrls: pinterestImages }),
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed.");
      setProfile(data.profile as StyleProfile);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : "Analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  }

  function reset() {
    setFiles([]);
    setPinterestImages([]);
    setProfile(null);
    setAnalyzeError(null);
    setResults([]);
    setMatchError(null);
  }

  useEffect(() => {
    if (!profile) return;
    const timeout = setTimeout(async () => {
      setMatching(true);
      setMatchError(null);
      try {
        const res = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile, country, minPrice, maxPrice }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Matching failed.");
        setResults(data.results as MatchResult[]);
      } catch (err) {
        setMatchError(err instanceof Error ? err.message : "Matching failed.");
      } finally {
        setMatching(false);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [profile, country, minPrice, maxPrice]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col gap-10 w-full">
      <header className="text-center flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Style Match</h1>
        <p className="text-black/60 max-w-xl mx-auto">
          Upload your Pinterest board and find real clothing brands with the same style —
          filtered by where they ship and what you want to spend.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">1. Add your board images</h2>
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={`rounded-full px-4 py-1.5 border cursor-pointer ${
              mode === "upload" ? "bg-black text-white border-black" : "border-black/20"
            }`}
          >
            Upload images
          </button>
          <button
            type="button"
            onClick={() => setMode("pinterest")}
            className={`rounded-full px-4 py-1.5 border cursor-pointer ${
              mode === "pinterest" ? "bg-black text-white border-black" : "border-black/20"
            }`}
          >
            Import from Pinterest link
          </button>
        </div>

        {mode === "upload" ? (
          <UploadZone files={files} onFilesChange={setFiles} />
        ) : (
          <div className="flex flex-col gap-4">
            <PinterestImportForm onImported={setPinterestImages} />
            {pinterestImages.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {pinterestImages.map((url) => (
                  <div key={url} className="aspect-3/4 rounded-lg overflow-hidden bg-black/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!hasImages || analyzing}
            className="rounded-lg bg-black text-white px-5 py-2.5 text-sm font-medium disabled:opacity-40 cursor-pointer"
          >
            {analyzing ? "Analyzing your style…" : "Analyze my style"}
          </button>
          {(files.length > 0 || pinterestImages.length > 0 || profile) && (
            <button
              type="button"
              onClick={reset}
              className="text-sm text-black/50 hover:text-black cursor-pointer"
            >
              Start over
            </button>
          )}
        </div>
        {analyzeError && <p className="text-sm text-red-600">{analyzeError}</p>}
      </section>

      {profile && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-medium">2. Your style profile</h2>
          <StyleProfileSummary profile={profile} />
        </section>
      )}

      {profile && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-medium">3. Filter by shipping & price</h2>
          <FilterPanel
            country={country}
            onCountryChange={setCountry}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onPriceChange={(min, max) => {
              setMinPrice(min);
              setMaxPrice(max);
            }}
            bounds={PRICE_BOUNDS}
          />
        </section>
      )}

      {profile && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-medium">4. Matching brands</h2>
          {matching && <p className="text-sm text-black/50">Finding matches…</p>}
          {matchError && <p className="text-sm text-red-600">{matchError}</p>}
          {!matching && !matchError && <ResultsGrid results={results} />}
        </section>
      )}
    </div>
  );
}
