'use client';

interface AudioToggleProps {
  enabled: boolean;
  onToggle: (v: boolean) => void;
}

export default function AudioToggle({ enabled, onToggle }: AudioToggleProps) {
  return (
    <button
      onClick={() => onToggle(!enabled)}
      title={enabled ? 'Silenciar audio UNSC' : 'Activar audio UNSC'}
      className="font-mono text-xs px-2 py-1.5 rounded border hover:opacity-80 transition-opacity"
      style={{
        borderColor: enabled ? '#00d4ff' : '#1e3a5f',
        color: enabled ? '#00d4ff' : '#4b5563',
        background: enabled ? 'rgba(0,212,255,0.08)' : 'transparent',
      }}
    >
      {enabled ? '🔊 AUDIO' : '🔇 AUDIO'}
    </button>
  );
}
