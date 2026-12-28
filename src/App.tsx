import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { CodeGuide } from './components/CodeGuide';
import { LiveStage } from './components/LiveStage';
import { MouseShowcase } from './components/MouseShowcase';
import { PaletteInspector } from './components/PaletteInspector';
import { exportFullSpriteSheet, SpriteSheetGrid } from './components/SpriteSheetGrid';
import { AnimationId } from './pixel/animations';
import { MouseStoryMode } from './pixel/mouseRenderer';
import { BackdropId, buildPalette, EyeColorId, VestThemeId } from './pixel/palettes';
import { playClick } from './pixel/sound';

export default function App() {
  const [activeAnimId, setActiveAnimId] = useState<AnimationId>('idle');
  const [activePoseId, setActivePoseId] = useState<string | null>(null);
  const [backdrop, setBackdrop] = useState<BackdropId>('bar');
  const [mouseMode, setMouseMode] = useState<MouseStoryMode>('scene');
  const [vestTheme, setVestTheme] = useState<VestThemeId>('burgundy');
  const [eyeColor, setEyeColor] = useState<EyeColorId>('amber');
  const [soundEnabled, setSoundEnabled] = useState(false);

  const palette = useMemo(
    () => buildPalette(vestTheme, eyeColor),
    [vestTheme, eyeColor],
  );

  const handleSelectAnim = (id: AnimationId) => {
    setActivePoseId(null);
    setActiveAnimId(id);
  };

  const handleSelectPose = (poseId: string) => {
    setActivePoseId(poseId);
  };

  const handleSelectMouseMode = (mode: MouseStoryMode) => {
    setMouseMode(mode);
    if (mode !== 'hidden') {
      setActivePoseId(null);
      setActiveAnimId('idle');
      setBackdrop('bar');
    }
  };

  const handleExportHeader = () => {
    if (soundEnabled) playClick();
    exportFullSpriteSheet(palette, backdrop === 'sage' ? 'sage' : 'dark', 2);
  };

  return (
    <div className="min-h-screen bg-[#13151c] text-[#edf0f5] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#13151c]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1480px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#stage"
            className="font-display text-xl font-semibold tracking-tight text-[#edf0f5] whitespace-nowrap shrink-0"
          >
            Kuro
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#a6adbf]">
            <a
              href="#stage"
              className="hover:text-[#edf0f5] transition-colors whitespace-nowrap shrink-0"
            >
              Stage
            </a>
            <a
              href="#guest"
              className="hover:text-[#edf0f5] transition-colors whitespace-nowrap shrink-0"
            >
              Mouse Guest
            </a>
            <a
              href="#sheet"
              className="hover:text-[#edf0f5] transition-colors whitespace-nowrap shrink-0"
            >
              Sprite Sheet
            </a>
            <a
              href="#palette"
              className="hover:text-[#edf0f5] transition-colors whitespace-nowrap shrink-0"
            >
              Palette
            </a>
            <a
              href="#guide"
              className="hover:text-[#edf0f5] transition-colors whitespace-nowrap shrink-0"
            >
              Pipeline
            </a>
          </nav>

          <button
            type="button"
            onClick={handleExportHeader}
            className="px-4 py-2 rounded-lg bg-[#d4a145] text-[#14161e] hover:bg-[#e5b55a] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Sheet</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1480px] mx-auto px-5 sm:px-8 py-6 sm:py-8">
        <LiveStage
          palette={palette}
          activeAnimId={activeAnimId}
          activePoseId={activePoseId}
          onSelectAnim={handleSelectAnim}
          backdrop={backdrop}
          onSelectBackdrop={setBackdrop}
          mouseMode={mouseMode}
          onSelectMouseMode={handleSelectMouseMode}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
        />

        <MouseShowcase
          mouseMode={mouseMode}
          onSelectMouseMode={handleSelectMouseMode}
          soundEnabled={soundEnabled}
        />

        <SpriteSheetGrid
          palette={palette}
          activePoseId={activePoseId}
          onSelectPose={handleSelectPose}
          soundEnabled={soundEnabled}
        />

        <PaletteInspector
          palette={palette}
          vestTheme={vestTheme}
          eyeColor={eyeColor}
          onChangeVestTheme={setVestTheme}
          onChangeEyeColor={setEyeColor}
          soundEnabled={soundEnabled}
        />

        <CodeGuide palette={palette} />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/10 py-6 mt-4">
        <div className="max-w-[1480px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7d8597]">
          <span>Kuro · Coded 256×256 pixel sprite engine</span>
          <span>8 looping bartender animations · 12 reference poses</span>
        </div>
      </footer>
    </div>
  );
}
