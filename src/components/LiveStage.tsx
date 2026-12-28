import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FlipHorizontal2,
  Grid3x3,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ANIMATIONS,
  AnimationId,
  buildCatStoryPose,
  buildIdlePoseForView,
  SHEET_POSES,
} from '../pixel/animations';
import { renderBarForeground, renderBarstoolFrontOverlay, renderStageBackdrop } from '../pixel/barBackdrop';
import { PixelBuffer, triggerDownload } from '../pixel/buffer';
import {
  EXPRESSION_OPTIONS,
  ExpressionId,
  getResolvedExpression,
  renderCatPose,
} from '../pixel/catRenderer';
import {
  buildMouseSceneFrame,
  drawMouseSceneFX,
  MOUSE_STORY_OPTIONS,
  MouseStoryMode,
} from '../pixel/mouseRenderer';
import { BACKDROP_OPTIONS, BackdropId, CatPalette } from '../pixel/palettes';
import { playClick, playGlassClink, playShakerTick } from '../pixel/sound';

interface LiveStageProps {
  palette: CatPalette;
  activeAnimId: AnimationId;
  activePoseId: string | null;
  onSelectAnim: (id: AnimationId) => void;
  backdrop: BackdropId;
  onSelectBackdrop: (id: BackdropId) => void;
  mouseMode: MouseStoryMode;
  onSelectMouseMode: (mode: MouseStoryMode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export function LiveStage({
  palette,
  activeAnimId,
  activePoseId,
  onSelectAnim,
  backdrop,
  onSelectBackdrop,
  mouseMode,
  onSelectMouseMode,
  soundEnabled,
  onToggleSound,
}: LiveStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [stageW, setStageW] = useState(448);
  const [isPlaying, setIsPlaying] = useState(true);
  const [frameIdx, setFrameIdx] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [flipX, setFlipX] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showProps, setShowProps] = useState(true);
  const [showShadow, setShowShadow] = useState(true);
  const [timeVal, setTimeVal] = useState(0);
  const storyOriginRef = useRef(0);
  const [expressionOverride, setExpressionOverride] = useState<ExpressionId | 'auto'>('auto');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isIdleMode = !activePoseId && activeAnimId === 'idle';
  const useStoryDirector = backdrop === 'bar' && mouseMode !== 'hidden' && isIdleMode;

  const selectedAnim = ANIMATIONS.find((a) => a.id === activeAnimId) ?? ANIMATIONS[0];
  const selectedPose = activePoseId ? SHEET_POSES.find((p) => p.id === activePoseId) ?? null : null;
  const totalFrames = selectedPose ? 8 : selectedAnim.frames;
  const baseFps = selectedPose ? 4 : selectedAnim.fps;

  // Reset frame counter when animation or pose changes
  useEffect(() => {
    setFrameIdx(0);
  }, [activeAnimId, activePoseId]);

  // Restart story clock whenever switching Guest Story mode so Full Scene always opens on glass polishing
  useEffect(() => {
    storyOriginRef.current = timeVal;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mouseMode]);

  // Smooth animation loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();
    let accum = 0;
    const frameDur = 1000 / Math.max(1, baseFps * speed);

    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      accum += dt;
      setTimeVal((t) => t + dt * 0.001);

      if (accum >= frameDur) {
        accum %= frameDur;
        setFrameIdx((prev) => {
          const next = (prev + 1) % totalFrames;
          if (soundEnabled && !selectedPose) {
            if (selectedAnim.soundEvent === 'shaker' && next % 2 === 0) {
              playShakerTick();
            } else if (selectedAnim.soundEvent === 'clink' && next === 0) {
              playGlassClink();
            }
          }
          return next;
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, baseFps, speed, totalFrames, soundEnabled, selectedAnim, selectedPose]);

  // Lock background page scroll while fullscreen overlay is active
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Keyboard shortcuts for snappy sprite inspection & exiting fullscreen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.code === 'ArrowRight') {
        setIsPlaying(false);
        setFrameIdx((prev) => (prev + 1) % totalFrames);
      } else if (e.code === 'ArrowLeft') {
        setIsPlaying(false);
        setFrameIdx((prev) => (prev - 1 + totalFrames) % totalFrames);
      } else if (e.key === 'f' || e.key === 'F') {
        setFlipX((f) => !f);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [totalFrames, isFullscreen]);

  // Dynamically match native pixel canvas width to container aspect ratio so the bar fills edge-to-edge with zero letterboxing
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const computed = Math.round((256 * rect.width) / rect.height);
      const evenW = Math.max(256, Math.min(768, computed & ~1));
      setStageW((prev) => (prev === evenW ? prev : evenW));
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [isFullscreen]);

  // Render crisp native 256px-tall widescreen Midnight Bar stage and sprite canvas
  const stageH = 256;
  const baseW = Math.max(128, Math.ceil(stageW / 2));
  const hdOffX = Math.floor((baseW - 128) / 2) * 2;
  const catOffsetY = backdrop === 'bar' ? 12 : 0;

  const kuroBubbleLeft = `${((hdOffX + 87.3) / stageW) * 100}%`;
  const ratBubbleLeft = `${((hdOffX + 176.0) / stageW) * 100}%`;

  const storyTime = Math.max(0, timeVal - storyOriginRef.current);
  const activeMouseFrame = backdrop === 'bar' ? buildMouseSceneFrame(mouseMode, storyTime) : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = stageW;
    canvas.height = stageH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, stageW, stageH);

    // 1. Draw full-width seamless stage backdrop (neon purple lounge extending edge-to-edge)
    const bgBuf = renderStageBackdrop(stageW, stageH, backdrop, timeVal);

    // 2. Build Kuro pose synced with activeMouseFrame.catCue when in story director mode
    const mouseFrame = activeMouseFrame;

    const pose =
      useStoryDirector && mouseFrame?.catCue
        ? buildCatStoryPose(mouseFrame.catCue, storyTime)
        : selectedPose
          ? selectedPose.buildPose(frameIdx / totalFrames)
          : isIdleMode
            ? buildIdlePoseForView('front', frameIdx, totalFrames)
            : selectedAnim.buildFrame(frameIdx, totalFrames);

    const effectivePose = flipX ? { ...pose, flipX: !pose.flipX } : pose;
    const catBuf = renderCatPose(effectivePose, {
      palette,
      showProps,
      showShadow: backdrop === 'bar' ? false : showShadow,
      backdropMode: backdrop,
      expressionOverride: useStoryDirector ? 'auto' : expressionOverride,
      time: timeVal,
    });

    // Composite characters centered in the lounge while bar counter & walls fill full width
    if (useStoryDirector && mouseFrame && mouseFrame.showMouse !== false) {
      // 2a. Compact 88×92 HD rat bartender behind counter
      bgBuf.blit(mouseFrame.buf, hdOffX + mouseFrame.x, mouseFrame.y);
      // 2b. Floating '?' and bouncing '. . .' FX rendered cleanly in stage space above ears
      drawMouseSceneFX(bgBuf, hdOffX + mouseFrame.x + 44, mouseFrame.y + 4, {
        questionMark: mouseFrame.questionMark,
        thinkDots: mouseFrame.thinkDots,
        timeSec: storyTime,
      });
      // 3. Full-width foreground bar counter, brass footrail & velvet swivel stools
      bgBuf.blit(renderBarForeground(stageW, stageH, timeVal, mouseFrame.stoolState), 0, 0);
      // 4. Tall 256×256 Kuro customer sitting directly on center barstool #0
      bgBuf.blit(catBuf, hdOffX - 39, 70);
      // 5. Wrap front-facing backrest arc cleanly behind/around Kuro's hips
      bgBuf.blit(renderBarstoolFrontOverlay(stageW, stageH, mouseFrame.stoolState), 0, 0);
    } else {
      const offsetX = Math.floor((stageW - 256) / 2);
      bgBuf.blit(catBuf, offsetX, catOffsetY);
      if (backdrop === 'bar') {
        bgBuf.blit(renderBarForeground(stageW, stageH, timeVal, mouseFrame?.stoolState), 0, 0);
      }
    }

    bgBuf.drawToCanvas(ctx, 0, 0, 1);
  }, [palette, selectedAnim, selectedPose, frameIdx, totalFrames, backdrop, flipX, showProps, showShadow, timeVal, storyTime, activeMouseFrame, stageW, stageH, hdOffX, catOffsetY, isIdleMode, useStoryDirector, expressionOverride]);

  const handleExportFrame = () => {
    if (soundEnabled) playClick();
    const scale = 2; // 256×256 * 2 = crisp 512×512 PNG
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 256 * scale;
    exportCanvas.height = 256 * scale;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    const pose = selectedPose
      ? selectedPose.buildPose(frameIdx / totalFrames)
      : isIdleMode
        ? buildIdlePoseForView('front', frameIdx, totalFrames)
        : selectedAnim.buildFrame(frameIdx, totalFrames);
    const effectivePose = flipX ? { ...pose, flipX: !pose.flipX } : pose;

    const out = new PixelBuffer(256, 256);
    if (backdrop !== 'transparent') {
      out.blit(renderStageBackdrop(256, 256, backdrop, timeVal), 0, 0);
    }
    out.blit(
      renderCatPose(effectivePose, {
        palette,
        showProps,
        showShadow: backdrop === 'bar' ? false : showShadow,
        backdropMode: backdrop,
        expressionOverride,
        time: timeVal,
      }),
      0,
      catOffsetY,
    );
    if (backdrop === 'bar') {
      out.blit(renderBarForeground(256, 256, timeVal), 0, 0);
    }
    out.drawToCanvas(ctx, 0, 0, scale);
    const name = selectedPose
      ? selectedPose.id
      : isIdleMode
        ? `idle-f${frameIdx + 1}`
        : `${selectedAnim.id}-f${frameIdx + 1}`;
    triggerDownload(exportCanvas.toDataURL('image/png'), `kuro-bartender-${name}.png`);
  };

  const currentPosePreview = selectedPose
    ? selectedPose.buildPose(frameIdx / totalFrames)
    : isIdleMode
      ? buildIdlePoseForView('front', frameIdx, totalFrames)
      : selectedAnim.buildFrame(frameIdx, totalFrames);
  const resolvedExpr = getResolvedExpression(currentPosePreview, expressionOverride);
  const exprLabel = resolvedExpr.charAt(0).toUpperCase() + resolvedExpr.slice(1);

  const activeTitle = selectedPose ? `Pose ${String(selectedPose.index).padStart(2, '0')} · ${selectedPose.label}` : selectedAnim.label;
  const activeDesc = selectedPose
    ? `Selected from the 12-pose reference sheet (${selectedPose.refNote}).`
    : selectedAnim.description;

  return (
    <section id="stage" className="flex flex-col gap-6 pt-1 pb-12">
      {/* Full-width Dominant Pixel Viewport (expands to CSS fullscreen overlay on toggle) */}
      <div className="w-full flex flex-col gap-4">
        <div
          ref={viewportRef}
          className={`flex items-center justify-center overflow-hidden ${
            isFullscreen
              ? 'fixed inset-0 z-50 w-screen h-screen rounded-none border-0'
              : 'relative w-full h-[68vh] sm:h-[78vh] lg:h-[82vh] max-h-[860px] min-h-[420px] rounded-xl border border-white/10'
          } ${
            backdrop === 'transparent'
              ? 'checker-bg'
              : backdrop === 'sage'
                ? 'bg-[#bfd0a6]'
                : backdrop === 'obsidian'
                  ? 'bg-[#1a1d26]'
                  : 'bg-[#130c1c]'
          }`}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="pixelated w-full h-full block select-none"
              aria-label={`Animated pixel art black cat bartender: ${activeTitle}`}
            />

            {/* Crisp optional pixel grid overlay aligned to native pixel boundaries */}
            {showGrid && (
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
                  backgroundSize: `calc(100% / ${stageW}) calc(100% / ${stageH})`,
                }}
              />
            )}

            {/* Quiet relieved sigh bubble centered right on top of tall Kuro's head */}
            {useStoryDirector && activeMouseFrame?.catCue.sighTag && (
              <div
                style={{ left: kuroBubbleLeft }}
                className={`pointer-events-none absolute top-[36%] -translate-x-1/2 -translate-y-full rounded-lg border border-[#9db4e0]/80 bg-[#1a162b]/95 font-mono text-[#dce8ff] shadow-md ${
                  isFullscreen ? 'px-3.5 py-1.5 text-sm sm:text-base' : 'px-2.5 py-1 text-xs sm:text-sm'
                }`}
              >
                *sigh...*
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 border-r border-b border-[#9db4e0]/80 bg-[#1a162b]" />
              </div>
            )}

            {/* Tall Kuro (customer on barstool #0) dialogue bubble centered directly on top of his head */}
            {useStoryDirector && activeMouseFrame?.catCue.dialogue && (
              <div
                style={{ left: kuroBubbleLeft }}
                className={`pointer-events-none absolute top-[35%] -translate-x-1/2 -translate-y-full w-max max-w-[300px] sm:max-w-[360px] rounded-xl border bg-[#1c1324]/95 text-center shadow-lg ${
                  isFullscreen ? 'px-4 py-2 sm:py-2.5' : 'px-3 py-1.5 sm:py-2'
                } ${
                  activeMouseFrame.catCue.mood === 'angry'
                    ? 'border-[#ff6b7d]'
                    : activeMouseFrame.catCue.mood === 'annoyed'
                      ? 'border-[#e8958a]'
                      : activeMouseFrame.catCue.mood === 'tease'
                        ? 'border-[#e3b85b]'
                        : activeMouseFrame.catCue.mood === 'excited'
                          ? 'border-[#f5c76b]'
                          : activeMouseFrame.catCue.mood === 'pleading'
                            ? 'border-[#f2a2c4]'
                            : activeMouseFrame.catCue.mood === 'tired'
                              ? 'border-[#8fa3c9]'
                              : 'border-[#9d7ebd]'
                }`}
              >
                <p
                  className={`font-medium tracking-wide text-[#f6eef7] leading-snug ${
                    isFullscreen ? 'text-sm sm:text-base md:text-lg' : 'text-xs sm:text-sm md:text-[15px]'
                  }`}
                >
                  &ldquo;{activeMouseFrame.catCue.dialogue}&rdquo;
                </p>
                <span
                  className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border-r border-b bg-[#1c1324] ${
                    activeMouseFrame.catCue.mood === 'angry'
                      ? 'border-[#ff6b7d]'
                      : activeMouseFrame.catCue.mood === 'annoyed'
                        ? 'border-[#e8958a]'
                        : activeMouseFrame.catCue.mood === 'tease'
                          ? 'border-[#e3b85b]'
                          : activeMouseFrame.catCue.mood === 'excited'
                            ? 'border-[#f5c76b]'
                            : activeMouseFrame.catCue.mood === 'pleading'
                              ? 'border-[#f2a2c4]'
                              : activeMouseFrame.catCue.mood === 'tired'
                                ? 'border-[#8fa3c9]'
                                : 'border-[#9d7ebd]'
                  }`}
                />
              </div>
            )}

            {/* Rat bartender (behind bar counter) dialogue bubble centered directly on top of her head */}
            {useStoryDirector && activeMouseFrame?.mouseDialogue && (
              <div
                style={{ left: ratBubbleLeft }}
                className={`pointer-events-none absolute ${
                  activeMouseFrame.questionMark || (activeMouseFrame.thinkDots ?? 0) > 0
                    ? 'top-[44%]'
                    : 'top-[50%]'
                } -translate-x-1/2 -translate-y-full w-max max-w-[300px] sm:max-w-[360px] rounded-xl border bg-[#1a1126]/95 text-center shadow-lg ${
                  isFullscreen ? 'px-4 py-2 sm:py-2.5' : 'px-3.5 py-1.5 sm:py-2'
                } ${
                  activeMouseFrame.mouseMood === 'tease'
                    ? 'border-[#e3b85b]'
                    : activeMouseFrame.mouseMood === 'confused'
                      ? 'border-[#ffe17d]'
                      : activeMouseFrame.mouseMood === 'thinking'
                        ? 'border-[#c5b3f0]'
                        : 'border-[#9db4e0]'
                }`}
              >
                <p
                  className={`font-medium tracking-wide text-[#f2ecfa] leading-snug ${
                    isFullscreen ? 'text-sm sm:text-base md:text-lg' : 'text-xs sm:text-sm md:text-[15px]'
                  }`}
                >
                  &ldquo;{activeMouseFrame.mouseDialogue}&rdquo;
                </p>
                <span
                  className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border-r border-b bg-[#1a1126] ${
                    activeMouseFrame.mouseMood === 'tease'
                      ? 'border-[#e3b85b]'
                      : activeMouseFrame.mouseMood === 'confused'
                        ? 'border-[#ffe17d]'
                        : activeMouseFrame.mouseMood === 'thinking'
                          ? 'border-[#c5b3f0]'
                          : 'border-[#9db4e0]'
                  }`}
                />
              </div>
            )}
          </div>

          {/* Quiet top-left backdrop switch */}
          <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/55 backdrop-blur-sm p-1 rounded-lg border border-white/10">
            {BACKDROP_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (soundEnabled) playClick();
                  onSelectBackdrop(opt.id);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  backdrop === opt.id
                    ? 'bg-[#edf0f5] text-[#14161e]'
                    : 'text-[#d5d9e2] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Quiet top-right quick controls (Play/Pause in fullscreen + Sound + Fullscreen Toggle) */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            {isFullscreen && (
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) playClick();
                  setIsPlaying((p) => !p);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#d4a145] text-[#14161e] hover:bg-[#e5b55a] transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-black/55 backdrop-blur-sm border border-white/10 text-[#edf0f5] hover:bg-black/75 transition-colors whitespace-nowrap shrink-0"
              title={soundEnabled ? 'Mute sound effects' : 'Enable shaker and glass sounds'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#d4a145]" /> : <VolumeX className="w-3.5 h-3.5 text-white/60" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (soundEnabled) playClick();
                setIsFullscreen((v) => !v);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-black/55 backdrop-blur-sm border border-white/10 text-[#edf0f5] hover:bg-black/75 transition-colors whitespace-nowrap shrink-0"
              title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'View bar in Fullscreen'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-[#d4a145]" /> : <Maximize2 className="w-3.5 h-3.5 text-[#d4a145]" />}
              <span>{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>

        {/* Transport & Frame Scrubber Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setFrameIdx((prev) => (prev - 1 + totalFrames) % totalFrames);
              }}
              className="w-9 h-9 rounded-lg border border-white/10 bg-[#1c1f28] text-[#edf0f5] hover:bg-[#252936] flex items-center justify-center transition-colors"
              aria-label="Previous frame"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (soundEnabled) playClick();
                setIsPlaying((p) => !p);
              }}
              className="h-9 px-4 rounded-lg bg-[#d4a145] text-[#14161e] hover:bg-[#e5b55a] text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setFrameIdx((prev) => (prev + 1) % totalFrames);
              }}
              className="w-9 h-9 rounded-lg border border-white/10 bg-[#1c1f28] text-[#edf0f5] hover:bg-[#252936] flex items-center justify-center transition-colors"
              aria-label="Next frame"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex items-center gap-1 ml-2">
              {Array.from({ length: totalFrames }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setFrameIdx(idx);
                  }}
                  className={`w-6 h-7 rounded text-[11px] font-mono tabular-nums transition-colors ${
                    frameIdx === idx
                      ? 'bg-[#edf0f5] text-[#14161e] font-semibold'
                      : 'bg-[#1c1f28] text-[#9aa1b2] hover:text-white border border-white/5'
                  }`}
                  title={`Jump to frame ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#9aa1b2] font-mono tabular-nums">
            <span>{stageW}×{stageH} px</span>
            <span aria-hidden="true">·</span>
            <span>Frame {String(frameIdx + 1).padStart(2, '0')}/{String(totalFrames).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span>{Math.round(baseFps * speed)} fps</span>
          </div>
        </div>
      </div>

      {/* Responsive 3-Column Studio Controls Rail Beneath Full-Width Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Column 1: Active Info & Bar Scene */}
        <div className="lg:col-span-4 space-y-5">
          <div>
            <p className="text-xs text-[#d4a145] font-medium mb-1.5">
              {selectedPose
                ? `Sprite Sheet Pose · ${exprLabel}`
                : isIdleMode
                  ? `Standing Idle · ${exprLabel}`
                  : `Live Animation · ${exprLabel}`}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#edf0f5] headline-balance leading-[1.12]">
              {activeTitle}
            </h1>
            <p className="text-sm text-[#a6adbf] mt-2 leading-relaxed">
              {activeDesc}
            </p>
            {backdrop === 'bar' && mouseMode !== 'hidden' && (
              <p className="text-xs text-[#c7b3db] mt-2 leading-relaxed">
                Story: {activeMouseFrame?.label}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#9aa1b2]">
              <span className="font-medium text-[#d5d9e2]">Bar Scene</span>
              <span className="font-mono text-[11px] text-[#c7b3db]">Role Swap</span>
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#1c1f28] border border-white/10 rounded-lg">
              {MOUSE_STORY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playClick();
                    onSelectMouseMode(opt.id);
                    if (opt.id !== 'hidden') onSelectAnim('idle');
                    if (backdrop !== 'bar') onSelectBackdrop('bar');
                  }}
                  className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    mouseMode === opt.id
                      ? 'bg-[#b389d9] text-[#140d1c] font-semibold'
                      : 'text-[#a6adbf] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Column 2: 8 Animation Cycle Buttons */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#9aa1b2]">
            <span className="font-medium text-[#d5d9e2]">Animations</span>
            <span className="font-mono tabular-nums">8 cycles</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ANIMATIONS.map((anim) => {
              const isActive = !selectedPose && activeAnimId === anim.id;
              return (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playClick();
                    onSelectAnim(anim.id);
                  }}
                  className={`px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-colors flex items-center justify-between whitespace-nowrap ${
                    isActive
                      ? 'bg-[#edf0f5] text-[#14161e]'
                      : 'bg-[#1c1f28] text-[#cfd4e0] border border-white/10 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span>{anim.label}</span>
                  <span className={`font-mono text-[10px] tabular-nums ${isActive ? 'text-[#4e5568]' : 'text-[#737b8e]'}`}>
                    {anim.fps}f
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 3: Expression, Speed, View Toggles & Export */}
        <div className="lg:col-span-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#9aa1b2]">
              <span className="font-medium text-[#d5d9e2]">Expression</span>
              <span className="font-mono text-[11px] tabular-nums text-[#d4a145]">
                {expressionOverride === 'auto' ? `Auto · ${exprLabel}` : exprLabel}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#1c1f28] border border-white/10 rounded-lg">
              {EXPRESSION_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playClick();
                    setExpressionOverride(opt.id);
                  }}
                  className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    expressionOverride === opt.id
                      ? 'bg-[#d4a145] text-[#14161e] font-semibold'
                      : 'text-[#a6adbf] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-[#d5d9e2] block">Playback Speed</span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#1c1f28] border border-white/10 rounded-lg">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSpeed(opt)}
                  className={`py-1.5 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap ${
                    speed === opt
                      ? 'bg-[#d4a145] text-[#14161e] font-semibold'
                      : 'text-[#a6adbf] hover:text-white'
                  }`}
                >
                  {opt}×
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFlipX((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                flipX
                  ? 'bg-[#282d3c] border-[#d4a145]/60 text-[#f5d98a]'
                  : 'bg-[#1c1f28] border-white/10 text-[#b8bfd0] hover:text-white'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span>Flip X</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                showGrid
                  ? 'bg-[#282d3c] border-[#d4a145]/60 text-[#f5d98a]'
                  : 'bg-[#1c1f28] border-white/10 text-[#b8bfd0] hover:text-white'
              }`}
            >
              <Grid3x3 className="w-3.5 h-3.5" />
              <span>Pixel Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setShowProps((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                showProps
                  ? 'bg-[#282d3c] border-white/25 text-[#edf0f5]'
                  : 'bg-[#1c1f28] border-white/10 text-[#7d8597] hover:text-white'
              }`}
            >
              Props: {showProps ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => setShowShadow((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                showShadow
                  ? 'bg-[#282d3c] border-white/25 text-[#edf0f5]'
                  : 'bg-[#1c1f28] border-white/10 text-[#7d8597] hover:text-white'
              }`}
            >
              Shadow: {showShadow ? 'On' : 'Off'}
            </button>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleExportFrame}
              className="w-full py-2.5 px-4 rounded-lg border border-white/15 bg-[#1c1f28] hover:bg-[#252936] text-xs font-medium text-[#edf0f5] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#d4a145]" />
              <span>Download Frame PNG (512×512)</span>
            </button>
            <p className="text-[11px] text-[#7b8396] text-center">
              Keys: Space to pause · Arrows to step frame · F to flip · Esc to exit fullscreen
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
