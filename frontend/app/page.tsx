"use client"

import { useState, useRef } from "react";

interface Syllabus {
  deadlines: unknown[]
}

export default function Home() {
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [loading, setLoading] = useState<null | "uploading" | "downloading">(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (selectedFile: File) => {
    if (!selectedFile) return;

    setLoading("uploading");
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile)

      const response = await fetch("http://localhost:8000/parse", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload file, try again");
      }

      const info = await response.json();
      setSyllabus(info);
      console.log(info);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(null);
    }
  };

  const handleDownload = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!syllabus) return;

    setLoading("downloading");
    setError(null);

    try {
      const response = await fetch("http://localhost:8000/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(syllabus.deadlines),
      });

      if (!response.ok) {
        throw new Error("Failed to download file, try again");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "schedule.ics";
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between p-8">
      {/* Header */}
      <header className="mx-auto max-w-xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-100">
          Syllabus to Calendar
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          Upload your course syllabus to automatically extract important dates and
          deadlines into a downloadable calendar file.
        </p>
      </header>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center">
        {/* Hidden file input: triggers upload immediately when a file is picked */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={(e) => {
            const selected = e.target.files?.[0] || null;
            if (selected) handleUpload(selected); // Immediately uploads in one step
          }}
          className="hidden"
        />

        {/* Button row: starts centered with 1 button, slides left when `file` is set */}
        <div className="flex items-center justify-center">
          {/* Upload Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading != null}
            className="whitespace-nowrap rounded bg-blue-600 px-4 py-2 text-white transition-all duration-500 ease-out hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading == "uploading" ? "Uploading..." : "Upload"}
          </button>

          {/* Download Form Wrapper: slides open once a file is uploaded */}
          <div
            className={`overflow-hidden transition-all duration-500 ease-out ${
              syllabus && loading !== "uploading"
                ? "ml-4 max-w-xs opacity-100"
                : "ml-0 max-w-0 opacity-0 pointer-events-none"
            }`}
          >
            <form onSubmit={handleDownload}>
              <button
                type="submit"
                disabled={!syllabus || loading != null}
                className="whitespace-nowrap rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
              >
                {loading == "downloading" ? "Downloading..." : "Download"}
              </button>
            </form>
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </main>

      {/* Footer */}
      <footer className="text-center text-sm text-gray-500">
        <a
          href="https://github.com/coliso77/syllabus-to-calendar-parser"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-700"
        >
          View on GitHub
        </a>
      </footer>
    </div>

  );
}
