'use client';

import { PREDEFINED_SCENARIOS } from '@/lib/scenarios';

interface ScenarioPanelProps {
  selected: string | null;
  customText: string;
  onSelect: (id: string | null) => void;
  onCustomChange: (text: string) => void;
}

export default function ScenarioPanel({ selected, customText, onSelect, onCustomChange }: ScenarioPanelProps) {
  const isCustomActive = selected === null;

  const textareaValue = selected
    ? (PREDEFINED_SCENARIOS.find((s) => s.id === selected)?.prompt ?? '')
    : customText;

  return (
    <div className="space-y-3">
      <h2 className="font-mono text-sm tracking-widest" style={{ color: 'var(--color-accent)' }}>
        SELECCIONAR MISIÓN
      </h2>

      <button
        onClick={() => onSelect(null)}
        className={`w-full text-left px-3 py-2 rounded border font-mono text-xs transition-all`}
        style={{
          background: isCustomActive ? 'rgba(0,212,255,0.08)' : 'var(--color-surface)',
          borderColor: isCustomActive ? 'var(--color-accent)' : '#1e3a5f',
          color: isCustomActive ? 'var(--color-accent)' : '#6b7280',
        }}
      >
        ◈ ESCENARIO PERSONALIZADO
      </button>

      <div className="space-y-2">
        {PREDEFINED_SCENARIOS.map((scenario) => {
          const isSelected = selected === scenario.id;
          return (
            <button
              key={scenario.id}
              onClick={() => onSelect(scenario.id)}
              className="w-full text-left p-3 rounded border transition-all"
              style={{
                background: isSelected ? 'rgba(0,212,255,0.08)' : 'var(--color-surface)',
                borderColor: isSelected ? 'var(--color-accent)' : '#1e3a5f',
              }}
            >
              <div
                className="font-mono text-xs font-bold"
                style={{ color: isSelected ? 'var(--color-accent)' : 'white' }}
              >
                {scenario.name}
              </div>
              <div className="text-xs mt-1" style={{ color: '#9ca3af' }}>
                {scenario.description}
              </div>
            </button>
          );
        })}
      </div>

      <textarea
        className="w-full rounded border p-3 font-mono text-xs resize-y min-h-[100px]"
        style={{
          background: 'var(--color-surface-2)',
          borderColor: isCustomActive ? 'var(--color-accent)' : '#1e3a5f',
          color: isCustomActive ? 'white' : '#6b7280',
          outline: 'none',
        }}
        placeholder="INGRESA ESCENARIO TÁCTICO PERSONALIZADO..."
        value={textareaValue}
        readOnly={!isCustomActive}
        onChange={(e) => {
          if (isCustomActive) onCustomChange(e.target.value);
        }}
      />
    </div>
  );
}
