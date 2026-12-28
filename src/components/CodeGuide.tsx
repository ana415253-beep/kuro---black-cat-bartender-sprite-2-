import { FileJson } from 'lucide-react';
import { ANIMATIONS, SHEET_POSES } from '../pixel/animations';
import { triggerDownload } from '../pixel/buffer';
import { CatPalette } from '../pixel/palettes';

interface CodeGuideProps {
  palette: CatPalette;
}

const STEPS = [
  {
    num: '01',
    title: 'Integer Pixel Buffer',
    body: 'Every frame renders into a crisp 256×256 Uint32Array with zero anti-aliasing via EPX upscale2x and a dedicated HD detail pass for lighting, sparkles, and rim glints.',
  },
  {
    num: '02',
    title: 'Layered Selective Outlines',
    body: 'Tail, legs, waistcoat, apron, rolled sleeves, head, and barware each receive a crisp 4-neighbor ink outline before compositing in painter’s order.',
  },
  {
    num: '03',
    title: 'Directional Fur Sheen',
    body: 'Cool obsidian highlights trace the top-left edges of the black cat’s ears, cheeks, and tail curve so details read sharply against dark scenes.',
  },
  {
    num: '04',
    title: 'Keyframed Motion & Props',
    body: 'Eight looping bartender cycles drive breathing, ear twitches, blinks, apron sway, shaker motion streaks, pouring streams, and glass glints.',
  },
];

export function CodeGuide({ palette }: CodeGuideProps) {
  const handleDownloadJson = () => {
    const metadata = {
      character: 'Kuro — Black Cat Bartender',
      cellSize: { width: 256, height: 256 },
      sheetLayout: { columns: 4, rows: 3, width: 1024, height: 768 },
      palette,
      animations: ANIMATIONS.map((a) => ({
        id: a.id,
        label: a.label,
        frames: a.frames,
        fps: a.fps,
      })),
      poses: SHEET_POSES.map((p) => ({
        index: p.index,
        id: p.id,
        label: p.label,
        row: Math.floor((p.index - 1) / 4),
        col: (p.index - 1) % 4,
      })),
    };
    const blob = new Blob([JSON.stringify(metadata, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, 'kuro-bartender-metadata.json');
    URL.revokeObjectURL(url);
  };

  return (
    <section id="guide" className="py-12 border-t border-white/10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#d4a145] font-medium mb-1">Built Purely in Code</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#edf0f5] headline-balance">
            How Kuro Is Rendered
          </h2>
        </div>

        <button
          type="button"
          onClick={handleDownloadJson}
          className="px-3.5 py-2 rounded-lg border border-white/15 bg-[#1c1f28] hover:bg-[#252936] text-xs font-medium text-[#edf0f5] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <FileJson className="w-3.5 h-3.5 text-[#d4a145]" />
          <span>Export Sprite JSON</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {STEPS.map((step) => (
          <div key={step.num} className="space-y-2 border-t border-white/10 pt-4">
            <span className="font-mono text-xs tabular-nums text-[#d4a145]">{step.num}.</span>
            <h3 className="text-sm font-semibold text-[#edf0f5]">{step.title}</h3>
            <p className="text-xs text-[#9aa1b2] leading-relaxed">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
