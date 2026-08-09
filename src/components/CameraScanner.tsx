import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

interface Props {
  onDecoded: (text: string) => void;
  active: boolean;
}

// Live camera feed sampled to a canvas at a throttled rate, decoded via jsQR.
// No frames or images are ever sent anywhere — decoding happens entirely in-browser.
export default function CameraScanner({ onDecoded, active }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const rafRef = useRef<number | undefined>(undefined);
  const lastSampleRef = useRef(0);

  useEffect(() => {
    if (!active) return;
    let stream: MediaStream;

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setError(null);
        tick();
      } catch (e) {
        setError("Camera access denied or unavailable. Grant camera permission to receive a file.");
      }
    }

    function tick(timestamp = 0) {
      // Throttle sampling to ~15/sec regardless of display refresh rate
      if (timestamp - lastSampleRef.current > 66) {
        lastSampleRef.current = timestamp;
        sampleFrame();
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    function sampleFrame() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const scanQR = typeof jsQR === "function" ? jsQR : (jsQR as any).default;
      const code = scanQR ? scanQR(imageData.data, imageData.width, imageData.height) : null;
      if (code?.data) onDecoded(code.data);
    }

    start();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active, onDecoded]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-obsidian-950">
      <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
      <canvas ref={canvasRef} className="hidden" />
      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <p className="text-sm text-obsidian-300 bg-obsidian-900/90 backdrop-blur-md p-4 rounded-xl border border-obsidian-700">
            {error}
          </p>
        </div>
      )}
    </div>
  );
}
