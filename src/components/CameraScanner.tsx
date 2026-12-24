import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

interface Props {
  onDecoded: (text: string) => void;
  active: boolean;
}

type BarcodeDetectorLike = {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
};

function createBarcodeDetector(): BarcodeDetectorLike | null {
  const BD = (globalThis as any).BarcodeDetector;
  if (!BD) return null;
  try {
    return new BD({ formats: ["qr_code"] });
  } catch {
    return null;
  }
}

// Live camera feed decoded via native BarcodeDetector (when supported) with jsQR fallback.
// No frames or images are ever sent anywhere — decoding happens entirely in-browser.
export default function CameraScanner({ onDecoded, active }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const rafRef = useRef<number | undefined>(undefined);
  const lastSampleRef = useRef(0);
  const onDecodedRef = useRef(onDecoded);
  const frameCountRef = useRef(0);
  const detectingRef = useRef(false);

  useEffect(() => {
    onDecodedRef.current = onDecoded;
  }, [onDecoded]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let stream: MediaStream | undefined;
    const barcodeDetector = createBarcodeDetector();

    async function openCamera(): Promise<MediaStream> {
      const attempts: MediaStreamConstraints[] = [
        {
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 },
          },
        },
        { video: { facingMode: "environment" } },
        { video: true },
      ];
      let lastErr: unknown;
      for (const constraints of attempts) {
        try {
          return await navigator.mediaDevices.getUserMedia(constraints);
        } catch (err) {
          lastErr = err;
        }
      }
      throw lastErr;
    }

    async function start() {
      try {
        const mediaStream = await openCamera();
        if (cancelled) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setError(null);
        tick();
      } catch {
        if (!cancelled) {
          setError("Camera access denied or unavailable. Grant camera permission to receive a file.");
        }
      }
    }

    function tick(timestamp = 0) {
      if (cancelled) return;
      // Sample at ~30/sec for instant QR capture without saturating the main thread
      if (timestamp - lastSampleRef.current >= 30) {
        lastSampleRef.current = timestamp;
        void sampleFrame();
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    function decodeRegionJsQR(
      ctx: CanvasRenderingContext2D,
      video: HTMLVideoElement,
      sx: number,
      sy: number,
      sw: number,
      sh: number,
      targetW: number,
      targetH: number
    ) {
      const canvas = canvasRef.current!;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, targetW, targetH);
      const imageData = ctx.getImageData(0, 0, targetW, targetH);
      const scanQR = typeof jsQR === "function" ? jsQR : (jsQR as any).default;
      if (!scanQR) return null;
      return scanQR(imageData.data, imageData.width, imageData.height, {
        inversionMode: "attemptBoth",
      });
    }

    async function sampleFrame() {
      const video = videoRef.current;
      if (!video || video.readyState < video.HAVE_CURRENT_DATA) return;
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) return;

      // Fast path: native hardware-accelerated BarcodeDetector reads directly from <video>
      if (barcodeDetector) {
        if (detectingRef.current) return;
        detectingRef.current = true;
        try {
          const results = await barcodeDetector.detect(video);
          if (!cancelled && results.length > 0 && results[0].rawValue) {
            onDecodedRef.current(results[0].rawValue);
            return;
          }
        } catch {
          // Fall through to jsQR if BarcodeDetector fails on this frame
        } finally {
          detectingRef.current = false;
        }
      }

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      frameCountRef.current += 1;

      // Primary jsQR pass: crop centered square viewfinder region at up to 720x720
      const cropSize = Math.min(vw, vh);
      const sx = Math.floor((vw - cropSize) / 2);
      const sy = Math.floor((vh - cropSize) / 2);
      const outSize = Math.min(cropSize, 720);

      let code = decodeRegionJsQR(ctx, video, sx, sy, cropSize, cropSize, outSize, outSize);

      // Fallback every 3rd frame: scan full frame in case QR is off-center
      if (!code?.data && frameCountRef.current % 3 === 0 && vw !== vh) {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(vw, vh));
        const fw = Math.round(vw * scale);
        const fh = Math.round(vh * scale);
        code = decodeRegionJsQR(ctx, video, 0, 0, vw, vh, fw, fh);
      }

      if (code?.data) onDecodedRef.current(code.data);
    }

    start();
    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-obsidian-950">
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
