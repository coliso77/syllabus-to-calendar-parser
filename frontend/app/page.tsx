"use client";

import { useState, useRef } from "react";

interface Deadline {
  title: string;
  due_date: string;
  description: string;
}

interface Syllabus {
  deadlines: Deadline[];
}

export default function Home() {
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState<null | "uploading" | "downloading">(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (selectedFile: File) => {
    if (!selectedFile) return;

    setLoading("uploading");
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("http://localhost:8000/parse", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload file, try again");
      }

      const info: Syllabus = await response.json();
      setSyllabus(info);
      // Select all deadlines by default
      setSelectedIndices(new Set(info.deadlines.map((_, index) => index)));
      console.log(info);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(null);
    }
  };

  const toggleDeadline = (index: number) => {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (!syllabus) return;
    if (selectedIndices.size === syllabus.deadlines.length) {
      setSelectedIndices(new Set()); // Deselect all
    } else {
      setSelectedIndices(new Set(syllabus.deadlines.map((_, i) => i))); // Select all
    }
  };

  const handleDownload = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!syllabus || selectedIndices.size === 0) return;

    setLoading("downloading");
    setError(null);

    try {
      // Only send the deadlines that are currently selected (keeping title, due_date, description)
      const selectedDeadlines = syllabus.deadlines.filter((_, index) =>
        selectedIndices.has(index)
      );

      const response = await fetch("http://localhost:8000/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedDeadlines),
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

  const allSelected =
    syllabus !== null &&
    syllabus.deadlines.length > 0 &&
    selectedIndices.size === syllabus.deadlines.length;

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
      <main className="my-8 flex flex-col items-center justify-center">
        {/* Hidden file input: triggers upload immediately when a file is picked */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={(e) => {
            const selected = e.target.files?.[0] || null;
            if (selected) handleUpload(selected);
          }}
          className="hidden"
        />

        {/* Button row */}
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

          {/* Download Form Wrapper */}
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
                disabled={!syllabus || loading != null || selectedIndices.size === 0}
                className="whitespace-nowrap rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
              >
                {loading == "downloading"
                  ? "Downloading..."
                  : `Download (${selectedIndices.size})`}
              </button>
            </form>
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {/* Deadlines Selection List */}
        {syllabus && loading !== "uploading" && (
          <div className="mt-8 w-full max-w-xl rounded-lg border border-gray-700 bg-gray-900/50 p-4">
            <div className="mb-3 flex items-center justify-between border-b border-gray-700 pb-2">
              <span className="text-sm font-medium text-gray-200">
                Deadlines ({selectedIndices.size} of {syllabus.deadlines.length} selected)
              </span>
              {syllabus.deadlines.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAll}
                  className="text-xs font-medium text-blue-400 hover:text-blue-300"
                >
                  {allSelected ? "Deselect All" : "Select All"}
                </button>
              )}
            </div>

            {syllabus.deadlines.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-400">
                No deadlines found in this syllabus.
              </p>
            ) : (
              <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {syllabus.deadlines.map((item, index) => {
                  const isChecked = selectedIndices.has(index);

                  return (
                    <li key={index}>
                      <label className="flex cursor-pointer items-start gap-3 rounded-md p-2 transition-colors hover:bg-gray-800/70">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleDeadline(index)}
                          className="mt-1 h-4 w-4 rounded border-gray-600 bg-gray-800 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex flex-1 flex-col">
                          <span className="text-sm font-medium text-gray-100">
                            {item.title}
                          </span>
                          <span className="text-xs text-gray-400">
                            {item.due_date}
                          </span>
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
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