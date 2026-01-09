"use client";

import { useState } from "react";

export default function UploadResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);

  const upload = async () => {
    if (!file) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/process-resume", {
        method: "POST",
        body: formData,
        credentials: "include", // ✅ Add this to send cookies
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Processing failed");
      }

      setResult(data);
      alert("Candidate created: " + data.candidate.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      console.error("Process error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-10 max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Upload Resume</h1>

      <input
        type="file"
        accept=".pdf"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <br /><br />

      <button
        onClick={upload}
        className="bg-black text-white px-4 py-2 disabled:opacity-50"
        disabled={loading || !file}
      >
        {loading ? "Processing..." : "Upload & Parse Resume"}
      </button>

      {error && (
        <div className="mt-4 text-red-600">
          <p>Error: {error}</p>
        </div>
      )}

      {result && (
        <div className="mt-6 border p-4 rounded">
          <h2 className="font-bold text-lg">Candidate Created</h2>
          <p><b>Name:</b> {result.candidate.name}</p>
          <p><b>Email:</b> {result.candidate.email}</p>
          <p className="mt-2"><b>Skills:</b></p>
          <ul className="list-disc ml-6">
            {result.candidate.parsed_json.skills?.map((s: string, i: number) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}