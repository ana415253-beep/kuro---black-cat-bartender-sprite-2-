import { useEffect, useRef } from 'react';
import { drawBarstool } from '../pixel/barBackdrop';
import { PixelBuffer } from '../pixel/buffer';
import {
  buildMouseSceneFrame,
  MOUSE_VARIANTS,
  MouseStoryMode,
  renderMouseHD,
} from '../pixel/mouseRenderer';
import { playClick } from '../pixel/sound';

interface MouseShowcaseProps {
  mouseMode: MouseStoryMode;
  onSelectMouseMode: (mode: MouseStoryMode) => void;
  soundEnabled: boolean;
}

function VariantCanvas({ build }: { build: (phase: number) => Parameters<typeof renderMouseHD>[0] }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const canvas = ref.current;
      if (!canvas) return;
      canvas.width = 88;
      canvas.height = 92;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, 88, 92);
      const phase = ((now - start) * 0.0012) % 1;
      const buf = renderMouseHD(build(phase));
      buf.drawToCanvas(ctx, 0, 0, 1);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [build]);

  return (
    <canvas
      ref={ref}
      className="pixelated h-24 w-auto block select-none"
    />
  );
}

function SceneClipCard({
  mode,
  title,
  desc,
  active,
  onClick,
}: {
  mode: MouseStoryMode;
  title: string;
  desc: string;
  active: boolean;
  onClick: () => void;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const canvas = ref.current;
      if (!canvas) return;
      canvas.width = 124;
      canvas.height = 108;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      // Composite crisp 2× muted-purple bar counter + HD rat bartender
      const base = new PixelBuffer(62, 54);
      base.rect(0, 28, 62, 26, '#180f24');
      base.rect(0, 20, 62, 8, '#4f3b61');
      base.rect(0, 23, 62, 2, '#806994');
      const t = (now - start) * 0.001;
      const frame = buildMouseSceneFrame(mode, t);
      drawBarstool(base, 14, 31, 54, frame?.stoolState, 'full');
      const cardBuf = base.upscale2x();
      if (frame) {
        cardBuf.blit(frame.buf, 34, 4);
      }
      // Subtle counter top line hiding rat legs cleanly
      cardBuf.rect(0, 56, 124, 52, '#180f24');
      cardBuf.rect(0, 40, 124, 16, '#4f3b61');
      cardBuf.line(0, 40, 123, 40, '#856ca3');
      cardBuf.rect(0, 46, 124, 4, '#806994');
      cardBuf.drawToCanvas(ctx, 0, 0, 1);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-xl border p-3.5 transition-colors flex flex-col gap-2.5 ${
        active
          ? 'bg-[#231d30] border-[#d4a145]/70'
          : 'bg-[#1a1d26] border-white/10 hover:border-white/25'
      }`}
    >
      <div className="w-full h-28 rounded-lg bg-[#140e1f] flex items-center justify-center overflow-hidden border border-white/5">
        <canvas ref={ref} className="pixelated h-full w-auto block" />
      </div>
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#edf0f5]">{title}</span>
          {active && (
            <span className="text-[10px] font-mono text-[#d4a145]">Playing</span>
          )}
        </div>
        <p className="text-xs text-[#9aa1b2] mt-1 leading-relaxed">{desc}</p>
      </div>
    </button>
  );
}

export function MouseShowcase({
  mouseMode,
  onSelectMouseMode,
  soundEnabled,
}: MouseShowcaseProps) {
  const selectMode = (mode: MouseStoryMode) => {
    if (soundEnabled) playClick();
    onSelectMouseMode(mode);
    const stageEl = document.getElementById('stage');
    stageEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="guest" className="py-10 border-t border-white/10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs text-[#d4a145] font-medium mb-1">Role-Swapped Midnight Bar</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#edf0f5]">
            Bartender Rat &amp; Tall Kuro
          </h2>
        </div>
        <p className="text-xs text-[#9aa1b2] max-w-md leading-relaxed">
          Click a scene mode below to preview the compact rat tending bar while tall Kuro sits right on the stool.
        </p>
      </div>

      {/* Role-Swapped Scene Beats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SceneClipCard
          mode="scene"
          title="1. Full Bar Chat"
          desc="Rat bartender polishes a glass behind the counter while tall Kuro sighs and exchanges the full banter."
          active={mouseMode === 'scene'}
          onClick={() => selectMode('scene')}
        />
        <SceneClipCard
          mode="sit"
          title="2. Bar Counter Loop"
          desc="Kuro sits straight on barstool #2 with no climbing struggle—instant dialogue loop with swapped roles."
          active={mouseMode === 'sit'}
          onClick={() => selectMode('sit')}
        />
      </div>

      {/* 3 Coded Full-Body Reference Variants */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        {MOUSE_VARIANTS.map((v) => (
          <div
            key={v.id}
            className="rounded-xl bg-[#1a1d26] border border-white/10 p-4 flex items-center gap-4"
          >
            <div className="w-24 h-24 rounded-lg bg-[#2a2538] border border-white/5 flex items-center justify-center shrink-0">
              <VariantCanvas build={v.build} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#edf0f5]">{v.label}</h3>
              <p className="text-xs text-[#9aa1b2] mt-1 leading-relaxed">{v.caption}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
