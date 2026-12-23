"use client";

import type { LoadingState } from "@/lib/types";

interface Props {
  visible: boolean;
  disabled: boolean;
  loading: LoadingState;
  count: number;
  onDownload: () => void;
}

export default function DownloadButton({
  visible,
  disabled,
  loading,
  count,
  onDownload,
}: Props) {
  return (
    <div
      className={`overflow-hidden transition-all duration-500 ease-out ${
        visible
          ? "ml-4 max-w-xs opacity-100"
          : "ml-0 max-w-0 opacity-0 pointer-events-none"
      }`}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onDownload();
        }}
      >
        <button
          type="submit"
          disabled={disabled}
          className="whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading == "downloading" ? "Downloading..." : `Download (${count})`}
        </button>
      </form>
    </div>
  );
}