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
  const onDecodedRef = useRef(onDecoded);
  const frameCountRef = useRef(0);

  useEffect(() => {
    onDecodedRef.current = onDecoded;
  }, [onDecoded]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let stream: MediaStream | undefined;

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
      // Throttle sampling to ~30/sec for responsive decoding without saturating CPU
      if (timestamp - lastSampleRef.current >= 33) {
        lastSampleRef.current = timestamp;
        sampleFrame();
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    function decodeRegion(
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

    function sampleFrame() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < video.HAVE_CURRENT_DATA) return;
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) return;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      frameCountRef.current += 1;

      // Primary pass: crop the centered square viewfinder region at up to 640x640
      // so QR modules keep 2-3x higher pixel density than shrinking the full 16:9 frame.
      const cropSize = Math.min(vw, vh);
      const sx = Math.floor((vw - cropSize) / 2);
      const sy = Math.floor((vh - cropSize) / 2);
      const outSize = Math.min(cropSize, 640);

      let code = decodeRegion(ctx, video, sx, sy, cropSize, cropSize, outSize, outSize);

      // Fallback every 4th frame: scan full frame in case QR is off-center
      if (!code?.data && frameCountRef.current % 4 === 0 && vw !== vh) {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(vw, vh));
        const fw = Math.round(vw * scale);
        const fh = Math.round(vh * scale);
        code = decodeRegion(ctx, video, 0, 0, vw, vh, fw, fh);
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
