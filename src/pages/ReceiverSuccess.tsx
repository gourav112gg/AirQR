import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { FilePayloadMeta } from "../lib/transfer";
import { verifyChecksum } from "../lib/transfer";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ReceiverSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state as { meta: FilePayloadMeta; bytes: Uint8Array } | null;
  const [verified, setVerified] = useState<boolean | null>(null);

  useEffect(() => {
    if (!result) {
      navigate("/receive", { replace: true });
      return;
    }
    verifyChecksum(result.meta, result.bytes).then(setVerified);
  }, [result, navigate]);

  if (!result) return null;
  const { meta, bytes } = result;

  const download = () => {
    const blob = new Blob([bytes.slice().buffer as ArrayBuffer], { type: meta.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = meta.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-obsidian-950">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
        className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/40 flex items-center justify-center shadow-glow"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent">
          <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", bounce: 0, duration: 0.4, delay: 0.05 }}
        className="mt-8 w-full max-w-sm rounded-2xl border border-obsidian-700 bg-obsidian-900 p-6 text-center"
      >
        <h1 className="text-2xl font-extrabold text-white">Transfer Complete</h1>
        <p className="mt-3 text-sm font-mono text-obsidian-400 truncate">{meta.name}</p>
        <p className="text-sm text-obsidian-400">{formatSize(meta.size)}</p>

        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-accent/30 bg-accent/5 text-xs text-accent">
          {verified === null ? "Verifying checksum…" : verified ? "Checksum Verified" : "Checksum mismatch"}
        </div>

        <button
          onClick={download}
          disabled={verified === false}
          className="settle mt-6 w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-accent text-obsidian-950 font-semibold disabled:opacity-40 active:scale-[0.98]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v12M6 11l6 6 6-6M5 21h14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Download File
        </button>
        <button
          onClick={() => navigate("/receive")}
          className="settle mt-3 w-full py-3 rounded-lg border border-obsidian-700 text-obsidian-400 hover:text-white"
        >
          Receive another
        </button>
      </motion.div>
    </div>
  );
}
