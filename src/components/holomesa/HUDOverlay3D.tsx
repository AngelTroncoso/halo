'use client';
import { Html } from '@react-three/drei';

interface HUDOverlay3DProps {
  modelName: string;
  currentWave: number;
  ttftMs: number | null;
  totalMs: number | null;
  spartanIndex: number | null;
  linkStatus: string | null;
  showAlert: boolean;
  waveCompleteMsg: string | null;
}

export default function HUDOverlay3D({
  modelName,
  currentWave,
  ttftMs,
  totalMs,
  spartanIndex,
  linkStatus,
  showAlert,
  waveCompleteMsg,
}: HUDOverlay3DProps) {
  const statusColor =
    linkStatus === 'ONLINE' ? '#00ff88' :
    linkStatus === 'DEGRADED' ? '#f59e0b' :
    linkStatus === 'RATE_LIMITED' ? '#f59e0b' :
    linkStatus === 'TIMEOUT' || linkStatus === 'MIA' ? '#ef4444' :
    '#00d4ff';

  return (
    <>
      {/* Floating label above Spartan */}
      <Html position={[0, 3.8, 4]} center distanceFactor={8}>
        <div style={{
          pointerEvents: 'none',
          fontFamily: 'monospace',
          textAlign: 'center',
          color: '#00d4ff',
          textShadow: '0 0 8px #00d4ff',
          fontSize: 11,
          letterSpacing: 2,
          whiteSpace: 'nowrap',
        }}>
          <div style={{ fontSize: 9, color: '#3b82f6', marginBottom: 2 }}>◆ ACTIVE UNIT</div>
          <div style={{ fontWeight: 'bold', fontSize: 12 }}>{modelName || '—'}</div>
          {currentWave > 0 && (
            <div style={{ fontSize: 9, color: '#f59e0b', marginTop: 2 }}>
              WAVE {currentWave}/3
            </div>
          )}
        </div>
      </Html>

      {/* Metrics panel — screen-space top-left */}
      <Html fullscreen>
        <div style={{
          position: 'absolute',
          top: 12,
          left: 12,
          pointerEvents: 'none',
          fontFamily: 'monospace',
          fontSize: 10,
          color: '#00d4ff',
          background: 'rgba(10,15,26,0.8)',
          border: '1px solid #00d4ff44',
          borderRadius: 4,
          padding: '8px 12px',
          lineHeight: 1.8,
          minWidth: 160,
        }}>
          <div style={{ color: '#3b82f6', letterSpacing: 2, fontSize: 9, marginBottom: 4 }}>◈ UNIT TELEMETRY</div>
          <div>TTFT: <span style={{ color: '#00ff88' }}>{ttftMs !== null ? `${ttftMs}ms` : '—'}</span></div>
          <div>TOTAL: <span style={{ color: '#00ff88' }}>{totalMs !== null ? `${(totalMs / 1000).toFixed(2)}s` : '—'}</span></div>
          <div>SI: <span style={{ color: '#f59e0b' }}>{spartanIndex !== null ? spartanIndex.toFixed(1) : '—'}</span></div>
          <div>LINK: <span style={{ color: statusColor }}>{linkStatus ?? 'STANDBY'}</span></div>
        </div>

        {/* Alert banner */}
        {showAlert && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            fontFamily: 'monospace',
            fontSize: 14,
            fontWeight: 'bold',
            color: '#ef4444',
            textShadow: '0 0 12px #ef4444',
            background: 'rgba(60,0,0,0.75)',
            border: '2px solid #ef4444',
            borderRadius: 4,
            padding: '10px 20px',
            letterSpacing: 3,
            animation: 'pulse 0.5s ease-in-out infinite',
          }}>
            ⚠ TACTICAL HALLUCINATION DETECTED
          </div>
        )}

        {/* Wave complete banner */}
        {waveCompleteMsg && (
          <div style={{
            position: 'absolute',
            bottom: 60,
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            fontFamily: 'monospace',
            fontSize: 13,
            fontWeight: 'bold',
            color: '#00d4ff',
            textShadow: '0 0 10px #00d4ff',
            background: 'rgba(0,20,40,0.85)',
            border: '1px solid #00d4ff',
            borderRadius: 4,
            padding: '8px 24px',
            letterSpacing: 2,
          }}>
            {waveCompleteMsg}
          </div>
        )}
      </Html>
    </>
  );
}
