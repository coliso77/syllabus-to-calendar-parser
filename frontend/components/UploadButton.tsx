"use client";

import { useRef } from "react";
import type { LoadingState } from "@/lib/types";

interface Props {
  loading: LoadingState;
  onFileSelected: (file: File) => void;
  serverReady: boolean;
}

export default function UploadButton({
  loading,
  onFileSelected,
  serverReady 
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      {/* Hidden file input: triggers upload immediately when a file is picked */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        disabled={!serverReady}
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
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading == "uploading" ? "Uploading..." : "Upload Syllabus"}
      </button>
    </>
  );
}