import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "../components/Header";
import QRAnimator from "../components/QRAnimator";
import { buildPayload, createEncoder, type EncoderHandle } from "../lib/transfer";

export default function SenderTransmit() {
  const location = useLocation();
  const navigate = useNavigate();
  const file = (location.state as { file?: File } | null)?.file ?? null;

  const [encoder, setEncoder] = useState<EncoderHandle | null>(null);
  const [fps, setFps] = useState(12);
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (!file) {
      navigate("/send", { replace: true });
      return;
    }
    let cancelled = false;
    (async () => {
      const payload = await buildPayload(file);
      if (!cancelled) setEncoder(createEncoder(payload));
    })();
    return () => {
      cancelled = true;
    };
  }, [file, navigate]);

  const totalFragments = encoder?.fragmentsLength ?? 1;
  // Fountain codes are rateless — loop count is a soft progress signal, not a hard total.
  const progressPercent = useMemo(
    () => Math.min(100, Math.round(((frameIndex % (totalFragments * 3)) / (totalFragments * 3)) * 100)),
    [frameIndex, totalFragments]
  );

  if (!file || !encoder) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center text-obsidian-400">Preparing payload…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[220px_1fr_320px] gap-8 px-6 sm:px-10 py-10 max-w-6xl w-full mx-auto">
        <nav className="hidden lg:flex flex-col gap-1">
          <p className="text-xs uppercase tracking-wide text-obsidian-400 mb-1">Technical Details</p>
          <p className="text-xs text-accent mb-4">Offline Mode Active</p>
          <NavItem label="Transfer" active />
          <NavItem label="History" />
          <NavItem label="Settings" />
          <div className="flex-1" />
          <button
            onClick={() => navigate("/send")}
            className="settle mt-8 rounded-lg border border-obsidian-700 py-3 text-sm text-obsidian-400 hover:text-white hover:border-accent/40"
          >
            + New Transfer
          </button>
        </nav>

        <section className="flex flex-col items-center">
          <h1 className="text-2xl font-bold text-white mb-6">Transmitting</h1>

          <div className="w-full max-w-sm">
            <QRAnimator encoder={encoder} fps={fps} onFrame={setFrameIndex} />
          </div>

          <div className="w-full max-w-sm mt-6">
            <div className="flex justify-between text-xs font-mono text-accent mb-1">
              <span>Total Progress</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-obsidian-800 overflow-hidden">
              <motion.div
                className="h-full bg-accent"
                animate={{ width: `${progressPercent}%` }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              />
            </div>
          </div>
        </section>

        <aside className="flex flex-col gap-4">
          <div className="rounded-xl border border-obsidian-700 bg-obsidian-900 p-4">
            <StatusRow label="Status">
              <span className="inline-flex items-center gap-1.5 text-accent">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" /> No network active
              </span>
            </StatusRow>
            <div className="h-px bg-obsidian-800 my-3" />
            <p className="text-xs text-obsidian-400">Current Frame</p>
            <p className="text-accent font-mono font-semibold">
              Fragment {frameIndex} <span className="text-obsidian-400">of ~{totalFragments}</span>
            </p>
          </div>

          <div className="rounded-xl border border-obsidian-700 bg-obsidian-900 p-4">
            <div className="flex justify-between text-xs text-obsidian-400 mb-2">
              <span>Framerate (FPS)</span>
              <span className="text-accent font-mono">{fps} FPS</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              value={fps}
              onChange={(e) => setFps(Number(e.target.value))}
              className="w-full accent-accent"
            />
            <button
              onClick={() => navigate("/send")}
              className="settle mt-4 w-full py-3 rounded-lg border border-red-900/50 text-red-300 text-sm font-medium hover:bg-red-950/20 active:scale-[0.98]"
            >
              Stop Transmission
            </button>
          </div>

          <div className="rounded-xl border border-obsidian-700 bg-obsidian-900/60 p-4 text-xs text-obsidian-400 leading-relaxed">
            Keep the receiving device's camera focused on the QR stream. Ensure screen brightness
            is adequate and avoid glare.
          </div>
        </aside>
      </main>
    </div>
  );
}

function NavItem({ label, active }: { label: string; active?: boolean }) {
  return (
    <div
      className={`settle px-3 py-2 rounded-lg text-sm ${
        active ? "bg-accent/10 text-accent border-l-2 border-accent" : "text-obsidian-400 hover:text-white"
      }`}
    >
      {label}
    </div>
  );
}

function StatusRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center text-xs">
      <span className="text-obsidian-400">{label}</span>
      {children}
    </div>
  );
}
