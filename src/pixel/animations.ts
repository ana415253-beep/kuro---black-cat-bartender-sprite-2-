import { CatPose } from './catRenderer';
import type { CatStoryCue } from './mouseRenderer';

export type AnimationId =
  | 'idle'
  | 'shake'
  | 'pour'
  | 'walk'
  | 'bow'
  | 'wipe'
  | 'dash'
  | 'flourish';

export type IdleViewId =
  | 'auto'
  | 'front'
  | 'threeQuarterR'
  | 'right'
  | 'back'
  | 'left'
  | 'threeQuarterL';

export const IDLE_VIEW_OPTIONS: { id: IdleViewId; label: string }[] = [
  { id: 'auto', label: 'All Views' },
  { id: 'front', label: 'Front' },
  { id: 'threeQuarterR', label: '3/4 R' },
  { id: 'right', label: 'Right' },
  { id: 'back', label: 'Back' },
  { id: 'left', label: 'Left' },
  { id: 'threeQuarterL', label: '3/4 L' },
];

const TURNAROUND_SEQUENCE: Exclude<IdleViewId, 'auto'>[] = [
  'front',
  'threeQuarterR',
  'right',
  'back',
  'left',
  'threeQuarterL',
];

/**
 * Builds an animated idle frame for any camera angle (Front, 3/4 R/L, Right, Left, Back).
 */
export function buildIdlePoseForView(
  view: Exclude<IdleViewId, 'auto'>,
  frameIndex: number,
  totalFrames: number,
): CatPose {
  const p = frameIndex / Math.max(1, totalFrames);
  const a = p * Math.PI * 2;
  const bob = Math.sin(a) * 0.65;
  const tailWave = Math.sin(a) * 3.0;
  const earTw = frameIndex === 3 ? 1.0 : 0;

  if (view === 'right' || view === 'left') {
    const flip = view === 'left';
    return {
      flipX: flip,
      headView: 'side',
      headX: 31.2,
      headY: 16.0 + bob,
      eyeState: blinkState(p),
      expression: p > 0.86 && p < 0.94 ? 'blink' : 'calm',
      earTwitchR: earTw,
      torsoTop: { x: 30.8, y: 22.0 + bob },
      torsoBot: { x: 30.5, y: 35.0 + bob * 0.55 },
      torsoWidthTop: 4.3,
      torsoWidthBot: 3.9,
      torsoMode: 'side',
      showApron: true,
      apronLength: 8.8,
      apronSway: Math.sin(a) * 0.4,
      leftArm: {
        mid: { x: 28.8, y: 29.2 + bob },
        end: { x: 29.8, y: 34.8 + bob * 0.5 },
        layer: 'back',
        inPocket: true,
      },
      rightArm: {
        mid: { x: 29.4, y: 29.0 + bob },
        end: { x: 30.8, y: 34.6 + bob * 0.5 },
        layer: 'front',
        inPocket: true,
      },
      leftLeg: {
        mid: { x: 30.2, y: 44.5 },
        end: { x: 29.4, y: 53.5 },
        footDir: 1,
        layer: 'back',
      },
      rightLeg: {
        mid: { x: 31.6, y: 44.5 },
        end: { x: 31.8, y: 53.5 },
        footDir: 1,
        layer: 'front',
      },
      tail: {
        start: { x: 27.6, y: 35.0 + bob * 0.4 },
        c1: { x: 19.5, y: 36.5 + tailWave * 0.35 },
        c2: { x: 14.0, y: 32.5 + tailWave * 0.9 },
        tip: { x: 12.5, y: 27.5 + tailWave },
        layer: 'back',
      },
      shadowX: 31.0,
      shadowY: 56,
      shadowRx: 9.0,
      shadowRy: 2.4,
    };
  }

  if (view === 'back') {
    return {
      headView: 'back',
      headX: 31.0,
      headY: 16.0 + bob,
      earTwitchL: earTw * 0.8,
      torsoTop: { x: 31.0, y: 22.0 + bob },
      torsoBot: { x: 31.0, y: 35.0 + bob * 0.6 },
      torsoWidthTop: 5.5,
      torsoWidthBot: 4.5,
      torsoMode: 'back',
      showApron: true,
      apronLength: 8.6,
      apronSway: Math.sin(a) * 0.45,
      leftArm: {
        mid: { x: 24.5, y: 29.0 + bob },
        end: { x: 26.8, y: 35.2 + bob * 0.6 },
        layer: 'front',
        inPocket: true,
      },
      rightArm: {
        mid: { x: 37.5, y: 29.0 + bob },
        end: { x: 35.2, y: 35.2 + bob * 0.6 },
        layer: 'front',
        inPocket: true,
        towelOver: true,
      },
      leftLeg: {
        mid: { x: 28.8, y: 44.5 },
        end: { x: 28.0, y: 53.5 },
        footDir: -1,
        layer: 'back',
      },
      rightLeg: {
        mid: { x: 33.4, y: 44.5 },
        end: { x: 34.2, y: 53.5 },
        footDir: 1,
        layer: 'front',
      },
      tail: {
        start: { x: 31.0, y: 36.2 + bob * 0.4 },
        c1: { x: 37.0, y: 39.0 + tailWave * 0.4 },
        c2: { x: 44.0, y: 35.5 + tailWave },
        tip: { x: 47.0, y: 30.0 + tailWave * 1.1 },
        layer: 'front',
      },
      shadowX: 31.5,
      shadowY: 56,
      shadowRx: 9.5,
      shadowRy: 2.5,
    };
  }

  if (view === 'threeQuarterR' || view === 'threeQuarterL') {
    const flip = view === 'threeQuarterL';
    return {
      flipX: flip,
      headView: 'threeQuarter',
      headX: 31.4,
      headY: 16.0 + bob,
      eyeState: blinkState(p),
      expression: p > 0.86 && p < 0.94 ? 'blink' : 'smug',
      earTwitchR: earTw,
      torsoTop: { x: 31.0, y: 22.0 + bob },
      torsoBot: { x: 30.8, y: 35.0 + bob * 0.6 },
      torsoWidthTop: 5.2,
      torsoWidthBot: 4.3,
      torsoMode: 'threeQuarter',
      showApron: true,
      apronLength: 8.6,
      apronSway: Math.sin(a) * 0.45,
      leftArm: {
        mid: { x: 25.2, y: 29.0 + bob },
        end: { x: 27.6, y: 35.2 + bob * 0.6 },
        layer: 'back',
        inPocket: true,
      },
      rightArm: {
        mid: { x: 36.8, y: 29.0 + bob },
        end: { x: 34.4, y: 35.2 + bob * 0.6 },
        layer: 'front',
        inPocket: true,
        towelOver: true,
      },
      leftLeg: {
        mid: { x: 28.8, y: 44.5 },
        end: { x: 27.8, y: 53.5 },
        footDir: 1,
        layer: 'back',
      },
      rightLeg: {
        mid: { x: 33.4, y: 44.5 },
        end: { x: 34.2, y: 53.5 },
        footDir: 1,
        layer: 'front',
      },
      tail: {
        start: { x: 28.0, y: 36.0 + bob * 0.4 },
        c1: { x: 20.5, y: 37.5 + tailWave * 0.35 },
        c2: { x: 15.0, y: 33.5 + tailWave * 0.9 },
        tip: { x: 13.5, y: 29.0 + tailWave },
        layer: 'back',
      },
      shadowX: 31.2,
      shadowY: 56,
      shadowRx: 9.5,
      shadowRy: 2.5,
    };
  }

  // Default: Front view
  return {
    headView: 'front',
    headX: 31,
    headY: 16 + bob,
    eyeState: blinkState(p),
    expression: p > 0.86 && p < 0.94 ? 'blink' : 'calm',
    earTwitchR: earTw,
    torsoTop: { x: 31, y: 22 + bob },
    torsoBot: { x: 31, y: 35 + bob * 0.6 },
    torsoWidthTop: 5.5,
    torsoWidthBot: 4.5,
    torsoMode: 'front',
    showApron: true,
    apronLength: 8.5,
    apronSway: Math.sin(a) * 0.5,
    leftArm: {
      mid: { x: 24.5, y: 29 + bob },
      end: { x: 27, y: 35.5 + bob * 0.6 },
      layer: 'front',
      inPocket: true,
    },
    rightArm: {
      mid: { x: 37.5, y: 29 + bob },
      end: { x: 35, y: 35.5 + bob * 0.6 },
      layer: 'front',
      inPocket: true,
      towelOver: true,
    },
    leftLeg: {
      mid: { x: 29, y: 44.5 },
      end: { x: 28, y: 53.5 },
      footDir: -1,
      layer: 'back',
    },
    rightLeg: {
      mid: { x: 33.5, y: 44.5 },
      end: { x: 34.5, y: 53.5 },
      footDir: 1,
      layer: 'front',
    },
    tail: {
      start: { x: 34, y: 36 + bob * 0.5 },
      c1: { x: 42, y: 37 + tailWave * 0.3 },
      c2: { x: 47, y: 33 + tailWave },
      tip: { x: 49, y: 29 + tailWave * 1.1 },
      layer: 'back',
    },
    shadowX: 31.5,
    shadowY: 56,
    shadowRx: 9.5,
    shadowRy: 2.5,
  };
}

export function getTurnaroundView(stepIndex: number): Exclude<IdleViewId, 'auto'> {
  return TURNAROUND_SEQUENCE[stepIndex % TURNAROUND_SEQUENCE.length];
}

export interface AnimationDef {
  id: AnimationId;
  label: string;
  description: string;
  frames: number;
  fps: number;
  soundEvent?: 'shaker' | 'clink' | 'none';
  buildFrame: (frameIndex: number, totalFrames: number) => CatPose;
}

export interface SheetPoseDef {
  id: string;
  index: number;
  label: string;
  refNote: string;
  buildPose: (phase: number) => CatPose;
}

/**
 * Helper to create subtle living blink/ear twitch across loops.
 */
function blinkState(phase: number): 'open' | 'half' | 'blink' {
  if (phase > 0.86 && phase < 0.94) return 'blink';
  return 'open';
}

// =========================================================================
// 8 LOOPING MULTI-FRAME BARTENDER ANIMATIONS
// =========================================================================

export const ANIMATIONS: AnimationDef[] = [
  {
    id: 'idle',
    label: 'Idle',
    description: 'Relaxed stance with slow breathing, tail wave, and occasional blink.',
    frames: 8,
    fps: 6,
    soundEvent: 'none',
    buildFrame: (i, n) => {
      const p = i / n;
      const a = p * Math.PI * 2;
      const bob = Math.sin(a) * 0.7;
      const tailWave = Math.sin(a) * 3.5;
      const earTw = i === 3 ? 1.2 : 0;
      return {
        headView: 'front',
        headX: 31,
        headY: 16 + bob,
        eyeState: blinkState(p),
        expression: p > 0.86 && p < 0.94 ? 'blink' : 'calm',
        earTwitchR: earTw,
        torsoTop: { x: 31, y: 22 + bob },
        torsoBot: { x: 31, y: 35 + bob * 0.6 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.5,
        torsoMode: 'front',
        showApron: true,
        apronLength: 8.5,
        apronSway: Math.sin(a) * 0.5,
        leftArm: {
          mid: { x: 24.5, y: 29 + bob },
          end: { x: 27, y: 35.5 + bob * 0.6 },
          layer: 'front',
          inPocket: true,
        },
        rightArm: {
          mid: { x: 37.5, y: 29 + bob },
          end: { x: 35, y: 35.5 + bob * 0.6 },
          layer: 'front',
          inPocket: true,
          towelOver: true,
        },
        leftLeg: {
          mid: { x: 29, y: 44.5 },
          end: { x: 28, y: 53.5 },
          footDir: -1,
          layer: 'back',
        },
        rightLeg: {
          mid: { x: 33.5, y: 44.5 },
          end: { x: 34.5, y: 53.5 },
          footDir: 1,
          layer: 'front',
        },
        tail: {
          start: { x: 34, y: 36 + bob * 0.5 },
          c1: { x: 42, y: 37 + tailWave * 0.3 },
          c2: { x: 47, y: 33 + tailWave },
          tip: { x: 49, y: 29 + tailWave * 1.1 },
          layer: 'back',
        },
        shadowX: 31.5,
        shadowY: 56,
        shadowRx: 9.5,
        shadowRy: 2.5,
      };
    },
  },
  {
    id: 'shake',
    label: 'Shake',
    description: 'Two-handed diagonal Boston shaker snap with body recoil and frost streaks.',
    frames: 8,
    fps: 12,
    soundEvent: 'shaker',
    buildFrame: (i, n) => {
      const p = i / n;
      const a = p * Math.PI * 2;
      // Snappy forward-up ↔ back-down rhythm along a tilted shaker axis
      const raw = Math.sin(a * 2);
      const snap = Math.sign(raw) * Math.pow(Math.abs(raw), 0.75);
      const angle = -0.58 + snap * 0.2;
      const dx = Math.sin(angle);
      const dy = -Math.cos(angle);

      const shakerX = 40.2 + snap * 2.4;
      const shakerY = 19.6 - snap * 3.4;
      // Exact hand anchor coordinates locking paws onto tin base & cap dome
      const baseHandX = shakerX - dx * 3.9;
      const baseHandY = shakerY - dy * 3.9;
      const capHandX = shakerX + dx * 4.5;
      const capHandY = shakerY + dy * 4.5;

      const recoilX = -snap * 0.9;
      const bodyBounce = Math.abs(snap) * 1.1;

      return {
        headView: 'threeQuarter',
        headX: 30.8 + recoilX * 0.75,
        headY: 16.4 + bodyBounce,
        eyeState: i % 4 === 0 ? 'open' : 'half',
        expression: i % 2 === 0 ? 'excited' : 'focused',
        earTwitchL: -snap * 0.6,
        earTwitchR: snap * 0.4,
        torsoTop: { x: 30.8 + recoilX, y: 22.4 + bodyBounce },
        torsoBot: { x: 29.8 + recoilX * 0.2, y: 35 + bodyBounce * 0.55 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.5,
        torsoMode: 'threeQuarter',
        showApron: true,
        apronLength: 8.5,
        apronSway: recoilX * 1.4,
        // Left paw firmly cradles the bottom metal tin
        leftArm: {
          mid: { x: 34.5 + snap * 0.9, y: 27.6 - snap * 1.1 },
          end: { x: baseHandX, y: baseHandY },
          layer: 'front',
        },
        // Right paw firmly caps the top dome
        rightArm: {
          mid: { x: 37.8 + snap * 1.2, y: 22.6 - snap * 1.6 },
          end: { x: capHandX, y: capHandY },
          layer: 'front',
        },
        leftLeg: {
          mid: { x: 26, y: 44.5 + bodyBounce * 0.35 },
          end: { x: 23.5, y: 53.5 },
          footDir: -1,
          layer: 'back',
        },
        rightLeg: {
          mid: { x: 35, y: 44 + bodyBounce * 0.35 },
          end: { x: 37, y: 53.5 },
          footDir: 1,
          layer: 'front',
        },
        tail: {
          start: { x: 27, y: 35 + bodyBounce * 0.4 },
          c1: { x: 18, y: 36 + snap * 1.6 },
          c2: { x: 14, y: 29 - snap * 2.2 },
          tip: { x: 16.5, y: 23 - snap * 1.8 },
          layer: 'back',
        },
        prop: {
          type: 'shaker',
          x: shakerX,
          y: shakerY,
          tilt: angle,
          phase: p,
          active: true,
        },
        shadowX: 30.5,
        shadowY: 56,
        shadowRx: 11.5,
        shadowRy: 2.6,
      };
    },
  },
  {
    id: 'pour',
    label: 'Pour',
    description: 'Smooth forward pour from a spirit bottle into a glass on the counter.',
    frames: 8,
    fps: 8,
    soundEvent: 'clink',
    buildFrame: (i, n) => {
      const p = i / n;
      const a = p * Math.PI * 2;
      const sway = Math.sin(a) * 0.45;
      return {
        headView: 'side',
        headX: 29.8 + sway * 0.25,
        headY: 16.8 + sway * 0.35,
        eyeState: 'focus',
        expression: 'focused',
        torsoTop: { x: 29.5 + sway * 0.25, y: 22.8 + sway * 0.3 },
        torsoBot: { x: 27.5, y: 35.5 },
        torsoWidthTop: 4.5,
        torsoWidthBot: 4.0,
        torsoMode: 'side',
        showApron: true,
        apronLength: 9,
        apronSway: 0.9,
        // Extended forward arm keeps bottle well clear of Kuro's snout!
        leftArm: {
          mid: { x: 36.2, y: 26.8 + sway * 0.4 },
          end: { x: 42.2, y: 24.5 + sway * 0.5 },
          layer: 'front',
        },
        // Supporting hand rests calmly near the base of the rocks glass on the counter
        rightArm: {
          mid: { x: 34.5, y: 33.8 },
          end: { x: 41.5, y: 38.0 },
          layer: 'back',
        },
        leftLeg: {
          mid: { x: 28, y: 45 },
          end: { x: 26, y: 53.5 },
          footDir: 1,
          layer: 'back',
        },
        rightLeg: {
          mid: { x: 31, y: 45 },
          end: { x: 32, y: 53.5 },
          footDir: 1,
          layer: 'front',
        },
        tail: {
          start: { x: 24, y: 35 },
          c1: { x: 16, y: 36 + Math.sin(a) * 2 },
          c2: { x: 11, y: 32 - Math.sin(a) * 1.5 },
          tip: { x: 13, y: 27 + Math.sin(a) * 2 },
          layer: 'back',
        },
        prop: {
          type: 'pour',
          x: 42.5,
          y: 24.5 + sway * 0.5,
          x2: 49.0,
          y2: 38.5,
          phase: p,
          active: true,
        },
        shadowX: 30,
        shadowY: 56,
        shadowRx: 10,
        shadowRy: 2.5,
      };
    },
  },
  {
    id: 'walk',
    label: 'Walk',
    description: 'Smooth grounded side-profile stride with rolling heels and trailing tail.',
    frames: 8,
    fps: 9,
    soundEvent: 'none',
    buildFrame: (i, n) => {
      const p = i / n;
      const a = p * Math.PI * 2;
      const stride = Math.sin(a);
      const liftR = Math.max(0, Math.cos(a));
      const liftL = Math.max(0, -Math.cos(a));
      // Subtle grounded bounce (down on contact, slightly up at passing)
      const bob = -Math.abs(Math.cos(a)) * 1.1;

      // Grounded heel-to-toe foot heights: stance leg always stays solidly on y=53.5
      const rFootX = 31.0 + stride * 6.8;
      const rFootY = 53.5 - liftR * 2.0;
      const lFootX = 31.0 - stride * 6.8;
      const lFootY = 53.5 - liftL * 2.0;

      // Slight forward knee bend during swing/passing phase
      const rKneeX = 31.2 + stride * 4.4 + liftR * 1.5;
      const lKneeX = 31.2 - stride * 4.4 + liftL * 1.5;

      return {
        headView: 'side',
        headX: 31.4,
        headY: 16.0 + bob,
        eyeState: blinkState(p),
        expression: p > 0.86 && p < 0.94 ? 'blink' : 'smug',
        torsoTop: { x: 31.0, y: 22.0 + bob },
        torsoBot: { x: 30.5, y: 35.0 + bob * 0.7 },
        torsoWidthTop: 4.3,
        torsoWidthBot: 3.9,
        torsoMode: 'side',
        showApron: true,
        apronLength: 8.6,
        apronSway: -stride * 1.2 - 0.8,
        // Slender counter-swinging arms anchored near side-back shoulder
        leftArm: {
          mid: { x: 29.2 - stride * 2.2, y: 28.8 + bob },
          end: { x: 30.6 - stride * 4.5, y: 34.0 + bob },
          layer: 'back',
        },
        rightArm: {
          mid: { x: 29.6 + stride * 2.2, y: 28.8 + bob },
          end: { x: 31.2 + stride * 4.6, y: 33.8 + bob },
          layer: 'front',
        },
        leftLeg: {
          mid: { x: lKneeX, y: 44.2 + bob * 0.3 - liftL * 1.0 },
          end: { x: lFootX, y: lFootY },
          footDir: 1,
          footTilt: liftL > 0.25 ? -0.9 : 0,
          showSole: liftL > 0.3,
          layer: 'back',
        },
        rightLeg: {
          mid: { x: rKneeX, y: 44.2 + bob * 0.3 - liftR * 1.0 },
          end: { x: rFootX, y: rFootY },
          footDir: 1,
          footTilt: liftR > 0.25 ? -0.9 : 0,
          showSole: liftR > 0.3,
          layer: 'front',
        },
        tail: {
          start: { x: 27.6, y: 35.0 + bob * 0.5 },
          c1: { x: 19.8, y: 36.2 + stride * 1.8 },
          c2: { x: 14.0, y: 33.0 - stride * 2.0 },
          tip: { x: 12.2, y: 28.5 + stride * 1.6 },
          layer: 'back',
        },
        shadowX: 31.2,
        shadowY: 56,
        shadowRx: 9.2 + Math.abs(stride) * 2.2,
        shadowRy: 2.4,
      };
    },
  },
  {
    id: 'bow',
    label: 'Serve Bow',
    description: 'Polite deep bartender bow presenting a glowing coupe on a tray.',
    frames: 8,
    fps: 7,
    soundEvent: 'clink',
    buildFrame: (i, n) => {
      const p = i / n;
      const dip = Math.sin(p * Math.PI); // smooth bow down and back up
      const torsoLeanX = dip * 3.0;
      const torsoLeanY = dip * 2.8;
      const headDropY = dip * 5.2;

      return {
        headView: dip > 0.4 ? 'bow' : 'threeQuarter',
        headX: 30.5 + torsoLeanX * 1.15,
        headY: 16.0 + headDropY,
        eyeState: dip > 0.55 ? 'blink' : p > 0.8 ? 'wink' : 'half',
        expression: dip > 0.4 ? 'happy' : p > 0.72 ? 'wink' : 'calm',
        torsoTop: { x: 30.0 + torsoLeanX * 0.85, y: 22.0 + torsoLeanY },
        torsoBot: { x: 28.5, y: 35.0 + dip * 0.6 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.5,
        torsoMode: 'threeQuarter',
        showApron: true,
        apronLength: 8.5,
        apronSway: -dip * 1.4,
        // Classic refined bartender bow: left hand tucked gracefully across waist
        leftArm: {
          mid: { x: 23.0 + dip * 1.6, y: 29.0 + torsoLeanY * 0.85 },
          end: { x: 28.5 + dip * 1.0, y: 32.5 + dip * 0.8 },
          layer: 'front',
        },
        // Right hand extends calmly holding serving tray level
        rightArm: {
          mid: { x: 36.5 + dip * 1.8, y: 29.5 + torsoLeanY * 0.6 },
          end: { x: 42.0 + dip * 1.8, y: 28.5 + dip * 0.4 },
          layer: 'front',
        },
        leftLeg: {
          mid: { x: 26.8, y: 44.5 },
          end: { x: 26.0, y: 53.5 },
          footDir: -1,
          layer: 'back',
        },
        rightLeg: {
          mid: { x: 31.8, y: 44.5 },
          end: { x: 33.2, y: 53.5 },
          footDir: 1,
          layer: 'front',
        },
        tail: {
          start: { x: 26.0, y: 35.0 },
          c1: { x: 17.5, y: 34.5 - dip * 4.5 },
          c2: { x: 14.5, y: 27.5 - dip * 4.0 },
          tip: { x: 18.0, y: 22.0 - dip * 2.5 },
          layer: 'back',
        },
        prop: {
          type: 'tray',
          x: 43.0 + dip * 1.8,
          y: 28.0 + dip * 0.4,
          phase: p,
        },
        shadowX: 31,
        shadowY: 56,
        shadowRx: 10.5 + dip * 1.0,
        shadowRy: 2.5,
      };
    },
  },
  {
    id: 'wipe',
    label: 'Polish',
    description: 'Holding an empty crystal coupe by the stem and buffing the bowl with linen.',
    frames: 8,
    fps: 8,
    soundEvent: 'clink',
    buildFrame: (i, n) => {
      const p = i / n;
      const a = p * Math.PI * 2;
      const bob = Math.sin(a) * 0.55;
      // Circular linen cloth motion matched precisely to drawProp('wipe')
      const clothX = Math.sin(a) * 2.6;
      const clothY = Math.cos(a * 2) * 0.7;
      const glassTilt = -0.14 + Math.sin(a) * 0.08;

      return {
        headView: 'threeQuarter',
        headX: 30.2 + Math.sin(a) * 0.35,
        headY: 16.5 + bob,
        eyeState: blinkState(p),
        expression: p > 0.86 && p < 0.94 ? 'blink' : 'calm',
        pupilDir: 1,
        pupilDown: true,
        torsoTop: { x: 30 + Math.sin(a) * 0.2, y: 22.5 + bob },
        torsoBot: { x: 29.5, y: 35.5 + bob * 0.4 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.5,
        torsoMode: 'threeQuarter',
        showApron: true,
        apronLength: 8.5,
        apronSway: Math.sin(a) * 0.45,
        // Left paw gently holds the glass stem steady
        leftArm: {
          mid: { x: 34.8, y: 31.2 + bob },
          end: { x: 40.2, y: 29.4 },
          layer: 'back',
        },
        // Right paw grips the top fold of the linen cloth swirling inside the bowl
        rightArm: {
          mid: { x: 37.2 + clothX * 0.4, y: 26.8 + clothY * 0.5 },
          end: { x: 40.5 + clothX, y: 21.6 + clothY },
          layer: 'front',
        },
        leftLeg: {
          mid: { x: 27.5, y: 45 },
          end: { x: 26.5, y: 53.5 },
          footDir: -1,
          layer: 'back',
        },
        rightLeg: {
          mid: { x: 32, y: 45 },
          end: { x: 33.5, y: 53.5 },
          footDir: 1,
          layer: 'front',
        },
        tail: {
          start: { x: 27, y: 36 },
          c1: { x: 19, y: 38 + Math.sin(a) * 1.6 },
          c2: { x: 15, y: 33 + Math.sin(a) * 2.2 },
          tip: { x: 14, y: 28 + Math.sin(a) * 1.6 },
          layer: 'back',
        },
        prop: {
          type: 'wipe',
          x: 40.5,
          y: 25.5,
          tilt: glassTilt,
          phase: p,
        },
        shadowX: 30.5,
        shadowY: 56,
        shadowRx: 10,
        shadowRy: 2.5,
      };
    },
  },
  {
    id: 'dash',
    label: 'Rush Order',
    description: 'Brisk side sprint across the bar balancing a cocktail tray level.',
    frames: 8,
    fps: 11,
    soundEvent: 'none',
    buildFrame: (i, n) => {
      const p = i / n;
      const a = p * Math.PI * 2;
      const s = Math.sin(a);
      const liftR = Math.max(0, Math.cos(a));
      const liftL = Math.max(0, -Math.cos(a));
      const bob = -Math.abs(Math.cos(a)) * 1.6;

      // Grounded sprint stride: knees drive forward naturally, back heel kicks up
      const rFootX = 30.5 + s * 9.0;
      const rFootY = 53.5 - liftR * 3.8;
      const lFootX = 30.5 - s * 9.0;
      const lFootY = 53.5 - liftL * 3.8;

      const rKneeX = 32.0 + s * 5.6 + liftR * 1.8;
      const lKneeX = 32.0 - s * 5.6 + liftL * 1.8;

      return {
        flipX: true,
        headView: 'side',
        headX: 33.0,
        headY: 16.8 + bob,
        eyeState: 'open',
        expression: 'determined',
        earTwitchR: -0.9,
        torsoTop: { x: 32.2, y: 22.8 + bob },
        torsoBot: { x: 30.0, y: 35.0 + bob * 0.7 },
        torsoWidthTop: 4.4,
        torsoWidthBot: 4.0,
        torsoMode: 'side',
        showApron: true,
        apronLength: 8.2,
        apronSway: -3.2 - s * 1.1,
        // Back arm bent neatly behind torso (runner's elbow!)
        leftArm: {
          mid: { x: 26.8 - s * 1.8, y: 28.8 + bob },
          end: { x: 23.2 - s * 2.2, y: 25.8 + bob },
          layer: 'back',
        },
        // Front waiter arm bent firmly holding serving tray level at shoulder height
        rightArm: {
          mid: { x: 35.2, y: 29.0 + bob * 0.25 },
          end: { x: 40.5, y: 23.2 + bob * 0.2 },
          layer: 'front',
        },
        leftLeg: {
          mid: { x: lKneeX, y: 42.8 + bob * 0.4 - liftL * 1.4 },
          end: { x: lFootX, y: lFootY },
          footDir: 1,
          footTilt: liftL > 0.25 ? -1.4 : 0,
          showSole: liftL > 0.25,
          layer: 'back',
        },
        rightLeg: {
          mid: { x: rKneeX, y: 42.8 + bob * 0.4 - liftR * 1.4 },
          end: { x: rFootX, y: rFootY },
          footDir: 1,
          footTilt: liftR > 0.25 ? -1.4 : 0,
          showSole: liftR > 0.25,
          layer: 'front',
        },
        tail: {
          start: { x: 27.0, y: 35.0 + bob * 0.6 },
          c1: { x: 18.8, y: 32.8 + s * 1.6 },
          c2: { x: 13.0, y: 28.0 - s * 1.6 },
          tip: { x: 11.2, y: 24.5 + s * 1.4 },
          layer: 'back',
        },
        prop: {
          type: 'tray',
          x: 41.8,
          y: 22.5 + bob * 0.2,
          phase: p,
        },
        shadowX: 30.8,
        shadowY: 56,
        shadowRx: 11.5 + Math.abs(s) * 2.0,
        shadowRy: 2.3,
      };
    },
  },
  {
    id: 'flourish',
    label: 'Flourish',
    description: 'Theatrical wide pose tossing a spinning shaker in the spotlight.',
    frames: 8,
    fps: 9,
    soundEvent: 'shaker',
    buildFrame: (i, n) => {
      const p = i / n;
      const a = p * Math.PI * 2;
      const tossY = Math.sin(p * Math.PI) * -9;
      const bob = Math.sin(a) * 0.7;

      return {
        headView: 'threeQuarter',
        headX: 31.5,
        headY: 16.5 + bob,
        eyeState: p > 0.35 && p < 0.65 ? 'wink' : 'half',
        expression: p > 0.62 ? 'wink' : p > 0.22 ? 'excited' : 'smug',
        torsoTop: { x: 31, y: 22.5 + bob },
        torsoBot: { x: 31, y: 35 + bob * 0.6 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.5,
        torsoMode: 'threeQuarter',
        showApron: true,
        apronLength: 8.5,
        apronSway: Math.sin(a) * 1.2,
        leftArm: {
          mid: { x: 24, y: 26.5 + bob },
          end: { x: 18, y: 28 + bob },
          layer: 'front',
        },
        rightArm: {
          mid: { x: 38, y: 25 + bob },
          end: { x: 40.5, y: 20 - Math.max(0, Math.sin(p * Math.PI)) * 1.5 },
          layer: 'front',
        },
        leftLeg: {
          mid: { x: 25.5, y: 44 },
          end: { x: 20.5, y: 53.5 },
          footDir: -1,
          showSole: true,
          layer: 'back',
        },
        rightLeg: {
          mid: { x: 36.5, y: 44 },
          end: { x: 41, y: 53.5 },
          footDir: 1,
          layer: 'front',
        },
        tail: {
          start: { x: 34, y: 35 },
          c1: { x: 42, y: 37 + Math.sin(a) * 1.5 },
          c2: { x: 48, y: 39 - Math.sin(a) * 2 },
          tip: { x: 50, y: 35 + Math.sin(a) * 1.5 },
          layer: 'back',
        },
        prop: {
          type: 'flourish',
          x: 41,
          y: 17.5 + tossY,
          phase: p,
          active: true,
        },
        shadowX: 31,
        shadowY: 56,
        shadowRx: 13.5,
        shadowRy: 2.5,
      };
    },
  },
];

// =========================================================================
// 12 SIGNATURE SPRITE SHEET POSES (4×3 GRID INSPIRED BY REFERENCE IMAGE)
// =========================================================================

export const SHEET_POSES: SheetPoseDef[] = [
  // Row 1
  {
    id: 'pose-01',
    index: 1,
    label: 'Polite Bow',
    refNote: 'Greeting bow · brown sole',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.45;
      return {
        headView: 'bow',
        headX: 32.5,
        headY: 20.5 + b,
        eyeState: 'half',
        expression: 'happy',
        torsoTop: { x: 31.2, y: 25.0 + b },
        torsoBot: { x: 28.0, y: 35.0 },
        torsoWidthTop: 5.8,
        torsoWidthBot: 4.6,
        torsoMode: 'threeQuarter',
        showApron: true,
        apronLength: 8.0,
        apronSway: -1.6,
        // Graceful classic bow: left hand tucked behind back, right arm across front waist
        leftArm: { mid: { x: 24.5, y: 29.5 + b * 0.6 }, end: { x: 26.5, y: 34.0 }, layer: 'back', inPocket: true },
        rightArm: { mid: { x: 36.8, y: 30.2 + b * 0.6 }, end: { x: 32.5, y: 33.8 }, layer: 'front' },
        leftLeg: { mid: { x: 27.0, y: 44.5 }, end: { x: 26.5, y: 53.5 }, footDir: -1, layer: 'back' },
        rightLeg: { mid: { x: 32.0, y: 44.5 }, end: { x: 31.5, y: 52.8 }, footDir: 1, footTilt: -1.4, showSole: true, layer: 'front' },
        tail: {
          start: { x: 25.0, y: 34.5 },
          c1: { x: 16.5, y: 32.5 + b * 2 },
          c2: { x: 15.0, y: 22.5 - b * 2 },
          tip: { x: 19.5, y: 18.0 + b },
          layer: 'back',
        },
        shadowX: 29.5,
        shadowY: 55.8,
        shadowRx: 10,
        shadowRy: 2.5,
      };
    },
  },
  {
    id: 'pose-02',
    index: 2,
    label: 'Evening Strut',
    refNote: 'Side walk · head tilted up',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.5;
      return {
        headView: 'lookUp',
        headX: 31.8,
        headY: 15.6 + b,
        eyeState: p > 0.85 ? 'blink' : 'half',
        expression: p > 0.85 ? 'blink' : 'smug',
        torsoTop: { x: 30.5, y: 21.8 + b },
        torsoBot: { x: 30.0, y: 34.8 + b * 0.5 },
        torsoWidthTop: 4.3,
        torsoWidthBot: 3.9,
        torsoMode: 'side',
        showApron: true,
        apronLength: 8.5,
        apronSway: -1.3,
        leftArm: { mid: { x: 28.8, y: 28.6 }, end: { x: 26.8, y: 34.0 }, layer: 'back' },
        rightArm: { mid: { x: 32.4, y: 28.6 }, end: { x: 33.4, y: 33.8 }, layer: 'front', towelOver: true },
        leftLeg: { mid: { x: 28.0, y: 44.0 }, end: { x: 24.5, y: 53.5 }, footDir: 1, layer: 'back' },
        rightLeg: { mid: { x: 33.0, y: 44.0 }, end: { x: 37.0, y: 52.5 }, footDir: 1, footTilt: -1.4, showSole: true, layer: 'front' },
        tail: {
          start: { x: 27.8, y: 35.0 },
          c1: { x: 19.0, y: 38.0 + b * 2 },
          c2: { x: 12.5, y: 36.0 - b * 2 },
          tip: { x: 13.5, y: 32.0 },
          layer: 'back',
        },
        shadowX: 31,
        shadowY: 56,
        shadowRx: 11,
        shadowRy: 2.3,
      };
    },
  },
  {
    id: 'pose-03',
    index: 3,
    label: 'Floor Break',
    refNote: 'Seated knees up · relaxed',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.4;
      return {
        headView: 'front',
        headX: 31,
        headY: 22.5 + b,
        eyeState: p > 0.86 ? 'blink' : 'half',
        expression: p > 0.86 ? 'blink' : 'sleepy',
        torsoTop: { x: 31, y: 29 + b },
        torsoBot: { x: 31, y: 41 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.8,
        torsoMode: 'crouch',
        showApron: true,
        apronLength: 6.5,
        leftArm: { mid: { x: 24, y: 35 }, end: { x: 27, y: 41 }, layer: 'front' },
        rightArm: { mid: { x: 38, y: 35 }, end: { x: 34, y: 41 }, layer: 'front' },
        leftLeg: { mid: { x: 23, y: 39 }, end: { x: 20, y: 49 }, footDir: -1, layer: 'back' },
        rightLeg: { mid: { x: 35, y: 40 }, end: { x: 29, y: 51 }, footDir: 0, showSole: true, layer: 'front' },
        tail: {
          start: { x: 35, y: 42 },
          c1: { x: 43, y: 42 + b * 2 },
          c2: { x: 47, y: 35 - b * 2 },
          tip: { x: 46, y: 29 },
          layer: 'back',
        },
        shadowX: 30,
        shadowY: 51.5,
        shadowRx: 13.5,
        shadowRy: 3.2,
      };
    },
  },
  {
    id: 'pose-04',
    index: 4,
    label: 'Shaker Flourish',
    refNote: 'Theatrical wide pose',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.5;
      return {
        headView: 'threeQuarter',
        headX: 32,
        headY: 16.5 + b,
        eyeState: 'wink',
        expression: 'wink',
        torsoTop: { x: 31.5, y: 22.5 + b },
        torsoBot: { x: 31, y: 34.5 + b * 0.4 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.5,
        torsoMode: 'threeQuarter',
        showApron: true,
        apronLength: 8.5,
        apronSway: 1.5,
        leftArm: { mid: { x: 24, y: 26 }, end: { x: 17.5, y: 28 }, layer: 'front' },
        rightArm: { mid: { x: 38.5, y: 27 }, end: { x: 36, y: 20.5 }, layer: 'front' },
        leftLeg: { mid: { x: 25, y: 44 }, end: { x: 19, y: 53.5 }, footDir: -1, showSole: true, layer: 'back' },
        rightLeg: { mid: { x: 37, y: 44 }, end: { x: 42.5, y: 53.5 }, footDir: 1, layer: 'front' },
        tail: {
          start: { x: 34, y: 35 },
          c1: { x: 43, y: 36 + b * 2 },
          c2: { x: 47, y: 39 },
          tip: { x: 49, y: 36 },
          layer: 'back',
        },
        prop: {
          type: 'shaker',
          x: 37,
          y: 19,
          tilt: -0.6,
          phase: p,
          active: true,
        },
        shadowX: 31,
        shadowY: 56,
        shadowRx: 14,
        shadowRy: 2.5,
      };
    },
  },

  // Row 2
  {
    id: 'pose-05',
    index: 5,
    label: 'Low Crouch',
    refNote: 'Compact rest between pours',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.4;
      return {
        headView: 'front',
        headX: 31,
        headY: 22.5 + b,
        eyeState: p > 0.85 ? 'blink' : 'half',
        expression: p > 0.85 ? 'blink' : 'sleepy',
        torsoTop: { x: 31, y: 29 + b },
        torsoBot: { x: 31, y: 41.5 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 5.2,
        torsoMode: 'crouch',
        showApron: true,
        apronLength: 6.5,
        leftArm: { mid: { x: 24.5, y: 36 }, end: { x: 28, y: 42 }, layer: 'front' },
        rightArm: { mid: { x: 37.5, y: 36 }, end: { x: 34, y: 42 }, layer: 'front' },
        leftLeg: { mid: { x: 24.5, y: 39.5 }, end: { x: 26, y: 50 }, footDir: -1, layer: 'back' },
        rightLeg: { mid: { x: 36.5, y: 39.5 }, end: { x: 34, y: 50.5 }, footDir: -1, layer: 'front' },
        tail: {
          start: { x: 26, y: 44 },
          c1: { x: 16, y: 44 + b * 2 },
          c2: { x: 13, y: 37 - b * 2 },
          tip: { x: 15, y: 32 },
          layer: 'back',
        },
        shadowX: 31,
        shadowY: 53,
        shadowRx: 11,
        shadowRy: 3.1,
      };
    },
  },
  {
    id: 'pose-06',
    index: 6,
    label: 'Bar Lunge',
    refNote: 'Deep dynamic crouch',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.4;
      return {
        headView: 'threeQuarter',
        headX: 37,
        headY: 22.5 + b,
        eyeState: 'open',
        expression: 'determined',
        torsoTop: { x: 34, y: 27.5 + b },
        torsoBot: { x: 27, y: 38.5 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.8,
        torsoMode: 'threeQuarter',
        showApron: true,
        apronLength: 7.5,
        apronSway: -2.5,
        leftArm: { mid: { x: 24, y: 32 }, end: { x: 28, y: 36 }, layer: 'back' },
        rightArm: { mid: { x: 40, y: 32 }, end: { x: 38, y: 38 }, layer: 'front' },
        leftLeg: { mid: { x: 21, y: 44 }, end: { x: 22, y: 52 }, footDir: 1, layer: 'back' },
        rightLeg: { mid: { x: 39, y: 41 }, end: { x: 33, y: 52 }, footDir: 1, layer: 'front' },
        tail: {
          start: { x: 24, y: 38 },
          c1: { x: 15, y: 39 + b * 2 },
          c2: { x: 12, y: 33 },
          tip: { x: 17, y: 29 },
          layer: 'back',
        },
        shadowX: 30.5,
        shadowY: 54.5,
        shadowRx: 13.5,
        shadowRy: 2.8,
      };
    },
  },
  {
    id: 'pose-07',
    index: 7,
    label: 'Idle Lean',
    refNote: 'Classic standing · hands in pockets',
    buildPose: (p) => ANIMATIONS[0].buildFrame(Math.round(p * 7), 8),
  },
  {
    id: 'pose-08',
    index: 8,
    label: 'Counter Sit',
    refNote: 'Leaning back · legs stretched',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.4;
      return {
        headView: 'front',
        headX: 33,
        headY: 16.5 + b,
        eyeState: p > 0.85 ? 'blink' : 'half',
        expression: p > 0.85 ? 'blink' : 'smug',
        torsoTop: { x: 33, y: 23 + b },
        torsoBot: { x: 31, y: 35.5 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.5,
        torsoMode: 'threeQuarter',
        showApron: true,
        apronLength: 7.5,
        apronSway: -1.5,
        leftArm: { mid: { x: 29, y: 29 }, end: { x: 30, y: 34.5 }, layer: 'back', inPocket: true },
        rightArm: { mid: { x: 38.5, y: 30 }, end: { x: 39.5, y: 36 }, layer: 'front' },
        leftLeg: { mid: { x: 22.5, y: 42 }, end: { x: 15, y: 52 }, footDir: -1, layer: 'back' },
        rightLeg: { mid: { x: 26, y: 43 }, end: { x: 18, y: 53.5 }, footDir: -1, layer: 'front' },
        tail: {
          start: { x: 35, y: 36 },
          c1: { x: 42, y: 37 + b * 2 },
          c2: { x: 48, y: 35 },
          tip: { x: 52, y: 31 },
          layer: 'back',
        },
        prop: {
          type: 'coupe',
          x: 42,
          y: 33,
          phase: p,
        },
        shadowX: 28,
        shadowY: 55.5,
        shadowRx: 14,
        shadowRy: 2.5,
      };
    },
  },

  // Row 3
  {
    id: 'pose-09',
    index: 9,
    label: 'Serve Step',
    refNote: 'Front strut · brown sole',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.5;
      return {
        headView: 'front',
        headX: 31.5,
        headY: 16.5 + b,
        eyeState: 'half',
        expression: 'happy',
        torsoTop: { x: 31.5, y: 22.5 + b },
        torsoBot: { x: 31, y: 35.5 },
        torsoWidthTop: 5.5,
        torsoWidthBot: 4.5,
        torsoMode: 'front',
        showApron: true,
        apronLength: 8.5,
        apronSway: -1.0,
        leftArm: { mid: { x: 24, y: 28 }, end: { x: 22, y: 33.5 }, layer: 'front', towelOver: true },
        rightArm: { mid: { x: 37.5, y: 29 }, end: { x: 36.5, y: 34.5 }, layer: 'back', inPocket: true },
        leftLeg: { mid: { x: 27, y: 44 }, end: { x: 22.5, y: 52 }, footDir: -1, footTilt: -2.0, showSole: true, layer: 'front' },
        rightLeg: { mid: { x: 35, y: 42.5 }, end: { x: 34.5, y: 48.5 }, footDir: 0, showSole: true, layer: 'back' },
        tail: {
          start: { x: 34, y: 36 },
          c1: { x: 42, y: 38 + b * 2 },
          c2: { x: 46, y: 33 },
          tip: { x: 44, y: 27 },
          layer: 'back',
        },
        shadowX: 29,
        shadowY: 56,
        shadowRx: 10.5,
        shadowRy: 2.6,
      };
    },
  },
  {
    id: 'pose-10',
    index: 10,
    label: 'Order Dash',
    refNote: 'Running left · holding tray',
    buildPose: (p) => ANIMATIONS[6].buildFrame(1, 8),
  },
  {
    id: 'pose-11',
    index: 11,
    label: 'Over Shoulder',
    refNote: 'Aloof glance · slate shadow',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.4;
      return {
        flipX: true,
        headView: 'overShoulder',
        headX: 30.5,
        headY: 16 + b,
        eyeState: p > 0.85 ? 'blink' : 'open',
        expression: p > 0.85 ? 'blink' : 'smug',
        torsoTop: { x: 31, y: 22 + b },
        torsoBot: { x: 31, y: 35 },
        torsoWidthTop: 4.5,
        torsoWidthBot: 4.0,
        torsoMode: 'side',
        showApron: true,
        apronLength: 9.2,
        apronSway: -0.6,
        leftArm: { mid: { x: 30.8, y: 29 }, end: { x: 30.5, y: 34.5 }, layer: 'front', towelOver: true },
        rightArm: { mid: { x: 31.8, y: 29 }, end: { x: 31.8, y: 34 }, layer: 'back', inPocket: true },
        leftLeg: { mid: { x: 30, y: 44.5 }, end: { x: 29, y: 53.5 }, footDir: 1, layer: 'back' },
        rightLeg: { mid: { x: 32, y: 44.5 }, end: { x: 32.5, y: 53.5 }, footDir: 1, layer: 'front' },
        // Tail curls properly out from the back hip (away from facing feet!)
        tail: {
          start: { x: 27.5, y: 35.5 },
          c1: { x: 20.0, y: 38.0 + b * 2 },
          c2: { x: 15.0, y: 41.5 },
          tip: { x: 13.0, y: 43.0 },
          layer: 'back',
        },
        shadowX: 28.5,
        shadowY: 56,
        shadowRx: 11.5,
        shadowRy: 2.5,
        shadowStyle: 'slate',
      };
    },
  },
  {
    id: 'pose-12',
    index: 12,
    label: 'Late Closing',
    refNote: 'Slow walk · hands behind back',
    buildPose: (p) => {
      const a = p * Math.PI * 2;
      const b = Math.sin(a) * 0.4;
      return {
        flipX: true,
        headView: 'lookDown',
        headX: 31.8,
        headY: 16.2 + b,
        eyeState: 'half',
        expression: 'sleepy',
        torsoTop: { x: 30.8, y: 22.2 + b },
        torsoBot: { x: 30, y: 35 },
        torsoWidthTop: 4.3,
        torsoWidthBot: 3.9,
        torsoMode: 'side',
        showApron: true,
        apronLength: 9,
        apronSway: -1.0,
        leftArm: { mid: { x: 28.2, y: 28.5 }, end: { x: 27.2, y: 34.5 }, layer: 'back' },
        rightArm: { mid: { x: 29.2, y: 29 }, end: { x: 29.5, y: 35 }, layer: 'front', inPocket: true },
        leftLeg: { mid: { x: 28.5, y: 44.5 }, end: { x: 27.5, y: 53.5 }, footDir: 1, layer: 'back' },
        rightLeg: { mid: { x: 31.5, y: 44.5 }, end: { x: 33, y: 52.5 }, footDir: 1, footTilt: -1.4, showSole: true, layer: 'front' },
        tail: {
          start: { x: 27, y: 35 },
          c1: { x: 18, y: 37 + b * 2 },
          c2: { x: 13, y: 41 },
          tip: { x: 10, y: 42 },
          layer: 'back',
        },
        shadowX: 31,
        shadowY: 56,
        shadowRx: 9.5,
        shadowRy: 2.3,
      };
    },
  },
];

/**
 * Choreographs Kuro as the tall bar customer sitting right on barstool #2
 * in a true right-facing side profile wearing a casual after-work outfit.
 */
export function buildCatStoryPose(cue: CatStoryCue, timeSec: number): CatPose {
  const a = timeSec * 2.15;
  const isAngry = cue.action === 'angry';
  const isAnnoyed = cue.action === 'annoyed';
  const isTease = cue.action === 'tease';
  const isSigh = cue.action === 'sigh';
  const isTired = cue.action === 'tired';
  const isExcited = cue.action === 'excited';
  const isPleading = cue.action === 'pleading';

  const bounce = isAngry
    ? Math.sin(timeSec * 14) > 0 ? -0.55 : 0
    : isExcited
      ? Math.abs(Math.sin(timeSec * 6.8)) * -0.85
      : isPleading
        ? Math.sin(timeSec * 3.8) * 0.25
        : 0;
  const sighDrop = isSigh
    ? (cue.sigh ?? 0) > 0.25
      ? 0.55 + Math.sin((cue.sigh ?? 0) * Math.PI) * 0.22
      : -0.35
    : isTired
      ? 0.48 + Math.sin(timeSec * 1.4) * 0.14
      : 0;
  const speakNod = cue.dialogue && !isSigh ? Math.sin(timeSec * 6.4) * 0.18 : 0;
  const bob = Math.sin(a) * 0.38 + bounce + sighDrop;
  const leanX =
    (isTease ? 0.55 : isAngry ? 0.45 : isPleading ? 0.65 : isExcited ? 0.45 : 0) +
    Math.sin(a * 0.7) * 0.12;

  // Realistic expression-driven feline tail physics (shape, height, stiffness & tip lag)
  const tailStart = { x: 27.2, y: 35.2 };
  let tailC1 = { x: 20.6, y: 34.0 };
  let tailC2 = { x: 17.4, y: 27.6 };
  let tailTip = { x: 19.8, y: 23.0 };

  if (isExcited) {
    // High upright happy question-mark tail held clearly behind the head with bouncy wag
    const w = Math.sin(timeSec * 5.6);
    const tipLag = Math.sin(timeSec * 5.6 - 0.85);
    tailC1 = { x: 19.6, y: 28.0 + w * 0.4 };
    tailC2 = { x: 16.0 + w * 0.9, y: 17.5 + Math.abs(tipLag) * 0.5 };
    tailTip = { x: 19.6 + tipLag * 1.6, y: 12.6 + Math.abs(tipLag) * 0.8 };
  } else if (isTease) {
    // Confident high-arched hypnotic S-swish
    const w = Math.sin(timeSec * 2.6);
    const lag = Math.sin(timeSec * 2.6 - 0.9);
    tailC1 = { x: 20.2, y: 31.2 + w * 0.7 };
    tailC2 = { x: 16.4 + w * 1.2, y: 22.0 + w * 0.8 };
    tailTip = { x: 21.8 + lag * 2.6, y: 18.8 + Math.cos(timeSec * 2.6 - 0.9) * 1.4 };
  } else if (isPleading) {
    // Softly lifted hopeful curve with gentle swaying tip
    const w = Math.sin(timeSec * 2.2);
    const lag = Math.sin(timeSec * 2.2 - 0.8);
    tailC1 = { x: 20.8, y: 33.4 + w * 0.5 };
    tailC2 = { x: 17.6 + w * 0.8, y: 25.4 + w * 0.7 };
    tailTip = { x: 21.0 + lag * 1.5, y: 21.2 + Math.abs(lag) * 0.6 };
  } else if (isSigh) {
    // Inhale lift followed by smooth low drooping exhale
    const sp = cue.sigh ?? 0;
    const drop = sp < 0.25 ? -sp * 5.0 : -1.25 + ((sp - 0.25) / 0.75) * 8.6;
    const w = Math.sin(timeSec * 1.2) * (1 - sp * 0.6);
    tailC1 = { x: 21.0, y: 34.4 + drop * 0.45 };
    tailC2 = { x: 17.8 + w * 0.4, y: 31.0 + drop * 1.15 };
    tailTip = { x: 15.8 + w * 0.8, y: 28.5 + drop * 1.95 };
  } else if (isTired) {
    // Heavy low drooping tail behind the stool with occasional lazy tip flick
    const lazy = Math.sin(timeSec * 0.85);
    const flick = Math.pow(Math.max(0, Math.sin(timeSec * 1.7)), 6) * 1.4;
    tailC1 = { x: 21.8, y: 37.8 + lazy * 0.3 };
    tailC2 = { x: 18.4, y: 41.6 + lazy * 0.4 };
    tailTip = { x: 15.0 + lazy * 0.5, y: 43.8 - flick };
  } else if (isAnnoyed) {
    // Tense low-horizontal tail with sharp rhythmic tip snaps
    const raw = Math.sin(timeSec * 4.4);
    const snap = Math.sign(raw) * Math.pow(Math.abs(raw), 0.42);
    tailC1 = { x: 20.0, y: 34.6 + snap * 0.4 };
    tailC2 = { x: 15.6, y: 33.0 + snap * 1.4 };
    tailTip = { x: 13.4 + Math.abs(snap) * 0.5, y: 30.8 + snap * 3.0 };
  } else if (isAngry) {
    // Rigid arched-then-whipping rapid aggressive lash
    const raw = Math.sin(timeSec * 9.5);
    const lash = Math.sign(raw) * Math.pow(Math.abs(raw), 0.35);
    tailC1 = { x: 19.2, y: 30.8 + lash * 0.8 };
    tailC2 = { x: 14.6, y: 34.2 + lash * 1.8 };
    tailTip = { x: 12.6, y: 26.8 + lash * 3.6 };
  } else {
    // Calm relaxed languid S-curve
    const w = Math.sin(timeSec * 1.6);
    const lag = Math.sin(timeSec * 1.6 - 0.85);
    tailC1 = { x: 20.6, y: 34.0 + w * 0.6 };
    tailC2 = { x: 17.4 + w * 0.9, y: 27.6 + w * 1.1 };
    tailTip = { x: 19.8 + lag * 2.0, y: 23.0 + lag * 1.3 };
  }
  const blink = (cue.action === 'calm' || isTired) && (timeSec % 4.4) > 4.24;

  // Gentle organic ear micro-twitches
  const microTwitch = (timeSec % 5.2) > 5.04 ? 0.6 : 0;
  const earTwitchL = isAngry
    ? (Math.sin(timeSec * 12) > 0 ? 0.95 : 0.15)
    : isPleading
      ? Math.sin(timeSec * 3.2) * 0.25
      : 0;
  const earTwitchR =
    isExcited
      ? 0.55 + Math.abs(Math.sin(timeSec * 7.2)) * 0.55
      : (isTease && (timeSec % 2.4) > 2.08)
        ? 0.85
        : isAngry && Math.sin(timeSec * 12) > 0
          ? 0.95
          : microTwitch;

  const armWave = isExcited ? Math.sin(timeSec * 7.2) * 0.65 : isPleading ? Math.sin(timeSec * 3.6) * 0.3 : 0;

  const expression: CatPose['expression'] = isAngry
    ? 'angry'
    : isAnnoyed
      ? 'annoyed'
      : isSigh
        ? 'sigh'
        : isTired
          ? 'tired'
          : isExcited
            ? 'excited'
            : isPleading
              ? 'pleading'
              : isTease
                ? 'smug'
                : blink
                  ? 'blink'
                  : 'calm';

  const eyeState: CatPose['eyeState'] =
    blink || isSigh ? 'blink' : isTease || isAnnoyed || isTired ? 'half' : 'open';

  return {
    headView: 'side',
    headX: 31.6 + leanX,
    headY: 16.0 + bob + speakNod,
    eyeState,
    expression,
    pupilDir: cue.pupilDir,
    pupilDown: cue.pupilDown,
    sigh: cue.sigh,
    angerPulse: cue.angerPulse,
    earTwitchL,
    earTwitchR,
    torsoTop: { x: 30.8 + leanX * 0.45, y: 22.0 + bob },
    torsoBot: { x: 30.2, y: 35.0 + bob * 0.25 },
    torsoWidthTop: 4.4,
    torsoWidthBot: 4.0,
    torsoMode: 'side',
    outfit: 'casual',
    showApron: false, // Customer Kuro wears his casual after-work jacket & loosened tie!
    // Natural right-facing side-profile arms resting on lap (lively forward gestures when angry/excited/pleading)
    leftArm: {
      mid: { x: 30.8 + leanX * 0.25, y: 29.0 + bob * 0.5 },
      end: isAngry
        ? { x: 37.0, y: 30.6 + bob * 0.7 }
        : isExcited
          ? { x: 37.0, y: 29.8 + bob * 0.7 + armWave }
          : isPleading
            ? { x: 36.8, y: 31.4 + bob * 0.6 + armWave }
            : { x: 36.0, y: 34.0 + bob * 0.4 },
      layer: 'back',
    },
    rightArm: {
      mid: { x: 29.6 + leanX * 0.25, y: 29.5 + bob * 0.5 },
      end: isAngry
        ? { x: 37.8, y: 29.2 + bob * 0.8 }
        : isExcited
          ? { x: 38.2, y: 28.6 + bob * 0.8 - armWave * 0.7 }
          : isPleading
            ? { x: 37.4, y: 30.8 + bob * 0.6 + armWave }
            : isTease
              ? { x: 36.8, y: 32.8 + bob * 0.4 }
              : { x: 35.8, y: 34.8 + bob * 0.4 },
      layer: 'front',
    },
    // Tall seated side-profile legs bent over the front stool cushion dangling to the floor
    leftLeg: {
      mid: { x: 37.8, y: 36.6 },
      end: { x: 38.6 + Math.sin(a * 0.6) * 0.2, y: 44.3 },
      footDir: 1,
      layer: 'back',
    },
    rightLeg: {
      mid: { x: 36.2, y: 37.0 },
      end: { x: 37.0 - Math.sin(a * 0.6) * 0.2, y: 44.6 },
      footDir: 1,
      layer: 'front',
    },
    // Expression-driven realistic feline tail curling behind the stool
    tail: {
      start: tailStart,
      c1: tailC1,
      c2: tailC2,
      tip: tailTip,
      layer: 'back',
    },
    shadowX: 31,
    shadowY: 47,
    shadowRx: 8,
    shadowRy: 2,
    hideShadow: true,
  };
}
