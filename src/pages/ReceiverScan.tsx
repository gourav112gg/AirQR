import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import CameraScanner from "../components/CameraScanner";
import { TransferDecoder } from "../lib/transfer";

export default function ReceiverScan() {
  const navigate = useNavigate();
  const decoderRef = useRef(new TransferDecoder());
  const lastScannedTextRef = useRef<string>("");
  const finalizingRef = useRef(false);
  const [percent, setPercent] = useState(0);
  const [framesReceived, setFramesReceived] = useState(0);
  const [stalled, setStalled] = useState(false);
  const lastProgressAt = useRef(Date.now());

  const handleDecoded = useCallback(
    async (text: string) => {
      if (finalizingRef.current) return;
      if (text === lastScannedTextRef.current) return;
      lastScannedTextRef.current = text;

      const progress = decoderRef.current.receive(text);
      if (progress.accepted) {
        lastProgressAt.current = Date.now();
        setFramesReceived((c) => c + 1);
      }
      setPercent((prev) => {
        if (progress.percent > prev) lastProgressAt.current = Date.now();
        return Math.max(prev, progress.percent);
      });
      if (progress.isComplete) {
        finalizingRef.current = true;
        const result = await decoderRef.current.finalize();
        if (result) {
          navigate("/receive/success", { state: result });
        } else {
          finalizingRef.current = false;
        }
      }
    },
    [navigate]
  );

  const handleReset = useCallback(() => {
    decoderRef.current = new TransferDecoder();
    lastScannedTextRef.current = "";
    finalizingRef.current = false;
    lastProgressAt.current = Date.now();
    setPercent(0);
    setFramesReceived(0);
    setStalled(false);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setStalled(Date.now() - lastProgressAt.current > 4000);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-obsidian-950">
      <header className="flex items-center justify-between px-5 py-4 border-b border-obsidian-800">
        <span className="text-lg font-extrabold text-white">AirQR</span>
        <div className="flex items-center gap-2">
          {framesReceived > 0 && (
            <button
              onClick={handleReset}
              className="settle px-3 py-1.5 rounded-lg border border-obsidian-700 text-sm text-obsidian-400 hover:text-white"
            >
              Reset
            </button>
          )}
          <button
            onClick={() => navigate("/")}
            className="settle inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-obsidian-700 text-sm text-obsidian-400 hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
            Stop
          </button>
        </div>
      </header>

      <div className="relative flex-1">
        <CameraScanner active onDecoded={handleDecoded} />

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-64 h-64 sm:w-80 sm:h-80">
            <Corner className="top-0 left-0" />
            <Corner className="top-0 right-0 rotate-90" />
            <Corner className="bottom-0 right-0 rotate-180" />
            <Corner className="bottom-0 left-0 -rotate-90" />
          </div>
        </div>

        <div className="absolute bottom-6 left-4 right-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="rounded-xl border-l-2 border-accent bg-obsidian-900/80 backdrop-blur-md p-4"
          >
            <div className="flex justify-between text-xs font-mono text-obsidian-400 mb-2">
              <span>
                {framesReceived > 0 ? `RECEIVING CHUNKS (${framesReceived} captured)` : "POINT CAMERA AT QR STREAM..."}
              </span>
              <span className="text-accent">{percent}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-obsidian-800 overflow-hidden">
              <motion.div
                className="h-full bg-accent"
                animate={{ width: `${percent}%` }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              />
            </div>
            {stalled && (
              <p className="text-xs text-amber-300 mt-3">
                Signal stalled — try increasing the sender's screen brightness or hold your device steadier.
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <svg
      className={`absolute w-8 h-8 text-accent ${className}`}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M2 12V2h10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
