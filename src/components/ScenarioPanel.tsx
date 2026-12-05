'use client';

import { PREDEFINED_SCENARIOS } from '@/lib/scenarios';

interface ScenarioPanelProps {
  selected: string | null;
  customText: string;
  onSelect: (id: string | null) => void;
  onCustomChange: (text: string) => void;
}

/** Corner bracket decoration */
function CornerBrackets() {
  const size = '8px';
  const thickness = '1px';
  const color = 'var(--color-accent)';
  return (
    <>
      {/* Top-left */}
      <span style={{ position: 'absolute', top: 4, left: 4, width: size, height: size, borderTop: `${thickness} solid ${color}`, borderLeft: `${thickness} solid ${color}` }} />
      {/* Top-right */}
      <span style={{ position: 'absolute', top: 4, right: 4, width: size, height: size, borderTop: `${thickness} solid ${color}`, borderRight: `${thickness} solid ${color}` }} />
      {/* Bottom-left */}
      <span style={{ position: 'absolute', bottom: 4, left: 4, width: size, height: size, borderBottom: `${thickness} solid ${color}`, borderLeft: `${thickness} solid ${color}` }} />
      {/* Bottom-right */}
      <span style={{ position: 'absolute', bottom: 4, right: 4, width: size, height: size, borderBottom: `${thickness} solid ${color}`, borderRight: `${thickness} solid ${color}` }} />
    </>
  );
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
        className="w-full text-left px-3 py-2 rounded border font-mono text-xs transition-all relative"
        style={{
          background: isCustomActive ? 'rgba(0,212,255,0.08)' : 'var(--color-surface)',
          borderColor: isCustomActive ? 'var(--color-accent)' : '#1e3a5f',
          borderLeftWidth: isCustomActive ? '3px' : '1px',
          color: isCustomActive ? 'var(--color-accent)' : '#6b7280',
          boxShadow: isCustomActive ? 'inset 0 0 12px rgba(0,212,255,0.05)' : undefined,
        }}
      >
        ◈ ESCENARIO PERSONALIZADO
      </button>

      <div className="space-y-2">
        {PREDEFINED_SCENARIOS.map((scenario) => {
          const isScenSelected = selected === scenario.id;
          return (
            <button
              key={scenario.id}
              onClick={() => onSelect(scenario.id)}
              className="w-full text-left p-3 rounded border transition-all relative"
              style={{
                background: isScenSelected
                  ? 'rgba(0,212,255,0.08)'
                  : 'var(--color-surface)',
                borderColor: isScenSelected ? 'var(--color-accent)' : '#1e3a5f',
                borderLeftWidth: isScenSelected ? '3px' : '1px',
                boxShadow: isScenSelected ? 'inset 0 0 16px rgba(0,212,255,0.06)' : undefined,
              }}
            >
              {isScenSelected && <CornerBrackets />}
              {/* Classification badge */}
              <span
                className="absolute top-2 right-2 font-mono"
                style={{ fontSize: '0.5rem', color: '#f59e0b', letterSpacing: '0.08em', border: '1px solid #f59e0b44', padding: '1px 4px', borderRadius: '2px' }}
              >
                CLASIFICACIÓN: ULTRA
              </span>
              <div
                className="font-mono text-xs font-bold tracking-wider"
                style={{ color: isScenSelected ? 'var(--color-accent)' : 'white', paddingRight: '80px' }}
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

      {/* Terminal-style textarea */}
      <textarea
        className="w-full rounded border p-3 font-mono text-xs resize-y min-h-[100px]"
        style={{
          background: isCustomActive
            ? 'linear-gradient(0deg, #0a0f1a 0%, #0d1420 100%)'
            : 'var(--color-surface-2)',
          borderColor: isCustomActive ? 'var(--color-accent)' : '#1e3a5f',
          color: isCustomActive ? '#00d4ff' : '#6b7280',
          outline: 'none',
          caretColor: '#00d4ff',
          letterSpacing: isCustomActive ? '0.02em' : undefined,
          boxShadow: isCustomActive ? 'inset 0 0 20px rgba(0,212,255,0.04)' : undefined,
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
