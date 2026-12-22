"use client";

import { useRef } from "react";
import type { LoadingState } from "@/lib/types";

interface Props {
  loading: LoadingState;
  onFileSelected: (file: File) => void;
}

export default function UploadButton({ loading, onFileSelected }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      {/* Hidden file input: triggers upload immediately when a file is picked */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={(e) => {
          const selected = e.target.files?.[0] || null;
          if (selected) onFileSelected(selected);
        }}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={loading != null}
        className="whitespace-nowrap rounded bg-blue-600 px-4 py-2 text-white transition-all duration-500 ease-out hover:bg-blue-700 disabled:bg-gray-400"
      >
        {loading == "uploading" ? "Uploading..." : "Upload Syllabus"}
      </button>
    </>
  );
}