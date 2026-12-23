"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import UploadButton from "@/components/UploadButton";
import DownloadButton from "@/components/DownloadButton";
import DeadlineList from "@/components/DeadlineList";
import ClassStartSelector from "@/components/ClassStartSelector";
import ServerWaking from "@/components/ServerWaking";
import SampleSelector from "@/components/SampleSelector";
import SamplePopup from "@/components/SamplePopup";
import { parseSyllabus, downloadIcs, serverReady } from "@/lib/api";
import type { Syllabus, LoadingState } from "@/lib/types";
import { sampleSyllabi } from "@/src/sample_syllabi/index";

export default function Home() {
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState<LoadingState>(null);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [sampleSelectorOpen, setSampleSelectorOpen] = useState(false);

  useEffect(() => {serverReady.then((ready) => setIsReady(ready));}, []);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setStartDate(newDate);
  };

  const handleUpload = async (selectedFile: File) => {
    setLoading("uploading");
    setError(null);

    try {
      if (startDate === "") {
        throw new Error("Class start date must be set")
      }
      const info = await parseSyllabus(selectedFile, startDate);
      setSyllabus(info);
      // Select all deadlines by default
      setSelectedIndices(new Set(info.deadlines.map((_, index) => index)));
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

  const handleDownload = async () => {
    if (!syllabus || selectedIndices.size === 0) return;

    setLoading("downloading");
    setError(null);

    try {
      const selectedDeadlines = syllabus.deadlines.filter((_, index) =>
        selectedIndices.has(index)
      );

      const blob = await downloadIcs(selectedDeadlines);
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

  const openSamplePopup = () => {
    setSampleSelectorOpen(true);
  };
  const closeSamplePopup = () => {
    setSampleSelectorOpen(false);
  };

  const selectSampleSyllabus = (index: number) => {
    setLoading("uploading");
    setError(null);

    setTimeout(() => {
      console.log("This runs after 2 seconds");
      const info = sampleSyllabi[index].data;
      setSyllabus(info);
      setSelectedIndices(new Set(info.deadlines.map((_, index) => index)));

      setLoading(null);
    }, 1400);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between p-8">
      <Header />

      <ServerWaking isReady={isReady} />

      <main className="my-8 flex flex-col items-center justify-center">
        <ClassStartSelector
          value={startDate}
          onChange={handleDateChange}
        />
        
        <div className="flex items-center justify-center">
          <UploadButton loading={loading} onFileSelected={handleUpload} serverReady={isReady}/>
          <DownloadButton
            visible={syllabus !== null && loading !== "uploading"}
            disabled={!syllabus || loading != null || selectedIndices.size === 0}
            loading={loading}
            count={selectedIndices.size}
            onDownload={handleDownload}
          />
        </div>

        <p className="text-sm text-gray-500">&lt;or&gt;</p>

        <SampleSelector onClick={openSamplePopup} serverReady={isReady}/>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {syllabus && loading !== "uploading" && (
          <DeadlineList
            deadlines={syllabus.deadlines}
            selectedIndices={selectedIndices}
            onToggle={toggleDeadline}
            onToggleAll={toggleAll}
          />
        )}
      </main>

      <Footer />

      <SamplePopup 
        isOpen={sampleSelectorOpen}
        onClose={closeSamplePopup}
        options={sampleSyllabi.map((syllabus) => syllabus.label)}
        onSelect={selectSampleSyllabus}
      />
    </div>
  );
}