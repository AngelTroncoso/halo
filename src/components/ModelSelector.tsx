'use client';

import { AVAILABLE_MODELS } from '@/lib/models';

interface ModelSelectorProps {
  selected: string[];
  onChange: (ids: string[]) => void;
}

export default function ModelSelector({ selected, onChange }: ModelSelectorProps) {
  const count = selected.length;

  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      if (count >= 6) return;
      onChange([...selected, id]);
    }
  }

  let countColor = 'text-red-500';
  if (count >= 2) countColor = 'text-green-400';
  else if (count === 1) countColor = 'text-amber-400';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm tracking-widest" style={{ color: 'var(--color-accent)' }}>
          SELECT UNITS
        </h2>
        <span className={`font-mono text-sm ${countColor}`}>
          {count} / 6 UNITS SELECTED
        </span>
      </div>

      {count >= 6 && (
        <div
          className="text-xs font-mono px-2 py-1 rounded border"
          style={{ color: 'var(--color-warn)', borderColor: 'var(--color-warn)', background: 'rgba(245,158,11,0.1)' }}
        >
          MAX 6 UNITS
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {AVAILABLE_MODELS.map((model) => {
          const isSelected = selected.includes(model.id);
          const isDisabled = !isSelected && count >= 6;
          return (
            <button
              key={model.id}
              onClick={() => toggle(model.id)}
              disabled={isDisabled}
              className={`text-left p-2 rounded border transition-all relative ${
                isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:opacity-90'
              }`}
              style={{
                background: isSelected ? 'rgba(0,212,255,0.08)' : 'var(--color-surface)',
                borderColor: isSelected ? 'var(--color-accent)' : '#1e3a5f',
              }}
            >
              {isSelected && (
                <span
                  className="absolute top-1 right-1 text-xs font-mono rounded-full w-4 h-4 flex items-center justify-center"
                  style={{ background: 'var(--color-accent)', color: '#000' }}
                >
                  ✓
                </span>
              )}
              <div className="font-mono text-xs" style={{ color: 'var(--color-accent)' }}>
                {model.callsign}
              </div>
              <div className="text-xs mt-0.5" style={{ color: '#6b7280' }}>
                {model.provider}
              </div>
              <div className="text-xs mt-0.5 truncate" style={{ color: '#4b5563', maxWidth: '100%' }}>
                {model.id}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
