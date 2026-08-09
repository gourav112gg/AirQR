import { Link } from "react-router-dom";

export default function Header({ showStatus = true }: { showStatus?: boolean }) {
  return (
    <header className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-obsidian-800">
      <Link to="/" className="text-xl font-extrabold tracking-tight text-white">
        AirQR
      </Link>
      {showStatus && (
        <div className="flex items-center gap-2 text-xs font-mono text-obsidian-400">
          <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-glow" />
          No network active
        </div>
      )}
    </header>
  );
}
