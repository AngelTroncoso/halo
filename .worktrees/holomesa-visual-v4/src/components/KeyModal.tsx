'use client';

import { useState, useEffect } from 'react';

const SESSION_KEY = 'spartan_session_key';

interface KeyModalProps {
  onClose: () => void;
}

export default function KeyModal({ onClose }: KeyModalProps) {
  const [keyValue, setKeyValue] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) {
      setKeyValue(existing);
    }
  }, []);

  function handleSave() {
    if (keyValue.trim()) {
      sessionStorage.setItem(SESSION_KEY, keyValue.trim());
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 800);
    }
  }

  function handleClear() {
    sessionStorage.removeItem(SESSION_KEY);
    setKeyValue('');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: 'rgba(0,0,0,0.85)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded border p-6 space-y-4"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-accent)',
          boxShadow: '0 0 24px rgba(0,212,255,0.2)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2
            className="font-mono text-sm tracking-widest"
            style={{ color: 'var(--color-accent)' }}
          >
            🔑 BYOK — API KEY CONFIGURATION
          </h2>
          <button
            onClick={onClose}
            className="font-mono text-xs hover:opacity-70 transition-opacity"
            style={{ color: '#6b7280' }}
          >
            ✕
          </button>
        </div>

        {/* Info */}
        <p className="font-mono text-xs" style={{ color: '#9ca3af' }}>
          Your OpenRouter key is stored only in <span style={{ color: 'var(--color-accent)' }}>sessionStorage</span> for this browser tab.
          It is never persisted to localStorage or sent to any server except OpenRouter.
        </p>

        {/* Input */}
        <div className="space-y-2">
          <label className="font-mono text-xs block" style={{ color: 'var(--color-accent)' }}>
            OPENROUTER API KEY
          </label>
          <div className="flex gap-2">
            <input
              type={showKey ? 'text' : 'password'}
              value={keyValue}
              onChange={(e) => setKeyValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
              className="flex-1 rounded border px-3 py-2 font-mono text-xs outline-none"
              style={{
                background: 'var(--color-surface-2)',
                borderColor: 'var(--color-accent)',
                color: 'white',
              }}
              placeholder="sk-or-..."
              autoComplete="off"
            />
            <button
              onClick={() => setShowKey((v) => !v)}
              className="px-3 py-2 rounded border font-mono text-xs hover:opacity-80 transition-opacity"
              style={{ borderColor: '#1e3a5f', color: '#6b7280' }}
            >
              {showKey ? '🙈' : '👁'}
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="flex-1 py-2 rounded font-mono text-xs font-bold tracking-widest transition-all hover:opacity-90"
            style={{
              background: saved ? '#4ade80' : 'var(--color-accent)',
              color: '#000',
            }}
          >
            {saved ? '✓ SAVED' : 'SAVE KEY'}
          </button>
          <button
            onClick={handleClear}
            className="px-4 py-2 rounded border font-mono text-xs hover:opacity-80 transition-opacity"
            style={{
              borderColor: 'var(--color-danger)',
              color: 'var(--color-danger)',
            }}
          >
            CLEAR
          </button>
        </div>

        {/* Security note */}
        <div
          className="rounded border p-3 font-mono text-xs"
          style={{ borderColor: '#1e3a5f', color: '#6b7280', background: 'var(--color-surface-2)' }}
        >
          ⚠ KEY IS ERASED when you close this browser tab. Never commit your key to code.
        </div>
      </div>
    </div>
  );
}

export function useSessionKey(): string | null {
  const [key, setKey] = useState<string | null>(null);

  useEffect(() => {
    setKey(sessionStorage.getItem(SESSION_KEY));
  }, []);

  return key;
}

export function getSessionKey(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(SESSION_KEY);
}
