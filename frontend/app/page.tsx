"use client"

import { useState } from "react";

interface Syllabus {
  deadlines: unknown[]
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [loading, setLoading] = useState<null | "uploading" | "downloading">(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading("uploading");
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file)

      const response = await fetch("http://localhost:8000/parse", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.detail || "Failed to upload file");
      }

      const info = await response.json();
      setSyllabus(info);
    } catch (err: any) {
      setError(err.message || "Something went wrong")
    } finally {
      setLoading(null)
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
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.detail || "Failed to upload file");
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
      setError(err.message || "Something went wrong")
    } finally {
      setLoading(null)
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border p-6 shadow-sm">
        <h1 className="text-xl font-bold">Upload File</h1>

        <form onSubmit={handleUpload}>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="border p-2 rounded"
            required
          />

          <button
            type="submit"
            disabled={!file || loading != null}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading == "uploading" ? "Uploading" : "Upload"}
          </button>
        </form>

        <form onSubmit={handleDownload}>
          <button
            type="submit"
            disabled={!file || loading != null}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading == "downloading" ? "Downloading" : "Download"}
          </button>
        </form>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </main>
  );
}
