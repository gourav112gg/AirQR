# AirQR — Offline Optical File Transfer Protocol

AirQR enables zero-network, air-gapped file transfers between devices using animated QR streams and live camera sampling. Powered by fountain coding (**BC-UR / Luby Transform**)—the same rateless encoding scheme utilized by hardware crypto wallets—AirQR streams file fragments optically without relying on Wi-Fi, Bluetooth, cellular data, or servers.

---

## Key Features

- **Installable Progressive Web App (PWA)**: Full Android/Chrome native prompt installability and iOS standalone app shell caching with `#0A0A0B` dark theme integration.
- **True Air-Gap Security**: Zero network requests. 100% in-browser processing.
- **Fountain Coding (BC-UR)**: Continuous rateless QR frame loop. Drops or missed frames don't break the transfer—the receiver reconstructs the payload once enough unique fragments are captured.
- **Live Camera Scanning**: High-frequency canvas sampling (~15 FPS throttling) with real-time feedback and percentage complete tracking.
- **SHA-256 Checksum Verification**: Integrated Web Crypto API checksum generation to verify file integrity prior to client-side saving.
- **Modern Apple-Inspired UI**: Responsive dark theme built with Tailwind CSS, React 19, and Framer Motion spring physics.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | React 19, React Router v7 |
| **Build System** | Vite 8 |
| **Styling & Motion** | Tailwind CSS 3.4, Framer Motion |
| **Encoding / Decoding** | `@ngraveio/bc-ur`, `qrcode`, `jsqr` |
| **Crypto & Polyfills** | Native Web Crypto API, Buffer polyfills |

---

## Documentation

- 📄 [ARCHITECTURE.md](file:///c:/Users/WELCOME%20JI/Desktop/AirQR/ARCHITECTURE.md) — Technical pipeline specification, wire format, and optical transfer mechanics.
- 📄 [GUIDE.md](file:///c:/Users/WELCOME%20JI/Desktop/AirQR/GUIDE.md) — Usage guide, camera alignment, frame rate tuning, and optical transfer troubleshooting.

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation & Local Server

```bash
# Clone repository
git clone https://github.com/gourav112gg/AirQR.git
cd AirQR

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5173/` in your browser.

> **Note on Camera Permissions**: Browsers require a secure context (`localhost` or `https://`) to access `navigator.mediaDevices.getUserMedia`.

---

## Build for Production

```bash
npm run build
```

The output in `dist/` is completely static and can be hosted on GitHub Pages, Vercel, or any static web host with zero backend configuration.
