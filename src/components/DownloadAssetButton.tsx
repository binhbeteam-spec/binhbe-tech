"use client";

import React from "react";
import { Download } from "lucide-react";

export function DownloadAssetButton({
  filename,
  content,
}: {
  filename: string;
  content: string;
}) {
  const handleDownload = () => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold text-white transition-colors"
      style={{ backgroundColor: "var(--brand-primary)" }}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>Tải tệp: {filename}</span>
    </button>
  );
}
