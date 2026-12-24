import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "../components/Header";

// Soft ceiling for optical transfer — up to 5 MB supported; warn beyond 5 MB.
const SOFT_LIMIT_BYTES = 5 * 1024 * 1024;

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function estimateSeconds(bytes: number) {
  // Rough real-world optical throughput estimate (~1.5 KB/s effective)
  return Math.max(2, Math.round(bytes / 1536));
}

export default function SenderSelect() {
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFiles = useCallback((files: FileList | null) => {
    if (files && files[0]) setFile(files[0]);
  }, []);

  const oversize = file ? file.size > SOFT_LIMIT_BYTES : false;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-14 flex flex-col">
        <h1 className="text-3xl font-extrabold text-white text-center tracking-tight">Select File</h1>
        <p className="text-obsidian-400 text-center mt-2">Drag and drop or browse to prepare payload.</p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`settle mt-10 rounded-2xl border-2 border-dashed ${
            dragOver ? "border-accent bg-accent/5" : "border-obsidian-700"
          } py-16 flex flex-col items-center gap-4 text-center`}
        >
          <div className="w-14 h-14 rounded-xl bg-obsidian-800 flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-obsidian-400">
              <path d="M14 3v4a1 1 0 001 1h4" />
              <path d="M6 21h9a2 2 0 002-2V7l-4-4H6a2 2 0 00-2 2v14a2 2 0 002 2z" />
              <path d="M12 11v6M9 14l3-3 3 3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          {file ? (
            <div>
              <p className="font-semibold text-white">{file.name}</p>
              <p className="text-sm text-obsidian-400 mt-1">
                {formatSize(file.size)} &middot; ~{estimateSeconds(file.size)}s estimated
              </p>
            </div>
          ) : (
            <p className="font-semibold text-white">Drag payload here</p>
          )}
          <div className="flex items-center gap-3 text-xs text-obsidian-400 w-40">
            <span className="flex-1 h-px bg-obsidian-700" /> or <span className="flex-1 h-px bg-obsidian-700" />
          </div>
          <button
            onClick={() => inputRef.current?.click()}
            className="settle px-5 py-2.5 rounded-lg border border-obsidian-700 text-white text-sm font-medium hover:border-accent/50 active:scale-[0.97]"
          >
            Browse Files
          </button>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {oversize && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="mt-6 rounded-xl border border-amber-900/50 bg-amber-950/20 p-4 text-sm text-amber-200"
          >
            This file is larger than the recommended offline-mode size. Transfer may be slow.
            You can still continue, or wait for local-network mode (Phase 2).
          </motion.div>
        )}

        <div className="flex-1" />

        <div className="mt-10 pt-6 border-t border-obsidian-800 flex justify-end">
          <button
            disabled={!file}
            onClick={() => file && navigate("/send/transmit", { state: { file } })}
            className="settle inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-obsidian-950 font-semibold disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.97]"
          >
            Start Transmitting
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </main>
    </div>
  );
}
