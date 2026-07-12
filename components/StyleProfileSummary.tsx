import type { StyleProfile } from "@/lib/styleProfile";

export default function StyleProfileSummary({ profile }: { profile: StyleProfile }) {
  return (
    <div className="rounded-xl border border-black/10 bg-black/[0.02] p-4">
      <p className="text-sm text-black/70 mb-3">{profile.summary}</p>
      <div className="flex flex-wrap gap-2">
        {profile.aestheticTags.map((tag) => (
          <span key={tag} className="rounded-full bg-black text-white text-xs px-3 py-1">
            {tag}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mt-2">
        {profile.colors.map((color) => (
          <span key={color} className="rounded-full border border-black/20 text-xs px-3 py-1">
            {color}
          </span>
        ))}
      </div>
    </div>
  );
}
