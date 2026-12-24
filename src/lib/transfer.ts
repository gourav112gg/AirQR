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
}

// Wire format: a small JSON header, a null separator, then raw file bytes.
// Encoded as a single CBOR-friendly Buffer for the UR encoder.
export async function buildPayload(file: File): Promise<Buffer> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const checksum = await sha256Hex(bytes);
  const meta: FilePayloadMeta = {
    name: file.name,
    mime: file.type || "application/octet-stream",
    size: bytes.length,
    checksum,
  };
  const headerJson = JSON.stringify(meta);
  const headerBytes = new TextEncoder().encode(headerJson);
  const headerLen = new Uint8Array(4);
  new DataView(headerLen.buffer).setUint32(0, headerBytes.length, false);

  const combined = new Uint8Array(4 + headerBytes.length + bytes.length);
  combined.set(headerLen, 0);
  combined.set(headerBytes, 4);
  combined.set(bytes, 4 + headerBytes.length);

  return Buffer.from(combined);
}

export function unpackPayload(buf: Buffer): { meta: FilePayloadMeta; bytes: Uint8Array } {
  const headerLen = buf.readUInt32BE(0);
  const headerBytes = buf.subarray(4, 4 + headerLen);
  const meta: FilePayloadMeta = JSON.parse(new TextDecoder().decode(headerBytes));
  const bytes = new Uint8Array(buf.subarray(4 + headerLen));
  return { meta, bytes };
}

export interface EncoderHandle {
  nextPart: () => string;
  fragmentsLength: number;
}

// maxFragmentLength ~ bytes of the raw payload per QR fragment before UR/bytewords encoding.
// Smaller = more frames but each renders/scans faster on low-end cameras.
export function createEncoder(payload: Buffer, maxFragmentLength?: number): EncoderHandle {
  const len = maxFragmentLength ?? (payload.length < 2000 ? 70 : payload.length < 20000 ? 100 : 130);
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
}

export class TransferDecoder {
  private decoder = new URDecoder();

  receive(qrText: string): DecodeProgress {
    try {
      this.decoder.receivePart(qrText);
    } catch {
      // Ignore malformed/unrelated QR content (e.g. a stray QR in frame) — keep waiting.
    }
    return {
      percent: Math.round((this.decoder.estimatedPercentComplete() || 0) * 100),
      isComplete: this.decoder.isComplete() && this.decoder.isSuccess(),
    };
  }

  isComplete(): boolean {
    return this.decoder.isComplete() && this.decoder.isSuccess();
  }

  finalize(): { meta: FilePayloadMeta; bytes: Uint8Array } | null {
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
