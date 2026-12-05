import React from 'react';
import { Palette } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';
import { ColorTheme } from '../types/platform.ts';

interface ThemeOption {
  id: ColorTheme;
  label: string;
  swatchHex: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  { id: 'hijau', label: 'Hijau', swatchHex: '#1B4D2E' },
  { id: 'merah', label: 'Merah', swatchHex: '#A31C2A' },
  { id: 'kuning', label: 'Kuning', swatchHex: '#EAB308' },
];

export const ThemeSwitcher: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { colorTheme, setColorTheme } = useHub();

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-xl border border-hairline bg-card p-1.5 ${
        compact ? '' : 'shadow-xs'
      }`}
      role="group"
      aria-label="Pemilih Tema Warna"
    >
      <span className="inline-flex items-center gap-1.5 pl-2 pr-1 text-xs font-medium text-ink-muted whitespace-nowrap">
        <Palette className="w-3.5 h-3.5 text-brand-accent" />
        <span className={compact ? 'hidden sm:inline' : 'inline'}>Tema:</span>
      </span>
      <div className="flex items-center gap-1">
        {THEME_OPTIONS.map((opt) => {
          const active = colorTheme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setColorTheme(opt.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                active
                  ? 'bg-brand text-on-brand shadow-xs'
                  : 'text-ink-secondary hover:bg-soft hover:text-brand-deep'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: opt.swatchHex }}
                aria-hidden="true"
              />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
