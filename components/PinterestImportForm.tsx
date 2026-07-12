"use client";

import { useState } from "react";

export default function PinterestImportForm({
  onImported,
}: {
  onImported: (imageUrls: string[]) => void;
}) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/pinterest-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed.");
      onImported(data.images as string[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.pinterest.com/username/board-name/"
          className="flex-1 rounded-lg border border-black/20 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="rounded-lg bg-black text-white px-4 py-2 text-sm font-medium disabled:opacity-40 cursor-pointer"
        >
          {loading ? "Importing…" : "Import board"}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-black/50">
        Pinterest boards load most pins dynamically, so import can miss some. If it doesn&apos;t
        work, save a few images from the board and upload them instead.
      </p>
    </form>
  );
}
