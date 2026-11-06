import React from 'react';
import { X, Check, Palette } from 'lucide-react';

export type UIThemeId = 'editorial' | 'technical' | 'warm' | 'elegant-dark' | 'vibrant';

export interface UIThemeOption {
  id: UIThemeId;
  name: string;
  subtitle: string;
  isDark: boolean;
  swatches: [string, string, string];
  vars: {
    '--bg-app': string;
    '--text-main': string;
    '--theme-card-bg': string;
    '--theme-card-border': string;
    '--theme-panel-bg': string;
    '--theme-text-muted': string;
    '--theme-accent': string;
    '--theme-accent-text': string;
    '--theme-radius-card': string;
    '--theme-radius-btn': string;
    '--font-sans': string;
    '--font-display': string;
  };
}

export const UI_THEMES: UIThemeOption[] = [
  {
    id: 'editorial',
    name: 'Editorial & Refined',
    subtitle: 'Serif fonts, generous whitespace, clean light background',
    isDark: false,
    swatches: ['#faf9f6', '#ffffff', '#9f1239'],
    vars: {
      '--bg-app': '#faf9f6',
      '--text-main': '#18181b',
      '--theme-card-bg': '#ffffff',
      '--theme-card-border': '#e4e4e7',
      '--theme-panel-bg': '#f4f4f5',
      '--theme-text-muted': '#52525b',
      '--theme-accent': '#9f1239',
      '--theme-accent-text': '#ffffff',
      '--theme-radius-card': '0.375rem',
      '--theme-radius-btn': '0.25rem',
      '--font-sans': '"Lora", Georgia, Cambria, serif',
      '--font-display': '"Playfair Display", Georgia, serif',
    },
  },
  {
    id: 'technical',
    name: 'Technical & Systematic',
    subtitle: 'Monospace fonts, high-density, visible grid borders',
    isDark: false,
    swatches: ['#f1f5f9', '#94a3b8', '#0284c7'],
    vars: {
      '--bg-app': '#f1f5f9',
      '--text-main': '#0f172a',
      '--theme-card-bg': '#ffffff',
      '--theme-card-border': '#94a3b8',
      '--theme-panel-bg': '#e2e8f0',
      '--theme-text-muted': '#334155',
      '--theme-accent': '#0284c7',
      '--theme-accent-text': '#ffffff',
      '--theme-radius-card': '0.125rem',
      '--theme-radius-btn': '0.125rem',
      '--font-sans': '"JetBrains Mono", ui-monospace, monospace',
      '--font-display': '"JetBrains Mono", ui-monospace, monospace',
    },
  },
  {
    id: 'warm',
    name: 'Warm & Approachable',
    subtitle: 'Pastel cards, rounded pill buttons, soft corners',
    isDark: false,
    swatches: ['#fffbf5', '#fef3c7', '#d97706'],
    vars: {
      '--bg-app': '#fffbf5',
      '--text-main': '#292524',
      '--theme-card-bg': '#fef3c7',
      '--theme-card-border': '#fde68a',
      '--theme-panel-bg': '#ffedd5',
      '--theme-text-muted': '#78716c',
      '--theme-accent': '#d97706',
      '--theme-accent-text': '#ffffff',
      '--theme-radius-card': '1.25rem',
      '--theme-radius-btn': '9999px',
      '--font-sans': '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
      '--font-display': '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    },
  },
  {
    id: 'elegant-dark',
    name: 'Elegant Dark',
    subtitle: 'Sleek dark mode with tailored high-contrast accents',
    isDark: true,
    swatches: ['#090d16', '#111827', '#f59e0b'],
    vars: {
      '--bg-app': '#090d16',
      '--text-main': '#f8fafc',
      '--theme-card-bg': '#111827',
      '--theme-card-border': '#1f2937',
      '--theme-panel-bg': '#0f172a',
      '--theme-text-muted': '#94a3b8',
      '--theme-accent': '#f59e0b',
      '--theme-accent-text': '#090d16',
      '--theme-radius-card': '0.75rem',
      '--theme-radius-btn': '0.5rem',
      '--font-sans': '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
      '--font-display': '"Space Grotesk", sans-serif',
    },
  },
  {
    id: 'vibrant',
    name: 'Vibrant Palette',
    subtitle: 'High-energy, bold color schemes',
    isDark: true,
    swatches: ['#0f0720', '#4c1d95', '#a3e635'],
    vars: {
      '--bg-app': '#0f0720',
      '--text-main': '#fdf4ff',
      '--theme-card-bg': '#1b1035',
      '--theme-card-border': '#4c1d95',
      '--theme-panel-bg': '#140b29',
      '--theme-text-muted': '#c4b5fd',
      '--theme-accent': '#a3e635',
      '--theme-accent-text': '#0f0720',
      '--theme-radius-card': '1rem',
      '--theme-radius-btn': '0.75rem',
      '--font-sans': '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
      '--font-display': '"Space Grotesk", sans-serif',
    },
  },
];

export const UI_THEME_STORAGE_KEY = 'nana_sos_ui_theme';

export function applyUITheme(themeId: UIThemeId): UIThemeOption {
  const chosen = UI_THEMES.find((t) => t.id === themeId) || UI_THEMES[3];
  const root = document.documentElement;
  root.setAttribute('data-theme', chosen.id);
  if (chosen.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  Object.entries(chosen.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  try {
    localStorage.setItem(UI_THEME_STORAGE_KEY, chosen.id);
  } catch {
    // Ignore storage quota errors
  }
  return chosen;
}

interface ThemeSettingsModalProps {
  isOpen: boolean;
  currentTheme: UIThemeId;
  onSelectTheme: (themeId: UIThemeId) => void;
  onClose: () => void;
}

export default function ThemeSettingsModal({
  isOpen,
  currentTheme,
  onSelectTheme,
  onClose,
}: ThemeSettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100001] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-settings-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-all"
        style={{
          backgroundColor: 'var(--theme-card-bg)',
          borderColor: 'var(--theme-card-border)',
          color: 'var(--text-main)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{
            backgroundColor: 'var(--theme-panel-bg)',
            borderColor: 'var(--theme-card-border)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5" style={{ color: 'var(--theme-accent)' }} />
            <div>
              <h2
                id="theme-settings-modal-title"
                className="text-base font-bold leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Theme Settings
              </h2>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Select a visual system to update surfaces, typography, and accents
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:opacity-80 transition-opacity cursor-pointer"
            style={{ color: 'var(--theme-text-muted)' }}
            aria-label="Close theme settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme Options List */}
        <div className="p-5 space-y-2.5 max-h-[70vh] overflow-y-auto">
          {UI_THEMES.map((option, idx) => {
            const isSelected = currentTheme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectTheme(option.id)}
                className="w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-4 cursor-pointer hover:scale-[1.005]"
                style={{
                  backgroundColor: isSelected ? 'var(--theme-panel-bg)' : 'var(--theme-card-bg)',
                  borderColor: isSelected ? 'var(--theme-accent)' : 'var(--theme-card-border)',
                  boxShadow: isSelected ? '0 0 0 1px var(--theme-accent)' : 'none',
                }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-sm font-bold truncate"
                      style={{ fontFamily: option.vars['--font-display'] }}
                    >
                      {idx + 1}. {option.name}
                    </span>
                    {isSelected && (
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--theme-accent)',
                          color: 'var(--theme-accent-text)',
                        }}
                      >
                        <Check className="w-3 h-3" />
                        Active
                      </span>
                    )}
                  </div>
                  <p
                    className="text-xs mt-0.5 leading-snug"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    {option.subtitle}
                  </p>
                </div>

                {/* Color Swatches */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {option.swatches.map((hex, sIdx) => (
                    <span
                      key={sIdx}
                      className="w-5 h-5 rounded-full border shadow-xs"
                      style={{
                        backgroundColor: hex,
                        borderColor: 'var(--theme-card-border)',
                      }}
                      title={hex}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div
          className="px-6 py-3.5 border-t flex items-center justify-end"
          style={{
            backgroundColor: 'var(--theme-panel-bg)',
            borderColor: 'var(--theme-card-border)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold border transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'var(--theme-card-bg)',
              borderColor: 'var(--theme-card-border)',
              color: 'var(--text-main)',
              borderRadius: 'var(--theme-radius-btn)',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
