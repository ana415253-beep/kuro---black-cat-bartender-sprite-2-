import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { SHEET_POSES, SheetPoseDef } from '../pixel/animations';
import { PixelBuffer, triggerDownload } from '../pixel/buffer';
import { renderCatPose } from '../pixel/catRenderer';
import { CatPalette } from '../pixel/palettes';
import { playClick } from '../pixel/sound';

interface SpriteSheetGridProps {
  palette: CatPalette;
  activePoseId: string | null;
  onSelectPose: (poseId: string) => void;
  soundEnabled: boolean;
}

type SheetBgMode = 'sage' | 'dark' | 'transparent';

interface PoseTileProps {
  poseDef: SheetPoseDef;
  palette: CatPalette;
  bgMode: SheetBgMode;
  animateSheet: boolean;
  isSelected: boolean;
  onClick: () => void;
}

function PoseTile({
  poseDef,
  palette,
  bgMode,
  animateSheet,
  isSelected,
  onClick,
}: PoseTileProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let start = performance.now();

    const draw = (phase: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, 256, 256);

      const pose = poseDef.buildPose(phase);
      const buf = renderCatPose(pose, {
        palette,
        showProps: true,
        showShadow: true,
        backdropMode: bgMode === 'sage' ? 'sage' : 'obsidian',
      });
      buf.drawToCanvas(ctx, 0, 0, 1);
    };

    if (!animateSheet) {
      draw(0);
      return;
    }

    const tick = (now: number) => {
      const elapsed = (now - start) * 0.001;
      // Offset phase subtly by pose index so the grid feels organically alive
      const phase = ((elapsed * 0.48) + poseDef.index * 0.17) % 1;
      draw(phase);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [poseDef, palette, bgMode, animateSheet]);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col items-stretch text-left rounded-lg overflow-hidden transition-colors border ${
        isSelected
          ? 'border-[#d4a145] ring-1 ring-[#d4a145]/50'
          : bgMode === 'sage'
            ? 'border-black/10 hover:border-black/35'
            : 'border-white/10 hover:border-white/30'
      }`}
    >
      <div
        className={`relative aspect-square w-full flex items-center justify-center ${
          bgMode === 'sage'
            ? 'bg-[#bfd0a6]'
            : bgMode === 'dark'
              ? 'bg-[#1a1d26]'
              : 'checker-bg'
        }`}
      >
        <canvas
          ref={canvasRef}
          width={256}
          height={256}
          className="pixelated w-full h-full object-contain transition-transform duration-150 group-hover:scale-105"
          aria-label={`Pose ${poseDef.index}: ${poseDef.label}`}
        />
        <span
          className={`absolute top-2 left-2.5 text-[11px] font-mono tabular-nums ${
            bgMode === 'sage' ? 'text-[#2b3421]/75' : 'text-white/55'
          }`}
        >
          {String(poseDef.index).padStart(2, '0')}
        </span>
      </div>
      <div
        className={`px-3 py-2 flex items-center justify-between gap-2 text-xs ${
          bgMode === 'sage'
            ? 'bg-[#b3c599] text-[#1c2315]'
            : 'bg-[#181b23] text-[#d5d9e2]'
        }`}
      >
        <span className="font-medium truncate">{poseDef.label}</span>
        <span
          className={`text-[11px] truncate hidden sm:inline ${
            bgMode === 'sage' ? 'text-[#39472c]' : 'text-[#7f8799]'
          }`}
        >
          {isSelected ? 'On stage' : 'Inspect'}
        </span>
      </div>
    </button>
  );
}

export function exportFullSpriteSheet(palette: CatPalette, bgMode: SheetBgMode, scale = 1): void {
  const cols = 4;
  const rows = 3;
  const cell = 256;
  const sheet = new PixelBuffer(cols * cell, rows * cell);

  if (bgMode === 'sage') {
    sheet.clear('#bfd0a6');
  } else if (bgMode === 'dark') {
    sheet.clear('#1a1d26');
  }

  SHEET_POSES.forEach((poseDef, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const catBuf = renderCatPose(poseDef.buildPose(0), {
      palette,
      showProps: true,
      showShadow: true,
      backdropMode: bgMode === 'sage' ? 'sage' : 'obsidian',
    });
    sheet.blit(catBuf, col * cell, row * cell);
  });

  const canvas = document.createElement('canvas');
  canvas.width = sheet.width * scale;
  canvas.height = sheet.height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  sheet.drawToCanvas(ctx, 0, 0, scale);
  triggerDownload(
    canvas.toDataURL('image/png'),
    `kuro-black-cat-bartender-sheet-${bgMode}-${scale}x.png`,
  );
}

export function SpriteSheetGrid({
  palette,
  activePoseId,
  onSelectPose,
  soundEnabled,
}: SpriteSheetGridProps) {
  const [bgMode, setBgMode] = useState<SheetBgMode>('sage');
  const [animateSheet, setAnimateSheet] = useState(true);

  return (
    <section id="sheet" className="py-12 border-t border-white/10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#d4a145] font-medium mb-1">Reference Study</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#edf0f5] headline-balance">
            12-Pose Sprite Sheet
          </h2>
          <p className="text-sm text-[#9aa1b2] mt-1.5 max-w-xl">
            All twelve poses from the reference layout rendered for Kuro on a native 256×256 pixel grid with crisp EPX upscaling, waistcoat, bow tie, rolled sleeves, apron, and cobalt cast shadows. Click any pose to bring it to the stage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-[#1c1f28] border border-white/10 rounded-lg">
            {([
              { id: 'sage', label: 'Sage' },
              { id: 'dark', label: 'Dark' },
              { id: 'transparent', label: 'Alpha' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBgMode(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  bgMode === opt.id
                    ? 'bg-[#edf0f5] text-[#14161e]'
                    : 'text-[#9aa1b2] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAnimateSheet((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              animateSheet
                ? 'bg-[#252936] border-[#d4a145]/50 text-[#f5d98a]'
                : 'bg-[#1c1f28] border-white/10 text-[#a6adbf] hover:text-white'
            }`}
          >
            {animateSheet ? 'Motion On' : 'Static'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (soundEnabled) playClick();
              exportFullSpriteSheet(palette, bgMode, 1);
            }}
            className="px-3.5 py-1.5 rounded-lg bg-[#d4a145] text-[#14161e] hover:bg-[#e5b55a] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export 4×3 PNG</span>
          </button>
        </div>
      </div>

      {/* 4×3 Grid styled on the signature sage-green matte sheet */}
      <div
        className={`rounded-xl p-4 sm:p-6 border ${
          bgMode === 'sage'
            ? 'bg-[#b7ca9d] border-[#96aa7d]'
            : 'bg-[#161922] border-white/10'
        }`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {SHEET_POSES.map((poseDef) => (
            <PoseTile
              key={poseDef.id}
              poseDef={poseDef}
              palette={palette}
              bgMode={bgMode}
              animateSheet={animateSheet}
              isSelected={activePoseId === poseDef.id}
              onClick={() => {
                if (soundEnabled) playClick();
                onSelectPose(poseDef.id);
                document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
