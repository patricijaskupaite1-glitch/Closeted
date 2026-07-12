import type { MatchResult } from "@/lib/matching";

export default function ResultsGrid({ results }: { results: MatchResult[] }) {
  if (results.length === 0) {
    return (
      <p className="text-center text-black/50 py-12">
        No matches for this country / price range yet — try widening your filters.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {results.map(({ item, matchedTags }) => (
        <a
          key={item.id}
          href={item.productUrl}
          target="_blank"
          rel="noreferrer"
          className="group rounded-xl overflow-hidden border border-black/10 hover:shadow-md transition-shadow"
        >
          <div className="aspect-3/4 bg-black/5 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl}
              alt={item.productName}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform"
            />
          </div>
          <div className="p-3">
            <p className="text-xs uppercase tracking-wide text-black/50">{item.brand}</p>
            <p className="text-sm font-medium leading-tight mt-0.5">{item.productName}</p>
            <p className="text-sm mt-1">${item.price}</p>
            {matchedTags.length > 0 && (
              <p className="text-xs text-black/40 mt-1 line-clamp-1">
                Matched: {matchedTags.join(", ")}
              </p>
            )}
          </div>
        </a>
      ))}
    </div>
  );
}
