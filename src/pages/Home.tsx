import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "../components/Header";

const spring = { type: "spring" as const, bounce: 0, duration: 0.4 };

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white"
        >
          AirQR
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: 0.05 }}
          className="text-obsidian-400 max-w-md"
        >
          No WiFi. No Bluetooth. No cloud. Just your camera.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: 0.1 }}
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl"
        >
          <Link
            to="/send"
            className="settle group flex flex-col items-center justify-center gap-3 rounded-2xl border border-obsidian-700 bg-obsidian-900 hover:bg-obsidian-800 hover:border-accent/40 py-14 px-8 active:scale-[0.98]"
          >
            <UploadIcon />
            <span className="font-semibold text-white">Send a file</span>
          </Link>
          <Link
            to="/receive"
            className="settle group flex flex-col items-center justify-center gap-3 rounded-2xl border border-obsidian-700 bg-obsidian-900 hover:bg-obsidian-800 hover:border-accent/40 py-14 px-8 active:scale-[0.98]"
          >
            <CameraIcon />
            <span className="font-semibold text-white">Receive a file</span>
          </Link>
        </motion.div>
      </main>
      <footer className="flex items-center justify-between px-6 sm:px-10 py-5 text-xs text-obsidian-400 border-t border-obsidian-800">
        <span>&copy; 2026 AirQR Protocol</span>
        <Link to="/how-it-works" className="hover:text-white settle">
          How it works
        </Link>
      </footer>
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-obsidian-400 group-hover:text-accent settle">
      <path d="M12 16V4M12 4l-4 4M12 4l4 4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-obsidian-400 group-hover:text-accent settle">
      <circle cx="12" cy="13" r="4" />
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" strokeLinejoin="round" />
    </svg>
  );
}
