'use client';

import { useState, useEffect } from 'react';

const TOUR_STORAGE_KEY = 'spartan_tour_seen';

interface Step {
  icon: string;
  title: string;
  description: string;
  extra?: React.ReactNode;
  cta?: { label: string; href: string };
}

const STEPS: Step[] = [
  {
    icon: '🔑',
    title: 'AUTORIZACIÓN DE ACCESO',
    description:
      'Haz clic en "🔑 API KEY" en la cabecera e ingresa tu clave de OpenRouter (sk-or-...). Se guarda solo en tu sesión — nunca en servidores ni código. Sin clave, no hay uplink táctico.',
    cta: { label: 'IR A OPENROUTER →', href: 'https://openrouter.ai/keys' },
  },
  {
    icon: '⚔️',
    title: 'SELECCIONAR UNIDADES Y MISIÓN',
    description:
      'Elige entre 2 y 6 modelos de IA del panel izquierdo (o usa un preset de escuadrón). Selecciona un escenario de combate o escribe uno personalizado. Pulsa "EJECUTAR MISIÓN" para lanzar el benchmark en paralelo con streaming en tiempo real.',
    extra: (
      <div className="flex items-center gap-2 mt-3 justify-center flex-wrap">
        {['⚡ SPEED', '⬛ STEALTH', '💰 BUDGET', '🏆 ELITE'].map((label) => (
          <span
            key={label}
            className="font-mono text-xs px-2 py-1 rounded border"
            style={{ borderColor: '#1e3a5f', color: '#9ca3af', background: 'rgba(0,212,255,0.05)' }}
          >
            {label}
          </span>
        ))}
      </div>
    ),
  },
  {
    icon: '🤖',
    title: 'ANÁLISIS DE CORTANA',
    description:
      'Al completar la misión, revisa las métricas reales de cada modelo: latencia, TTFT, tokens, costo y Spartan Index. Pulsa "🤖 CORTANA ANALYSIS" para obtener una auditoría táctica IA que compara todas las respuestas y corona al MVP.',
    extra: (
      <div
        className="mt-3 font-mono text-xs rounded border px-3 py-2 text-center"
        style={{ borderColor: '#00d4ff', color: '#00d4ff', background: 'rgba(0,212,255,0.05)' }}
      >
        SI = Calidad×0.4 + Velocidad×0.35 + Eficiencia×0.25
      </div>
    ),
  },
];

export default function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(true); // start true to avoid SSR mismatch

  useEffect(() => {
    const alreadySeen = localStorage.getItem(TOUR_STORAGE_KEY) === 'true';
    setSeen(alreadySeen);
    if (!alreadySeen) {
      const timer = setTimeout(() => setOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  function closeTour() {
    setOpen(false);
    setSeen(true);
    localStorage.setItem(TOUR_STORAGE_KEY, 'true');
  }

  function openTour() {
    setStep(0);
    setOpen(true);
  }

  function next() {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      closeTour();
    }
  }

  function prev() {
    if (step > 0) setStep((s) => s - 1);
  }

  const currentStep = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <>
      {/* FAB */}
      <div className="fixed bottom-6 right-6 z-50">
        {!seen && (
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{
              background: '#00d4ff',
              opacity: 0.75,
              width: '3.5rem',
              height: '3.5rem',
            }}
          />
        )}
        <button
          onClick={openTour}
          aria-label="Abrir guía de inicio"
          className="relative rounded-full font-mono font-bold flex items-center justify-center transition-all hover:scale-110"
          style={{
            width: '3.5rem',
            height: '3.5rem',
            background: '#00d4ff',
            color: '#000',
            boxShadow: '0 0 20px rgba(0,212,255,0.6), 0 4px 12px rgba(0,0,0,0.4)',
            fontSize: '1.1rem',
            letterSpacing: '0.05em',
          }}
        >
          ?
        </button>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.75)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeTour();
          }}
        >
          <div
            className="w-full max-w-md rounded"
            style={{
              background: '#0d1b2a',
              border: '1px solid #00d4ff',
              boxShadow: '0 0 30px rgba(0,212,255,0.2)',
            }}
          >
            {/* Progress bar */}
            <div style={{ height: '3px', background: '#1e3a5f', borderRadius: '2px 2px 0 0', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${progress}%`,
                  background: '#00d4ff',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>

            <div className="p-6">
              {/* Step indicator */}
              <div className="flex items-center justify-between mb-5">
                <span
                  className="font-mono text-xs tracking-widest"
                  style={{ color: '#6b7280' }}
                >
                  PASO {step + 1} / {STEPS.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {STEPS.map((_, i) => (
                    <span
                      key={i}
                      className="rounded-full"
                      style={{
                        width: '8px',
                        height: '8px',
                        background: i === step ? '#00d4ff' : 'transparent',
                        border: i === step ? 'none' : '1px solid #4b5563',
                        display: 'inline-block',
                      }}
                    />
                  ))}
                </div>
                <button
                  onClick={closeTour}
                  className="font-mono text-xs hover:opacity-70 transition-opacity"
                  style={{ color: '#6b7280' }}
                  aria-label="Cerrar guía"
                >
                  ✕
                </button>
              </div>

              {/* Icon */}
              <div className="text-4xl text-center mb-4" aria-hidden="true">
                {currentStep?.icon}
              </div>

              {/* Title */}
              <h2
                className="font-mono tracking-widest text-center mb-3"
                style={{ color: '#00d4ff', fontSize: '0.8rem' }}
              >
                {currentStep?.title}
              </h2>

              {/* Description */}
              <p
                className="font-mono text-sm text-center"
                style={{ color: '#9ca3af', lineHeight: 1.7 }}
              >
                {currentStep?.description}
              </p>

              {/* Extra content */}
              {currentStep?.extra}

              {/* CTA link */}
              {currentStep?.cta && (
                <div className="mt-4 text-center">
                  <a
                    href={currentStep.cta.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs hover:opacity-80 transition-opacity"
                    style={{ color: '#00d4ff', textDecoration: 'underline' }}
                  >
                    {currentStep.cta.label}
                  </a>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-6 gap-3">
                <button
                  onClick={prev}
                  disabled={step === 0}
                  className="font-mono text-xs px-3 py-2 rounded border transition-opacity"
                  style={{
                    borderColor: step === 0 ? '#1e3a5f' : '#4b5563',
                    color: step === 0 ? '#1e3a5f' : '#9ca3af',
                    background: 'transparent',
                    cursor: step === 0 ? 'not-allowed' : 'pointer',
                    minWidth: '7rem',
                  }}
                >
                  ← ANTERIOR
                </button>

                <button
                  onClick={next}
                  className="font-mono text-xs px-3 py-2 rounded font-bold tracking-widest transition-all hover:opacity-90 flex-1"
                  style={{
                    background: '#00d4ff',
                    color: '#000',
                    boxShadow: '0 0 10px rgba(0,212,255,0.3)',
                  }}
                >
                  {step === STEPS.length - 1 ? '✓ ENTENDIDO — INICIAR MISIÓN' : 'SIGUIENTE →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
