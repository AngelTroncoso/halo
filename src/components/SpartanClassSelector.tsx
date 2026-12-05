'use client';
import { SPARTAN_CLASSES, type SpartanClass } from '@/lib/spartanClasses';

interface SpartanClassSelectorProps {
  selected: SpartanClass['id']
  onChange: (id: SpartanClass['id']) => void
}

const SILHOUETTE: Record<SpartanClass['id'], string> = {
  'spartan-ii': '⬡',
  'spartan-iii': '◈',
  'spartan-iv': '◉',
}

const STAT_LABELS: Array<{ key: keyof SpartanClass['stats']; label: string }> = [
  { key: 'shields', label: 'Escudos' },
  { key: 'mobility', label: 'Movilidad' },
  { key: 'strength', label: 'Fuerza' },
  { key: 'techAccess', label: 'Acceso Tec' },
]

export default function SpartanClassSelector({ selected, onChange }: SpartanClassSelectorProps) {
  return (
    <div>
      <div
        className="font-mono text-xs tracking-widest mb-3"
        style={{ color: '#00d4ff' }}
      >
        ◈ SELECCIONA TU CLASE SPARTAN
      </div>
      <div className="grid grid-cols-3 gap-2">
        {SPARTAN_CLASSES.map((sc) => {
          const isSelected = selected === sc.id
          return (
            <button
              key={sc.id}
              onClick={() => onChange(sc.id)}
              style={{
                background: isSelected ? `${sc.color}10` : '#0d1b2a',
                border: `1px solid ${isSelected ? sc.color : '#1e3a5f'}`,
                boxShadow: isSelected ? `0 0 10px ${sc.color}55, inset 0 0 8px ${sc.color}18` : undefined,
                borderRadius: '6px',
                padding: '10px 8px',
                cursor: 'pointer',
                textAlign: 'left',
                maxHeight: '180px',
                overflow: 'hidden',
                transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
              }}
            >
              {/* Silhouette + name */}
              <div className="flex items-center gap-1 mb-0.5">
                <span style={{ color: sc.color, fontSize: '0.8rem' }}>{SILHOUETTE[sc.id]}</span>
                <span
                  className="font-mono font-bold tracking-widest"
                  style={{ color: sc.color, fontSize: '0.65rem' }}
                >
                  {sc.name}
                </span>
              </div>

              {/* Codename */}
              <div
                className="font-mono tracking-widest"
                style={{ color: '#9ca3af', fontSize: '0.55rem', marginBottom: '4px' }}
              >
                {sc.codename}
              </div>

              {/* Description */}
              <div
                className="font-mono"
                style={{
                  color: '#6b7280',
                  fontSize: '0.55rem',
                  lineHeight: 1.4,
                  marginBottom: '6px',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {sc.description}
              </div>

              {/* Stat bars */}
              <div className="space-y-1">
                {STAT_LABELS.map(({ key, label }) => (
                  <div key={key} className="flex items-center gap-1">
                    <span
                      className="font-mono"
                      style={{ color: '#4b5563', fontSize: '0.5rem', width: '44px', flexShrink: 0 }}
                    >
                      {label}
                    </span>
                    <div className="flex gap-0.5" style={{ flex: 1 }}>
                      {Array.from({ length: 10 }).map((_, i) => (
                        <div
                          key={i}
                          style={{
                            flex: 1,
                            height: '3px',
                            borderRadius: '1px',
                            background: i < sc.stats[key] ? sc.color : '#1e3a5f',
                            opacity: i < sc.stats[key] ? 1 : 0.4,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
