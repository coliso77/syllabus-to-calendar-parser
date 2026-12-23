import type { Deadline, Syllabus } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function wakeServer(): Promise<boolean> {
  while (true) {
    try {
      const res = await fetch(`${API_URL}/health`, {
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) return true;
    } catch {}

    await new Promise((resolve) => setTimeout(resolve, 10000));
  }
}
export const serverReady: Promise<boolean> = typeof window !== undefined ? wakeServer() : Promise.resolve(false)

async function errorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) {
      return body.detail.map((d: { msg: string }) => d.msg).join("; ");
    }
  } catch {
    // response wasn't JSON
  }
  return fallback;
}

export async function parseSyllabus(file: File, startDate: string): Promise<Syllabus> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("start_date", startDate)

  const res = await fetch(`${API_URL}/parse`, { method: "POST", body: formData });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to upload file, try again"));
  return res.json();
}

export async function downloadIcs(deadlines: Deadline[]): Promise<Blob> {
  const res = await fetch(`${API_URL}/download`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(deadlines),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to download file, try again"));
  return res.blob();
}