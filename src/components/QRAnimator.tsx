import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { motion } from "framer-motion";
import type { EncoderHandle } from "../lib/transfer";

interface Props {
  encoder: EncoderHandle;
  fps: number;
  onFrame?: (frameIndex: number) => void;
}

// Renders the sender's animated QR stream. Cycles through fountain-coded fragments
// on a fixed-interval loop — the loop can run "forever" since fountain codes are rateless.
export default function QRAnimator({ encoder, fps, onFrame }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameIndexRef = useRef(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: number;

    const draw = async () => {
      if (cancelled || !canvasRef.current) return;
      const part = encoder.nextPart();
      const toCanvas = QRCode.toCanvas || (QRCode as any).default?.toCanvas;
      try {
        if (toCanvas) {
          await toCanvas(canvasRef.current, part, {
            margin: 4,
            width: 512,
            color: { dark: "#0A0A0B", light: "#FFFFFF" },
            errorCorrectionLevel: "L",
          });
          if (canvasRef.current) {
            canvasRef.current.style.width = "100%";
            canvasRef.current.style.height = "auto";
            canvasRef.current.style.imageRendering = "pixelated";
          }
        }
        setReady(true);
        frameIndexRef.current += 1;
        onFrame?.(frameIndexRef.current);
      } catch {
        // Skip a malformed frame, keep the loop alive
      }
      timer = window.setTimeout(draw, 1000 / fps);
    };

    draw();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [encoder, fps, onFrame]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: ready ? 1 : 0.4, scale: 1 }}
      transition={{ type: "spring", bounce: 0, duration: 0.4 }}
      className="relative rounded-2xl p-4 bg-white shadow-glow w-full max-w-full overflow-hidden flex items-center justify-center"
    >
      <canvas ref={canvasRef} className="rounded-xl !w-full !h-auto aspect-square block object-contain max-w-full" />
    </motion.div>
  );
}
