import { Link } from "react-router-dom";

const steps = [
  { label: "Source File", icon: "file" },
  { label: "Optical Stream", icon: "qr", highlight: true },
  { label: "Receiver", icon: "camera" },
  { label: "Rebuilt File", icon: "check" },
];

export default function HowItWorks() {
  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-14 bg-obsidian-950">
      <Link to="/" className="text-xs text-obsidian-400 hover:text-white settle inline-flex items-center gap-1.5 mb-10">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to Home
      </Link>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-white text-center tracking-tight">
        The Magic Behind AirQR
      </h1>
      <p className="text-obsidian-400 text-center mt-3 max-w-xl">
        Transferring files seamlessly over optical channels without relying on Wi-Fi or Bluetooth.
      </p>

      <div className="mt-10 w-full max-w-3xl rounded-2xl border border-obsidian-700 bg-obsidian-900 p-10">
        <div className="flex items-center justify-between">
          {steps.map((step, i) => (
            <div key={step.label} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-3">
                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center border ${
                    step.highlight ? "bg-white border-white" : "bg-obsidian-800 border-obsidian-700"
                  }`}
                >
                  <StepIcon name={step.icon} highlight={!!step.highlight} />
                </div>
                <span className={`text-sm font-semibold text-center ${step.highlight ? "text-accent" : "text-white"}`}>
                  {step.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-px border-t border-dashed border-obsidian-700 mx-3 relative top-[-24px]" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent/30 bg-accent/5 text-xs font-mono text-accent">
        Fountain Coding (Luby Transform)
      </div>

      <p className="mt-6 max-w-2xl text-center text-obsidian-400 leading-relaxed">
        AirQR splits your file into many tiny pieces and displays them in a continuous loop of QR
        codes. Your camera acts as a funnel, catching these pieces as they stream by. It
        reconstructs the original file once it has collected enough unique fragments — even if it
        misses a few frames along the way.
      </p>
    </div>
  );
}

function StepIcon({ name, highlight }: { name: string; highlight: boolean }) {
  const color = highlight ? "#0A0A0B" : "#52525B";
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.6 };
  if (name === "file")
    return (
      <svg {...common}>
        <path d="M6 2h9l5 5v15a1 1 0 01-1 1H6a1 1 0 01-1-1V3a1 1 0 011-1z" />
      </svg>
    );
  if (name === "qr")
    return (
      <svg {...common}>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <rect x="14" y="14" width="3" height="3" />
        <rect x="18" y="18" width="3" height="3" />
      </svg>
    );
  if (name === "camera")
    return (
      <svg {...common}>
        <circle cx="12" cy="13" r="4" />
        <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="3" y="3" width="18" height="18" rx="2" />
    </svg>
  );
}
