# AirQR Architecture & Protocol Specification

AirQR is an optical data transfer protocol designed to move arbitrary binary payloads between air-gapped devices via animated 2D matrix symbols (QR codes) and optical sensors (cameras).

---

## 1. System Pipeline

```
+------------------+     1. Metadata & Checksum     +----------------------+
|   Source File    | -----------------------------> |   Binary Payload     |
+------------------+                                +----------------------+
                                                               |
                                                               v 2. BC-UR Fountain Code
                                                    +----------------------+
                                                    |  UR Fountain Encoder |
                                                    +----------------------+
                                                               |
                                                               v 3. Canvas Rendering
+------------------+     5. SHA-256 Checksum        +----------------------+
|  Rebuilt File    | <----------------------------- |  Animated QR Stream  |
+------------------+                                +----------------------+
         ^                                                     |
         | 4. Fountain Reconstruction                          v
+------------------+     Throttled Frame Sampling   +----------------------+
|    UR Decoder    | <----------------------------- |   Camera Scanner     |
+------------------+                                +----------------------+
```

---

## 2. Wire Format

To preserve metadata across optical transmission, files are wrapped into a binary buffer prior to BC-UR encoding:

```
+-------------------+--------------------+------------------------+
| Length (4 Bytes)  | JSON Metadata      | Raw File Payload       |
| Big-Endian Uint32 | Header Bytes       | Binary Contents        |
+-------------------+--------------------+------------------------+
```

### Metadata Structure
```typescript
export interface FilePayloadMeta {
  name: string;      // Original filename
  mime: string;      // MIME type (e.g. application/pdf)
  size: number;      // Total payload size in bytes
  checksum: string;  // Hex-encoded SHA-256 hash
}
```

---

## 3. Fountain Coding (Luby Transform / BC-UR)

AirQR leverages **Blockchain Commons Uniform Resources (BC-UR)** fountain coding (`@ngraveio/bc-ur`). 

### Key Characteristics:
1. **Rateless Loop**: The encoder generates an endless sequence of XOR-combined payload fragments.
2. **Order Independence**: Fragments can be received in any order.
3. **Loss Tolerance**: Dropped frames caused by motion blur, lighting changes, or camera refocusing do not break transmission. Once the receiver collects $(N + \epsilon)$ unique fragments, decoding succeeds.

---

## 4. Optical Scanner Mechanics

The receiver component (`CameraScanner.tsx`) manages live camera capture:
- **Throttled Sampling**: Video frames are drawn to an off-screen canvas at ~15 FPS (`66ms` interval) to maximize battery efficiency and scanner stability.
- **In-Browser Decoding**: `jsQR` inspects pixel image data locally. No image data or frames are transmitted off-device.
