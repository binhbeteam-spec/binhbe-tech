"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyShareButton({
  label = "Sao chép link gửi Discord",
  text,
}: {
  label?: string;
  text?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const val = text || (typeof window !== "undefined" ? window.location.href : "");
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bỏ qua nếu trình duyệt chặn
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors"
      style={{
        borderColor: copied ? "var(--status-ok)" : "var(--border-strong)",
        color: copied ? "var(--status-ok)" : "var(--text-main)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Đã sao chép</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
