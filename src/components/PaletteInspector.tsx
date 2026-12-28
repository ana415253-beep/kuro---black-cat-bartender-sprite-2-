import { useState } from 'react';
import { Check } from 'lucide-react';
import {
  CatPalette,
  EYE_PRESETS,
  EyeColorId,
  SWATCH_GROUPS,
  VEST_THEMES,
  VestThemeId,
} from '../pixel/palettes';
import { playClick } from '../pixel/sound';

interface PaletteInspectorProps {
  palette: CatPalette;
  vestTheme: VestThemeId;
  eyeColor: EyeColorId;
  onChangeVestTheme: (id: VestThemeId) => void;
  onChangeEyeColor: (id: EyeColorId) => void;
  soundEnabled: boolean;
}

export function PaletteInspector({
  palette,
  vestTheme,
  eyeColor,
  onChangeVestTheme,
  onChangeEyeColor,
  soundEnabled,
}: PaletteInspectorProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopy = (hex: string) => {
    if (soundEnabled) playClick();
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1200);
  };

  return (
    <section id="palette" className="py-12 border-t border-white/10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#d4a145] font-medium mb-1">Uniform & Fur</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#edf0f5] headline-balance">
            Palette Customizer
          </h2>
          <p className="text-sm text-[#9aa1b2] mt-1.5 max-w-xl">
            Black fur uses deep obsidian slate rather than pure black so Kuro’s silhouette, plum inner ears, and sheen highlights stay crisp against the dark ink outline.
          </p>
        </div>

        {/* Live Vest & Eye Selectors */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1 p-1 bg-[#1c1f28] border border-white/10 rounded-lg">
            {VEST_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  if (soundEnabled) playClick();
                  onChangeVestTheme(theme.id);
                }}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  vestTheme === theme.id
                    ? 'bg-[#edf0f5] text-[#14161e]'
                    : 'text-[#a6adbf] hover:text-white'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm border border-black/25 shrink-0"
                  style={{ backgroundColor: theme.vestBase }}
                />
                <span>{theme.name}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#1c1f28] border border-white/10 rounded-lg">
            {(Object.keys(EYE_PRESETS) as EyeColorId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (soundEnabled) playClick();
                  onChangeEyeColor(id);
                }}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  eyeColor === id
                    ? 'bg-[#edf0f5] text-[#14161e]'
                    : 'text-[#a6adbf] hover:text-white'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                  style={{ backgroundColor: EYE_PRESETS[id].iris }}
                />
                <span>{EYE_PRESETS[id].label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Swatch Groups */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {SWATCH_GROUPS.map((group) => (
          <div key={group.title} className="space-y-3">
            <h3 className="text-xs font-medium text-[#d5d9e2] border-b border-white/10 pb-2">
              {group.title}
            </h3>
            <div className="divide-y divide-white/5">
              {group.keys.map(({ key, label }) => {
                const hex = String(palette[key]);
                const isCopied = copiedHex === hex;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCopy(hex)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left group hover:bg-white/[0.02] px-1 rounded transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-7 h-7 rounded-md border border-white/15 shrink-0"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="text-sm text-[#d5d9e2] truncate">{label}</span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#8e96a8] group-hover:text-[#edf0f5] flex items-center gap-1 shrink-0">
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-[#d4a145]" />
                          <span className="text-[#d4a145]">Copied</span>
                        </>
                      ) : (
                        hex.toUpperCase()
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
