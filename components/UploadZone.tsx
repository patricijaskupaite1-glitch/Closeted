"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const MAX_IMAGES = 8;
const ACCEPTED = "image/jpeg,image/png,image/webp,image/gif";

export default function UploadZone({
  files,
  onFilesChange,
}: {
  files: File[];
  onFilesChange: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => {
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, [previews]);

  function addFiles(incoming: FileList | File[]) {
    const next = [...files];
    for (const file of Array.from(incoming)) {
      if (next.length >= MAX_IMAGES) break;
      if (!file.type.startsWith("image/")) continue;
      next.push(file);
    }
    onFilesChange(next);
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging ? "border-black bg-black/5" : "border-black/20 hover:border-black/40"
        }`}
      >
        <p className="font-medium">Drag & drop your Pinterest board screenshots here</p>
        <p className="text-sm text-black/60 mt-1">
          or click to choose files (up to {MAX_IMAGES} images)
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {files.length > 0 && (
        <div className="mt-4 grid grid-cols-4 sm:grid-cols-6 gap-2">
          {files.map((file, i) => (
            <div key={i} className="relative aspect-3/4 rounded-lg overflow-hidden bg-black/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previews[i]} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilesChange(files.filter((_, idx) => idx !== i));
                }}
                aria-label="Remove image"
                className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/70 text-white text-xs leading-5 cursor-pointer"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
