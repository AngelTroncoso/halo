'use client';

import { AVAILABLE_MODELS } from '@/lib/models';

interface ModelSelectorProps {
  selected: string[];
  onChange: (ids: string[]) => void;
}

const SQUAD_PRESETS: { label: string; ids: string[] }[] = [
  {
    label: '⚡ SPEED SQUAD',
    ids: [
      'openai/gpt-4o-mini',
      'google/gemini-2.5-flash',
      'meta-llama/llama-3.1-8b-instruct',
    ],
  },
  {
    label: '🧠 HEAVY REASONING',
    ids: [
      'anthropic/claude-sonnet-4',
      'openai/gpt-4o',
      'google/gemini-2.5-pro-preview',
    ],
  },
  {
    label: '💰 LOW COST',
    ids: [
      'nvidia/nemotron-3-ultra-550b-a55b:free',
      'meta-llama/llama-3.1-8b-instruct',
      'mistralai/mistral-nemo',
    ],
  },
  {
    label: '🏆 TOP FRONTIER',
    ids: [
      'anthropic/claude-sonnet-4',
      'openai/gpt-4o',
      'google/gemini-2.5-pro-preview',
      'deepseek/deepseek-r1',
    ],
  },
];

/** Colored dot per provider */
function providerDot(provider: string): string {
  switch (provider) {
    case 'OpenAI':     return '#4ade80';   // green
    case 'Anthropic':  return '#fb923c';   // orange
    case 'Google':     return '#60a5fa';   // blue
    case 'Meta':       return '#a78bfa';   // purple
    case 'Mistral':    return '#f87171';   // red
    case 'DeepSeek':   return '#00d4ff';   // cyan
    case 'Qwen':       return '#fde047';   // yellow
    case 'Cohere':     return '#f472b6';   // pink
    case 'NVIDIA':     return '#a3e635';   // lime
    default:           return '#9ca3af';   // gray
  }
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

  function applyPreset(ids: string[]) {
    onChange(ids.slice(0, 6));
  }

  let countColor = '#ef4444';
  if (count >= 2) countColor = '#4ade80';
  else if (count === 1) countColor = '#f59e0b';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm tracking-widest" style={{ color: 'var(--color-accent)' }}>
          SELECCIONAR UNIDADES
        </h2>
        <span className="font-mono text-sm" style={{ color: countColor }}>
          {count} / 6 UNIDADES SELECCIONADAS
        </span>
      </div>

      {/* Squad presets */}
      <div>
        <div className="font-mono text-xs mb-2" style={{ color: '#6b7280' }}>
          PREAJUSTES DE ESCUADRÓN
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {SQUAD_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset.ids)}
              className="text-left px-2 py-1.5 rounded border text-xs font-mono transition-all hover:opacity-80"
              style={{
                background: 'rgba(0,212,255,0.05)',
                borderColor: '#1e3a5f',
                color: 'var(--color-accent)',
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {count >= 6 && (
        <div
          className="text-xs font-mono px-2 py-1 rounded border"
          style={{ color: 'var(--color-warn)', borderColor: 'var(--color-warn)', background: 'rgba(245,158,11,0.1)' }}
        >
          MÁX. 6 UNIDADES
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {AVAILABLE_MODELS.map((model) => {
          const isSelected = selected.includes(model.id);
          const isDisabled = !isSelected && count >= 6;
          const dot = providerDot(model.provider);
          return (
            <button
              key={model.id}
              onClick={() => toggle(model.id)}
              disabled={isDisabled}
              className={`text-left p-2 rounded transition-all relative overflow-hidden ${
                isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:opacity-90'
              }`}
              style={{
                background: isSelected
                  ? 'linear-gradient(90deg, rgba(0,212,255,0.08) 0%, transparent 100%)'
                  : 'var(--color-surface)',
                borderLeft: isSelected ? '3px solid var(--color-accent)' : '3px solid #1e3a5f',
                border: isSelected ? '1px solid var(--color-accent)' : '1px solid #1e3a5f',
                borderLeftWidth: '3px',
              }}
            >
              {/* Provider dot badge */}
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ background: dot, boxShadow: `0 0 4px ${dot}` }}
              />

              <div
                className="font-mono text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--color-accent)', paddingRight: '14px' }}
              >
                {model.callsign}
              </div>
              <div className="text-xs mt-0.5" style={{ color: '#6b7280' }}>
                {model.provider}
              </div>
              <div className="text-xs mt-0.5 truncate" style={{ color: '#4b5563', maxWidth: '100%' }}>
                {model.id}
              </div>
              {isSelected && (
                <div
                  className="font-mono text-xs mt-1"
                  style={{ color: '#4ade80', fontSize: '0.6rem', letterSpacing: '0.08em' }}
                >
                  ◉ ENLACE ACTIVO
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
