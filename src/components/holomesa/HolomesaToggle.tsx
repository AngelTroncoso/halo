'use client';

interface HolomesaToggleProps {
  show3D: boolean;
  onToggle: (val: boolean) => void;
}

export default function HolomesaToggle({ show3D, onToggle }: HolomesaToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-gray-900 border border-cyan-900 rounded p-1">
      <button
        onClick={() => onToggle(false)}
        className={`px-3 py-1.5 rounded text-xs font-mono font-bold tracking-widest transition-all ${
          !show3D
            ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(0,212,255,0.5)]'
            : 'text-gray-400 hover:text-cyan-400'
        }`}
      >
        ⬛ HUD TABLE
      </button>
      <button
        onClick={() => onToggle(true)}
        className={`px-3 py-1.5 rounded text-xs font-mono font-bold tracking-widest transition-all ${
          show3D
            ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(0,212,255,0.5)]'
            : 'text-gray-400 hover:text-cyan-400'
        }`}
      >
        🔮 3D COMBAT SIM
      </button>
    </div>
  );
}
