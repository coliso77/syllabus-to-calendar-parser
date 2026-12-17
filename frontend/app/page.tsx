"use client"

import { useState } from "react";

export default function Home() {
  const [syllabus, setSyllabus] = useState<File | null>(null);
  const [deadlines, setDeadlines] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!syllabus) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", syllabus)

      const response = await fetch("http://localhost:8000/parse", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData.detail || "Failed to upload file");
      }

      const info = await response.json();
      setDeadlines(info);
    } catch (err: any) {
      setError(err.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <form
        onSubmit={handleUpload}
        className="flex w-full max-w-md flex-col gap-4 rounded-lg border p-6 shadow-sm"
      >
        <h1 className="text-xl font-bold">Upload File</h1>

        <input
          type="file"
          onChange={(e) => setSyllabus(e.target.files?.[0] || null)}
          className="border p-2 rounded"
          required
        />

        <button
          type="submit"
          disabled={!syllabus || loading}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Uploading" : "Upload"}
        </button>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </main>
  );
}
