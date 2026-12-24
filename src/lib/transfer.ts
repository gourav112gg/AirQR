// AirQR optical transfer pipeline: file bytes -> BC-UR fountain-coded QR frames, and back.
// BC-UR is the same fountain-code (Luby Transform) scheme used by air-gapped hardware
// wallets (Keystone, Passport) to move data via animated QR with no network at all.

import { UR, UREncoder, URDecoder } from "@ngraveio/bc-ur";
import { Buffer } from "buffer";
import { sha256Hex } from "./crypto";

export interface FilePayloadMeta {
  name: string;
  mime: string;
  size: number;
  checksum: string;
  compressed?: boolean;
}

async function gzipCompress(data: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const cs = new CompressionStream("gzip");
    const writer = cs.writable.getWriter();
    await writer.write(data.slice().buffer as ArrayBuffer);
    await writer.close();
    const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return compressed.length < data.length ? compressed : null;
  } catch {
    return null;
  }
}

async function gzipDecompress(data: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream("gzip");
  const writer = ds.writable.getWriter();
  await writer.write(data.slice().buffer as ArrayBuffer);
  await writer.close();
  return new Uint8Array(await new Response(ds.readable).arrayBuffer());
}

// Wire format: 4-byte header length, JSON metadata, then payload bytes (optionally gzipped).
// Encoded as a single CBOR-friendly Buffer for the UR encoder.
export async function buildPayload(file: File): Promise<Buffer> {
  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const checksum = await sha256Hex(rawBytes);
  const compressedBytes = await gzipCompress(rawBytes);
  const bodyBytes = compressedBytes ?? rawBytes;

  const meta: FilePayloadMeta = {
    name: file.name,
    mime: file.type || "application/octet-stream",
    size: rawBytes.length,
    checksum,
    compressed: Boolean(compressedBytes),
  };
  const headerJson = JSON.stringify(meta);
  const headerBytes = new TextEncoder().encode(headerJson);
  const headerLen = new Uint8Array(4);
  new DataView(headerLen.buffer).setUint32(0, headerBytes.length, false);

  const combined = new Uint8Array(4 + headerBytes.length + bodyBytes.length);
  combined.set(headerLen, 0);
  combined.set(headerBytes, 4);
  combined.set(bodyBytes, 4 + headerBytes.length);

  return Buffer.from(combined);
}

export async function unpackPayload(buf: Buffer): Promise<{ meta: FilePayloadMeta; bytes: Uint8Array }> {
  const headerLen = buf.readUInt32BE(0);
  const headerBytes = buf.subarray(4, 4 + headerLen);
  const meta: FilePayloadMeta = JSON.parse(new TextDecoder().decode(headerBytes));
  const rawBody = new Uint8Array(buf.subarray(4 + headerLen));
  const bytes = meta.compressed ? await gzipDecompress(rawBody) : rawBody;
  return { meta, bytes };
}

export interface EncoderHandle {
  nextPart: () => string;
  fragmentsLength: number;
}

// maxFragmentLength ~ bytes of the raw payload per QR fragment before UR/bytewords encoding.
// Scales with payload size so files up to 5 MB transfer in a practical number of frames.
export function createEncoder(payload: Buffer, maxFragmentLength?: number): EncoderHandle {
  const n = payload.length;
  const len =
    maxFragmentLength ??
    (n < 2_000 ? 70 : n < 20_000 ? 110 : n < 100_000 ? 160 : n < 500_000 ? 240 : 350);
  const ur = UR.fromBuffer(payload);
  const encoder = new UREncoder(ur, len, 0);
  return {
    nextPart: () => encoder.nextPart(),
    fragmentsLength: encoder.fragmentsLength,
  };
}

export interface DecodeProgress {
  percent: number;
  isComplete: boolean;
  accepted: boolean;
}

export class TransferDecoder {
  private decoder = new URDecoder();

  receive(qrText: string): DecodeProgress {
    let accepted = false;
    try {
      accepted = this.decoder.receivePart(qrText);
    } catch {
      // Ignore malformed/unrelated QR content (e.g. a stray QR in frame) — keep waiting.
    }
    return {
      percent: Math.round((this.decoder.estimatedPercentComplete() || 0) * 100),
      isComplete: this.decoder.isComplete() && this.decoder.isSuccess(),
      accepted,
    };
  }

  isComplete(): boolean {
    return this.decoder.isComplete() && this.decoder.isSuccess();
  }

  async finalize(): Promise<{ meta: FilePayloadMeta; bytes: Uint8Array } | null> {
    if (!this.isComplete()) return null;
    const ur = this.decoder.resultUR();
    const buf = ur.decodeCBOR();
    return unpackPayload(buf);
  }
}

export async function verifyChecksum(meta: FilePayloadMeta, bytes: Uint8Array): Promise<boolean> {
  const actual = await sha256Hex(bytes);
  return actual === meta.checksum;
}
