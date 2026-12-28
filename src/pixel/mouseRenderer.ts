import { BarstoolState } from './barBackdrop';
import { PixelBuffer } from './buffer';

export type MouseOutfit = 'adventurer' | 'sword' | 'bare' | 'bartender';
export type MouseExpression =
  | 'determined'
  | 'surprised'
  | 'strain'
  | 'happy'
  | 'neutral'
  | 'sigh'
  | 'annoyed'
  | 'angry'
  | 'tease'
  | 'confused'
  | 'thinking';
export type MouseStoryMode = 'hidden' | 'scene' | 'sit';

export interface CatStoryCue {
  action: 'calm' | 'sigh' | 'annoyed' | 'angry' | 'tease' | 'tired' | 'excited' | 'pleading';
  pupilDir: -1 | 0 | 1;
  pupilDown: boolean;
  dialogue?: string;
  mood?: 'normal' | 'annoyed' | 'angry' | 'tease' | 'tired' | 'excited' | 'pleading';
  sigh?: number;
  sighTag?: boolean;
  angerPulse?: boolean;
}

export interface MouseStoryOption {
  id: MouseStoryMode;
  label: string;
}

export const MOUSE_STORY_OPTIONS: MouseStoryOption[] = [
  { id: 'scene', label: 'Full Scene' },
  { id: 'sit', label: 'Bar Chat' },
  { id: 'hidden', label: 'Solo Kuro' },
];

export interface MousePose {
  outfit: MouseOutfit;
  expression: MouseExpression;
  /** Facing angle in radians: 0 = front (toward player), PI/2 = right, PI = back (facing bar), 3PI/2 = left */
  yaw?: number;
  /** Tilt gaze subtly upward (e.g., looking up at Kuro behind the bar counter) */
  lookUp?: boolean;
  facing?: 1 | -1;
  earBounceL?: number;
  earBounceR?: number;
  bodyBob?: number;
  headTilt?: number;
  armPose: 'idle' | 'walk' | 'reachUp' | 'grab' | 'flail' | 'sit' | 'sword' | 'polish' | 'serve';
  armPhase?: number;
  legPose: 'stand' | 'walk' | 'kick' | 'climb' | 'dangle' | 'wide';
  legPhase?: number;
  scarfWave?: number;
  tailPhase?: number;
  sweat?: number;
  dust?: number;
  /** 0..1 strain/effort cues (flattened ears, hunched shoulders, radiating strain ticks) */
  effort?: number;
  /** 0..1 sigh exhale breath puff progress */
  sigh?: number;
  /** Render pixel-art question mark beside head when confused */
  questionMark?: boolean;
  /** 0..3 animated thinking dots floating on top of head */
  thinkDots?: number;
  clipBottomY?: number;
}

// Palette matching the user's reference rat/mouse while harmonizing with the muted-purple bar
export const MOUSE_PAL = {
  outline: '#15111e',
  furBase: '#8e93ba',
  furLight: '#b3b8db',
  furPale: '#d4d8f2',
  furShade: '#626687',
  earInner: '#474666',
  scarfBase: '#c9382c',
  scarfLight: '#e85c42',
  scarfDark: '#8a221d',
  leatherBase: '#7a4d35',
  leatherLight: '#a16a4b',
  leatherDark: '#4a2c1e',
  belt: '#3b241b',
  brass: '#d4a657',
  shirt: '#dce0f5',
  shirtShade: '#a8b0cc',
  bladeLight: '#dce6f7',
  bladeMid: '#a7b2cf',
  bladeDark: '#646e8c',
  boot: '#38231c',
  bootLight: '#694333',
  bootSole: '#8a6856',
  sweat: '#8dd4f5',
  sweatHi: '#e8f9ff',
  dust: '#a69ab8',
};

function drawLimb(
  target: PixelBuffer,
  x0: number,
  y0: number,
  xm: number,
  ym: number,
  x1: number,
  y1: number,
  r0: number,
  r1: number,
  r2: number,
  base: string,
  shade: string,
  highlight: string,
  outline: string,
  tipColor?: string,
  tipRadius = 1.4,
): void {
  const layer = new PixelBuffer(target.width, target.height);
  layer.capsule(x0, y0, xm, ym, r0, r1, base);
  layer.capsule(xm, ym, x1, y1, r1, r2, base);
  layer.line(x0 + 0.5, y0 + 0.3, xm + 0.5, ym + 0.3, shade);
  layer.line(x0 - 0.5, y0 - 0.3, xm - 0.5, ym - 0.3, highlight);
  if (tipColor) {
    layer.disc(x1, y1, tipRadius, tipColor);
  }
  layer.outline(outline);
  target.blit(layer, 0, 0);
}

/**
 * Renders the adventurer rat/mouse with sleek humanoid proportions matching Kuro's
 * cat renderer style (articulated arms/knees, tapered waist, scarf, boots, rim light)
 * scaled SHORT (~38px tall vs Kuro's ~78px) on a 44×46 buffer.
 * Supports smooth 360° `yaw` rotation (front / 3-4 / side / 3-4 back / back).
 * Local center X = 22, ear tips ≈ y 3, hips ≈ y 29, standing feet bottom ≈ y 41.
 */
export function renderMouse(pose: MousePose): PixelBuffer {
  const W = 44;
  const H = 46;
  const buf = new PixelBuffer(W, H);
  const P = MOUSE_PAL;

  const cx = 22;
  const by = Math.round(pose.bodyBob ?? 0);
  const lookShiftY = pose.lookUp ? -1 : 0;
  const hy = 12 + by + Math.round(pose.headTilt ?? 0) + lookShiftY;
  const earL = Math.round(pose.earBounceL ?? 0);
  const earR = Math.round(pose.earBounceR ?? 0);
  const effort = pose.effort ?? 0;
  const isStraining = effort > 0.2;
  const isAngry = pose.expression === 'angry';
  const earPinchY = isStraining ? 1.4 : isAngry ? 0.8 : 0;
  const earPinchX = isStraining ? 0.9 : 0;
  const hunchY = isStraining ? -1 : 0;
  const tailP = pose.tailPhase ?? 0;
  const scarfW = pose.scarfWave ?? 0;
  const legP = pose.legPhase ?? 0;
  const armP = pose.armPhase ?? 0;
  const isBare = pose.outfit === 'bare';
  const isBartender = pose.outfit === 'bartender';

  // Normalize yaw into [0, 2PI)
  const rawYaw = pose.yaw ?? 0;
  const yaw = ((rawYaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const sinY = Math.sin(yaw); // +1 = facing right, -1 = facing left
  const cosY = Math.cos(yaw); // +1 = facing viewer (front), -1 = facing bar (back)
  const absSin = Math.abs(sinY);
  const sideDir: 1 | -1 = sinY >= 0 ? 1 : -1;

  const isPureBack = cosY < -0.78;
  const isBackSide = cosY < 0; // back or 3/4 back
  const isSideProfile = absSin >= 0.78;
  const is3QBack = isBackSide && !isPureBack && !isSideProfile;
  const is3QFront = !isBackSide && absSin >= 0.34 && !isSideProfile;

  // Tail attachment rotates opposite the character's facing direction
  const tailAttachX = cx - sinY * 4.2;
  const tailSideDir = isPureBack
    ? Math.sin(tailP * Math.PI * 2) >= 0 ? 1 : -1
    : pose.outfit === 'sword' && absSin < 0.2
      ? -1
      : -sideDir || 1;
  const tw = Math.sin(tailP * Math.PI * 2) * 2.2;

  const drawTail = () => {
    const tailLayer = new PixelBuffer(W, H);
    if (isPureBack) {
      // Sinuous tail curving straight off lower back toward viewer-right/left
      const bend = Math.sin(tailP * Math.PI * 2) * 5.0;
      tailLayer.quadBezier(
        { x: cx, y: 29 + by },
        { x: cx + bend * 1.1, y: 34 + by },
        { x: cx + bend * 1.5, y: 26 + by + Math.cos(tailP * Math.PI * 2) * 1.5 },
        1.15,
        0.75,
        P.furShade,
        14,
      );
      tailLayer.quadBezier(
        { x: cx + bend * 1.5, y: 26 + by + Math.cos(tailP * Math.PI * 2) * 1.5 },
        { x: cx + bend * 1.7, y: 21 + by },
        { x: cx + bend * 1.1, y: 19 + by },
        0.75,
        0.55,
        P.furBase,
        10,
      );
    } else {
      const td = tailSideDir;
      tailLayer.quadBezier(
        { x: tailAttachX, y: 28 + by },
        { x: tailAttachX + td * 8.5, y: 30 + by + tw * 0.5 },
        { x: tailAttachX + td * 10.5, y: 21 + by + tw },
        1.1,
        0.75,
        P.furShade,
        14,
      );
      tailLayer.quadBezier(
        { x: tailAttachX + td * 10.5, y: 21 + by + tw },
        { x: tailAttachX + td * 11.5, y: 15 + by + tw },
        { x: tailAttachX + td * 8.0, y: 14 + by + tw * 0.6 },
        0.75,
        0.55,
        P.furBase,
        10,
      );
    }
    tailLayer.outline(P.outline);
    buf.blit(tailLayer, 0, 0);
  };

  // Draw tail behind body when facing viewer/side; after torso/legs when pure back!
  if (!isBackSide) {
    drawTail();
  }

  // Bandana tails fluttering behind neck (drawn behind torso when facing viewer/side)
  const drawScarfTails = () => {
    if (isBare || isBartender) return;
    const scLayer = new PixelBuffer(W, H);
    const sw = Math.sin(scarfW * Math.PI * 2) * 1.3;
    if (isPureBack || is3QBack) {
      // Cute centered/shifted bandana knot + two fluttering red ribbon tails on his back!
      const kx = cx - sinY * 2.2;
      const ky = 19 + by;
      // Left tail
      scLayer.polygon(
        [
          { x: kx - 1.5, y: ky + 1 },
          { x: kx - 5.2, y: ky + 6.5 + sw },
          { x: kx - 3.2, y: ky + 8.0 + sw },
          { x: kx, y: ky + 2 },
        ],
        P.scarfBase,
      );
      // Right tail
      scLayer.polygon(
        [
          { x: kx + 1.0, y: ky + 1 },
          { x: kx + 4.8, y: ky + 7.2 - sw * 0.7 },
          { x: kx + 2.6, y: ky + 8.4 - sw * 0.7 },
          { x: kx - 0.2, y: ky + 2 },
        ],
        P.scarfDark,
      );
      scLayer.line(kx - 1.5, ky + 1, kx - 4.8, ky + 6 + sw, P.scarfLight);
      scLayer.line(kx + 1.0, ky + 1, kx + 4.3, ky + 6.5 - sw * 0.7, P.scarfBase);
      // Tied knot ball
      scLayer.ellipse(kx, ky + 1, 2.3, 1.8, P.scarfBase);
      scLayer.set(kx - 0.6, ky + 0.5, P.scarfLight);
    } else if (isSideProfile) {
      const td = -sideDir;
      scLayer.polygon(
        [
          { x: cx + td * 2.5, y: 18.5 + by },
          { x: cx + td * 8.5, y: 20.5 + by + sw },
          { x: cx + td * 8.0, y: 23.5 + by + sw },
          { x: cx + td * 2.5, y: 20.8 + by },
        ],
        P.scarfBase,
      );
      scLayer.line(cx + td * 3, 18.8 + by, cx + td * 8.2, 20.6 + by + sw, P.scarfLight);
    } else {
      // Front/3-4 front: tucked snugly behind shoulder, never floating detached!
      const td = sinY >= 0 ? -1 : 1;
      scLayer.polygon(
        [
          { x: cx + td * 3.8, y: 18.5 + by },
          { x: cx + td * 8.0, y: 20.2 + by + sw },
          { x: cx + td * 7.6, y: 22.8 + by + sw },
          { x: cx + td * 3.8, y: 20.5 + by },
        ],
        P.scarfBase,
      );
      scLayer.line(cx + td * 4, 18.8 + by, cx + td * 7.8, 20.2 + by + sw, P.scarfLight);
    }
    scLayer.outline(P.outline);
    buf.blit(scLayer, 0, 0);
  };

  if (!isBackSide) {
    drawScarfTails();
  }

  // 3. Articulated humanoid legs & compact boots/shoes (tailored charcoal slacks for bartender!)
  const legCol = isBare ? P.furBase : isBartender ? '#272330' : P.leatherBase;
  const legShade = isBare ? P.furShade : isBartender ? '#17141f' : P.leatherDark;
  const legHi = isBare ? P.furLight : isBartender ? '#423b54' : P.leatherLight;
  const footCol = isBare ? P.furLight : isBartender ? '#17131e' : P.boot;
  const footHi = isBartender ? '#453d57' : P.bootLight;

  const drawShoe = (x: number, y: number, toeDir: number, backView = false) => {
    const sLayer = new PixelBuffer(W, H);
    if (backView && !isBare) {
      // Heel facing viewer with hint of sole when kicking!
      sLayer.ellipse(x, y, 2.0, 1.5, footCol);
      sLayer.line(x - 1.2, y + 0.8, x + 1.2, y + 0.8, isBartender ? '#332d40' : P.bootSole);
    } else {
      sLayer.ellipse(x + toeDir * 1.0, y, 2.3, 1.4, footCol);
      if (!isBare) sLayer.line(x - 0.8, y - 0.5, x + toeDir * 1.5, y - 0.5, footHi);
    }
    sLayer.outline(P.outline);
    buf.blit(sLayer, 0, 0);
  };

  // Scale horizontal leg spread smoothly with cosY so side view shows profile stride/dangle
  const legSpread = isSideProfile ? 0.5 : 0.65 + Math.abs(cosY) * 0.35;

  if (pose.legPose === 'wide') {
    drawLimb(buf, cx - 2.6 * legSpread, 28 + by, cx - 5.5 * legSpread, 34 + by, cx - 7.0 * legSpread, 40 + by, 2.0, 1.7, 1.45, legCol, legShade, legHi, P.outline);
    drawLimb(buf, cx + 2.6 * legSpread, 28 + by, cx + 5.5 * legSpread, 34 + by, cx + 7.0 * legSpread, 40 + by, 2.0, 1.7, 1.45, legCol, legShade, legHi, P.outline);
    drawShoe(cx - 7.0 * legSpread, 40.5 + by, -1, isPureBack);
    drawShoe(cx + 7.0 * legSpread, 40.5 + by, 1, isPureBack);
  } else if (pose.legPose === 'kick') {
    const kL = Math.sin(legP * Math.PI * 2) * 2.8;
    const kR = -kL;
    drawLimb(buf, cx - 2.5, 28 + by, cx - 4.8 + kL * 0.35, 33 + by - Math.abs(kL) * 0.45, cx - 3.8 + kL * 0.85, 37.8 + by + kL * 0.45, 1.9, 1.55, 1.3, legCol, legShade, legHi, P.outline);
    drawLimb(buf, cx + 2.5, 28 + by, cx + 4.8 + kR * 0.35, 33 + by - Math.abs(kR) * 0.45, cx + 3.8 + kR * 0.85, 37.8 + by + kR * 0.45, 1.9, 1.55, 1.3, legCol, legShade, legHi, P.outline);
    drawShoe(cx - 3.8 + kL * 0.85, 38.2 + by + kL * 0.45, -1, isBackSide);
    drawShoe(cx + 3.8 + kR * 0.85, 38.2 + by + kR * 0.45, 1, isBackSide);
  } else if (pose.legPose === 'climb') {
    drawLimb(buf, cx - 2.5, 28 + by, cx - 3.5, 34 + by, cx - 3.2, 40 + by, 1.9, 1.55, 1.35, legCol, legShade, legHi, P.outline);
    drawShoe(cx - 3.2, 40.5 + by, -1, isBackSide);
    drawLimb(buf, cx + 2.6, 28 + by, cx + 6.8, 26 + by, cx + 6.0, 31 + by, 1.9, 1.55, 1.35, legCol, legShade, legHi, P.outline);
    drawShoe(cx + 6.0, 31.5 + by, 1, isBackSide);
  } else if (pose.legPose === 'dangle') {
    const dL = Math.sin(legP * Math.PI * 2) * 1.9;
    const dR = -dL;
    if (isSideProfile) {
      // Side profile dangling knees angled forward toward facing direction!
      const kneeX = cx + sideDir * 4.5;
      const footBaseX = cx + sideDir * 4.8;
      drawLimb(buf, cx, 28 + by, kneeX, 30.5 + by, footBaseX + dR * 0.8, 35.8 + by, 1.8, 1.5, 1.3, legShade, legShade, legCol, P.outline);
      drawShoe(footBaseX + dR * 0.8, 36.2 + by, sideDir, false);
      drawLimb(buf, cx, 28.2 + by, kneeX + sideDir * 0.6, 30.8 + by, footBaseX + dL, 36.2 + by, 1.9, 1.55, 1.3, legCol, legShade, legHi, P.outline);
      drawShoe(footBaseX + dL, 36.6 + by, sideDir, false);
    } else if (isBackSide) {
      // Feet hanging down away from viewer over front edge of stool (foreshortened)
      const shiftX = sinY * 2.5;
      drawLimb(buf, cx - 2.3, 28 + by, cx - 2.6 + shiftX, 31.5 + by, cx - 2.6 + shiftX + dL * 0.5, 35.2 + by, 1.85, 1.5, 1.3, legCol, legShade, legHi, P.outline);
      drawLimb(buf, cx + 2.3, 28 + by, cx + 2.6 + shiftX, 31.5 + by, cx + 2.6 + shiftX + dR * 0.5, 35.2 + by, 1.85, 1.5, 1.3, legCol, legShade, legHi, P.outline);
      drawShoe(cx - 2.6 + shiftX + dL * 0.5, 35.7 + by, sideDir, isPureBack);
      drawShoe(cx + 2.6 + shiftX + dR * 0.5, 35.7 + by, sideDir, isPureBack);
    } else {
      const shiftX = sinY * 2.2;
      drawLimb(buf, cx - 2.4, 28 + by, cx - 2.9 + shiftX, 31 + by, cx - 2.9 + shiftX + dL * 0.8, 36 + by, 1.85, 1.55, 1.3, legCol, legShade, legHi, P.outline);
      drawLimb(buf, cx + 2.4, 28 + by, cx + 2.9 + shiftX, 31 + by, cx + 2.9 + shiftX + dR * 0.8, 36 + by, 1.85, 1.55, 1.3, legCol, legShade, legHi, P.outline);
      drawShoe(cx - 2.9 + shiftX + dL * 0.8, 36.5 + by, sinY >= 0 ? 1 : -1, false);
      drawShoe(cx + 2.9 + shiftX + dR * 0.8, 36.5 + by, sinY >= 0 ? 1 : -1, false);
    }
  } else if (pose.legPose === 'walk') {
    const s = Math.sin(legP * Math.PI * 2) * 3.6;
    const liftL = Math.max(0, Math.sin(legP * Math.PI * 2)) * 1.6;
    const liftR = Math.max(0, -Math.sin(legP * Math.PI * 2)) * 1.6;
    drawLimb(buf, cx - 2.2 * legSpread, 28 + by, cx - 2.0 * legSpread + s * 0.5, 34 + by - liftL, cx - 2.5 * legSpread + s, 40 + by - liftL, 1.9, 1.55, 1.3, legCol, legShade, legHi, P.outline);
    drawLimb(buf, cx + 2.2 * legSpread, 28 + by, cx + 2.0 * legSpread - s * 0.5, 34 + by - liftR, cx + 2.5 * legSpread - s, 40 + by - liftR, 1.9, 1.55, 1.3, legCol, legShade, legHi, P.outline);
    drawShoe(cx - 2.5 * legSpread + s, 40.5 + by - liftL, 1, isPureBack);
    drawShoe(cx + 2.5 * legSpread - s, 40.5 + by - liftR, 1, isPureBack);
  } else {
    drawLimb(buf, cx - 2.4 * legSpread, 28 + by, cx - 2.8 * legSpread, 34 + by, cx - 2.8 * legSpread, 40 + by, 1.9, 1.55, 1.35, legCol, legShade, legHi, P.outline);
    drawLimb(buf, cx + 2.4 * legSpread, 28 + by, cx + 2.8 * legSpread, 34 + by, cx + 2.8 * legSpread, 40 + by, 1.9, 1.55, 1.35, legCol, legShade, legHi, P.outline);
    drawShoe(cx - 2.8 * legSpread, 40.5 + by, -1, isPureBack);
    drawShoe(cx + 2.8 * legSpread, 40.5 + by, 1, isPureBack);
  }

  // Draws a classic bartender arm: crisp rolled white dress-shirt upper sleeve + cuff, grey fur forearm/paw
  const drawBartenderArm = (
    x0: number,
    y0: number,
    xm: number,
    ym: number,
    x1: number,
    y1: number,
    r0: number,
    r1: number,
    r2: number,
  ) => {
    const layer = new PixelBuffer(W, H);
    // Fur forearm & paw emerging from rolled sleeve
    layer.capsule(xm, ym, x1, y1, r1, r2, P.furBase);
    layer.line(xm + 0.5, ym + 0.3, x1 + 0.5, y1 + 0.3, P.furShade);
    layer.line(xm - 0.5, ym - 0.3, x1 - 0.5, y1 - 0.3, P.furLight);
    layer.disc(x1, y1, 1.35, P.furPale);
    // Crisp rolled-up white dress-shirt sleeve on upper arm
    layer.capsule(x0, y0, xm, ym, r0 + 0.3, r1 + 0.3, P.shirt);
    layer.line(x0 - 0.5, y0 - 0.3, xm - 0.5, ym - 0.3, '#f7f9ff');
    layer.line(x0 + 0.5, y0 + 0.3, xm + 0.5, ym + 0.3, P.shirtShade);
    // Neat folded cuff ring at elbow
    layer.disc(xm, ym, r1 + 0.35, '#f4f6fc');
    layer.set(xm, ym + 1, P.shirtShade);
    layer.outline(P.outline);
    buf.blit(layer, 0, 0);
  };

  const drawArmStyled = (
    x0: number,
    y0: number,
    xm: number,
    ym: number,
    x1: number,
    y1: number,
    r0: number,
    r1: number,
    r2: number,
  ) => {
    if (isBartender) {
      drawBartenderArm(x0, y0, xm, ym, x1, y1, r0, r1, r2);
    } else {
      drawLimb(buf, x0, y0, xm, ym, x1, y1, r0, r1, r2, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.35);
    }
  };

  // Arms helper — keep grab/reach arms CLEANLY outside cheek silhouette so no dark blobs appear!
  const drawArms = (phase: 'back' | 'front') => {
    const isReach = pose.armPose === 'reachUp' || pose.armPose === 'grab';
    if ((phase === 'back') !== isReach) return;

    if (pose.armPose === 'grab') {
      // Arms raised slightly wider out along the shoulders hooking straight onto the stool rim (local y=15)
      drawArmStyled(cx - 4.8, 20 + by + hunchY, cx - 7.8, 17.5 + by + hunchY, cx - 7.0, 14.5 + by, 1.45, 1.25, 1.2);
      drawArmStyled(cx + 4.8, 20 + by + hunchY, cx + 7.8, 17.5 + by + hunchY, cx + 7.0, 14.5 + by, 1.45, 1.25, 1.2);
    } else if (pose.armPose === 'reachUp') {
      const r = Math.sin(armP * Math.PI * 2) * 1.4;
      drawArmStyled(cx - 4.8, 20 + by + hunchY, cx - 8.2, 16.5 + by + hunchY - r, cx - 7.6, 12.2 + by - r, 1.45, 1.25, 1.2);
      drawArmStyled(cx + 4.8, 20 + by + hunchY, cx + 8.2, 16.5 + by + hunchY + r, cx + 7.6, 12.2 + by + r, 1.45, 1.25, 1.2);
    } else if (pose.armPose === 'flail') {
      const f = Math.sin(armP * Math.PI * 2) * 2.8;
      drawLimb(buf, cx - 4.8, 20 + by, cx - 8.8, 18.2 + by - f, cx - 11.4, 15.2 + by - f * 1.0, 1.45, 1.25, 1.15, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.4);
      drawLimb(buf, cx + 4.8, 20 + by, cx + 8.8, 18.2 + by + f, cx + 11.4, 15.2 + by + f * 1.0, 1.45, 1.25, 1.15, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.4);
    } else if (pose.armPose === 'sword') {
      drawLimb(buf, cx - 4.6, 20 + by, cx - 8.5, 21.5 + by, cx - 10.6, 24.0 + by, 1.55, 1.3, 1.2, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.5);
      drawLimb(buf, cx + 4.6, 20 + by, cx + 7.8, 22.8 + by, cx + 9.8, 21.2 + by, 1.55, 1.3, 1.2, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.5);

      const swLayer = new PixelBuffer(W, H);
      swLayer.line(cx + 8, 24 + by, cx + 12, 20 + by, P.leatherDark);
      swLayer.line(cx + 9.5, 18.5 + by, cx + 13.5, 22.5 + by, P.leatherBase);
      swLayer.polygon(
        [
          { x: cx + 11, y: 19 + by },
          { x: cx + 17.5, y: 12.5 + by },
          { x: cx + 20.5, y: 12.5 + by },
          { x: cx + 20.5, y: 15.5 + by },
          { x: cx + 14, y: 22 + by },
        ],
        P.bladeMid,
      );
      swLayer.line(cx + 12, 18 + by, cx + 18, 12.5 + by, P.bladeLight);
      swLayer.line(cx + 14, 21 + by, cx + 19.5, 15.5 + by, P.bladeDark);
      swLayer.outline(P.outline);
      buf.blit(swLayer, 0, 0);
    } else if (pose.armPose === 'sit') {
      if (isSideProfile) {
        drawLimb(buf, cx, 20.5 + by, cx + sideDir * 3.0, 24.5 + by, cx + sideDir * 5.0, 27.6 + by, 1.5, 1.25, 1.15, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.35);
      } else {
        const ax = isBackSide ? 4.8 : 4.4;
        const shiftX = sinY * 1.4;
        drawLimb(buf, cx - ax, 20 + by, cx - 6.2 + shiftX, 24.5 + by, cx - 4.4 + shiftX, 27.6 + by, 1.45, 1.25, 1.15, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.35);
        drawLimb(buf, cx + ax, 20 + by, cx + 6.2 + shiftX, 24.5 + by, cx + 4.4 + shiftX, 27.6 + by, 1.45, 1.25, 1.15, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.35);
      }
    } else if (pose.armPose === 'walk') {
      const s = Math.sin(armP * Math.PI * 2) * 2.6;
      drawLimb(buf, cx - 4.5, 20 + by, cx - 6.6, 24.2 + by + s * 0.5, cx - 6.2 - s * 0.4, 27.5 + by + s, 1.45, 1.25, 1.15, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.35);
      drawLimb(buf, cx + 4.5, 20 + by, cx + 6.6, 24.2 + by - s * 0.5, cx + 6.2 + s * 0.4, 27.5 + by - s, 1.45, 1.25, 1.15, P.furBase, P.furShade, P.furLight, P.outline, P.furPale, 1.35);
    } else if (pose.armPose === 'polish') {
      // Clear, unmistakable bartender glass-polishing right above the bar counter!
      const ph = armP * Math.PI * 4.0;
      const rubX = Math.sin(ph) * 1.2;
      const rubY = Math.cos(ph) * 0.8;
      // Glass held out clearly to the left of her torso (zero overlap with cheek or counter!)
      const gx = Math.round(cx - 9.2);
      const gy = Math.round(20.5 + by);
      // Left paw holds the glass stem base firmly from below
      drawArmStyled(cx - 4.4, 20.5 + by, cx - 7.8, 24.4 + by, gx, gy + 4.0, 1.35, 1.15, 1.05);
      // Right paw reaches cleanly across to scrub the striped towel right on the bowl
      drawArmStyled(cx + 4.2, 20.5 + by, cx + 1.0, 23.6 + by, gx + 1.0 + rubX, gy - 1.5 + rubY, 1.35, 1.15, 1.05);
      // Crisp outlined crystal coupe/wine glass with clear stem, foot & icy blue sheen
      buf.rect(gx - 2, gy + 4, 5, 1, '#170f21');
      buf.line(gx - 1, gy + 3, gx + 1, gy + 3, '#c8e4ff');
      buf.rect(gx - 1, gy, 3, 4, '#170f21');
      buf.line(gx, gy, gx, gy + 3, '#e6f4ff');
      // Wide crystal bowl clearly outlined against plum alcove
      buf.rect(gx - 4, gy - 6, 9, 6, '#170f21');
      buf.rect(gx - 3, gy - 5, 7, 4, '#7aa9d4');
      buf.rect(gx - 3, gy - 5, 5, 3, '#c4e6ff');
      buf.line(gx - 3, gy - 5, gx + 2, gy - 5, '#f7fcff');
      buf.line(gx - 2, gy - 1, gx + 2, gy - 1, '#170f21');
      buf.line(gx - 1, gy - 2, gx + 1, gy - 2, '#99c9f0');
      buf.set(gx - 2, gy - 4, '#ffffff');
      buf.set(gx - 1, gy - 3, '#eef8ff');
      // Contrasting cream linen towel with classic burgundy stripe scrubbing RIGHT across the bowl!
      const tx = Math.round(gx - 0.5 + rubX);
      const ty = Math.round(gy - 4.4 + rubY);
      buf.rect(tx - 1, ty - 1, 5, 4, '#170f21');
      buf.rect(tx, ty, 3, 2, '#f7edd6');
      buf.line(tx, ty, tx + 2, ty, '#fffaf0');
      buf.line(tx, ty + 2, tx + 2, ty + 2, '#b53852');
    } else if (pose.armPose === 'serve') {
      // Relaxed bartender stance resting one paw near a sparkling glass
      drawArmStyled(cx - 4.4, 20 + by, cx - 6.6, 23.4 + by, cx - 5.2, 25.0 + by, 1.4, 1.2, 1.1);
      drawArmStyled(cx + 4.4, 20 + by, cx + 6.4, 23.6 + by, cx + 4.8, 25.8 + by, 1.4, 1.2, 1.1);
      // Tiny cocktail glass resting calmly in front of her left paw
      const gx = cx - 8;
      const gy = 23 + by;
      buf.rect(gx - 2, gy + 2, 5, 1, '#9486a3');
      buf.line(gx, gy, gx, gy + 2, '#aba0b8');
      buf.rect(gx - 2, gy - 3, 5, 3, '#382247');
      buf.rect(gx - 1, gy - 2, 3, 2, '#c8d6eb');
      buf.line(gx - 2, gy - 3, gx + 2, gy - 3, '#eef5ff');
    } else {
      drawArmStyled(cx - 4.5, 20 + by, cx - 6.5, 24.2 + by, cx - 6.0, 27.6 + by, 1.45, 1.25, 1.15);
      drawArmStyled(cx + 4.5, 20 + by, cx + 6.5, 24.2 + by, cx + 6.0, 27.6 + by, 1.45, 1.25, 1.15);
    }
  };

  drawArms('back');

  // 4. Sleek tapered humanoid torso (shoulders → slim waist → hips), rotating cleanly
  const torsoHalfW = isSideProfile ? 3.5 : 4.2 + Math.abs(cosY) * 0.8;
  const waistHalfW = isSideProfile ? 2.8 : 3.2 + Math.abs(cosY) * 0.6;
  const tLayer = new PixelBuffer(W, H);

  if (isBare) {
    tLayer.polygon(
      [
        { x: cx - torsoHalfW, y: 18 + by },
        { x: cx + torsoHalfW, y: 18 + by },
        { x: cx + waistHalfW, y: 27 + by },
        { x: cx + waistHalfW + 0.6, y: 30 + by },
        { x: cx - waistHalfW - 0.6, y: 30 + by },
        { x: cx - waistHalfW, y: 27 + by },
      ],
      P.furBase,
    );
    if (!isBackSide) {
      tLayer.ellipse(cx + sinY * 1.4, 24 + by, isSideProfile ? 1.8 : 2.8, 4.2, P.furPale);
    } else {
      tLayer.line(cx - sinY * 0.8, 19 + by, cx - sinY * 0.8, 28 + by, P.furShade);
    }
  } else if (isBartender) {
    // Classic tailored bartender waistcoat in deep burgundy over crisp white shirt, black bow tie & dark waist apron
    tLayer.polygon(
      [
        { x: cx - torsoHalfW, y: 18.5 + by },
        { x: cx + torsoHalfW, y: 18.5 + by },
        { x: cx + waistHalfW, y: 27 + by },
        { x: cx + waistHalfW + 0.5, y: 30 + by },
        { x: cx - waistHalfW - 0.5, y: 30 + by },
        { x: cx - waistHalfW, y: 27 + by },
      ],
      '#6b2238',
    );
    // Satin lapel & shoulder contour shading
    tLayer.line(cx - torsoHalfW + 0.4, 19 + by, cx - waistHalfW + 0.4, 26 + by, '#993a54');
    tLayer.line(cx + torsoHalfW - 0.4, 19 + by, cx + waistHalfW - 0.4, 26 + by, '#3f1120');

    if (!isBackSide && !isSideProfile) {
      const shirtX = cx + sinY * 1.9;
      // Crisp white collared dress shirt V-neck
      tLayer.polygon(
        [
          { x: shirtX - 2.3, y: 18.2 + by },
          { x: shirtX + 2.3, y: 18.2 + by },
          { x: shirtX + 0.9, y: 24.8 + by },
          { x: shirtX - 0.9, y: 24.8 + by },
        ],
        P.shirt,
      );
      tLayer.line(shirtX - 2.3, 18.2 + by, shirtX - 0.9, 24.8 + by, '#f7f9ff');
      tLayer.line(shirtX + 2.3, 18.2 + by, shirtX + 0.9, 24.8 + by, P.shirtShade);
      // Pointed burgundy waistcoat bottom V-trim edges
      tLayer.line(shirtX - 2.9, 19 + by, shirtX - 0.9, 25 + by, '#4a1526');
      tLayer.line(shirtX + 2.9, 19 + by, shirtX + 0.9, 25 + by, '#4a1526');
      // Sharp classic black/charcoal bartender bow tie with knot
      const bx = Math.round(shirtX);
      tLayer.rect(bx - 2, 18 + by, 2, 2, '#1f1829');
      tLayer.rect(bx + 1, 18 + by, 2, 2, '#1f1829');
      tLayer.set(bx - 2, 18 + by, '#433852');
      tLayer.set(bx + 2, 18 + by, '#433852');
      tLayer.set(bx, 18.8 + by, '#d4a657');
      // Triple brass waistcoat buttons
      tLayer.set(bx, 24 + by, P.brass);
      tLayer.set(bx, 25.5 + by, P.brass);
      tLayer.set(bx, 27 + by, P.brass);
    } else if (isSideProfile) {
      // Crisp sliver of white collared shirt + bow tie wing peeking out front
      const chestX = cx + sideDir * (torsoHalfW - 0.9);
      tLayer.line(chestX, 18.5 + by, chestX, 24 + by, P.shirt);
      tLayer.rect(Math.round(chestX - (sideDir > 0 ? 0 : 1)), 18 + by, 2, 2, '#1f1829');
      tLayer.set(Math.round(chestX), 18.5 + by, P.brass);
    } else {
      // Back view: crisp white collar rim, cinched waistcoat strap & brass buckle
      tLayer.line(cx - torsoHalfW + 1, 18.3 + by, cx + torsoHalfW - 1, 18.3 + by, P.shirt);
      tLayer.line(cx, 19 + by, cx, 26 + by, '#421322');
      tLayer.line(cx - waistHalfW, 24.5 + by, cx + waistHalfW, 24.5 + by, '#3b1120');
      tLayer.set(cx, 24.5 + by, P.brass);
    }

    // Crisp obsidian bartender half-apron waistband & skirt
    tLayer.rect(Math.round(cx - waistHalfW - 0.6), 27.5 + by, Math.round((waistHalfW + 0.6) * 2), 3.0, '#1e1926');
    tLayer.line(cx - waistHalfW - 0.5, 27.5 + by, cx + waistHalfW + 0.5, 27.5 + by, '#4a415c');
    if (isBackSide) {
      // Cute white linen apron tie bow & dangling ribbons on the back!
      const kx = Math.round(cx - sinY * 1.4);
      tLayer.set(kx - 1, 27.5 + by, P.shirt);
      tLayer.set(kx + 1, 27.5 + by, P.shirt);
      tLayer.set(kx, 28 + by, '#b8c0d9');
      tLayer.line(kx - 1, 28.5 + by, kx - 2, 30.2 + by, P.shirt);
      tLayer.line(kx + 1, 28.5 + by, kx + 2, 30.2 + by, P.shirt);
    } else if (!isSideProfile) {
      // Subtle stitched pocket seam on front of bartender apron
      tLayer.line(cx - 2.5, 29 + by, cx + 2.5, 29 + by, '#342c42');
    }
  } else {
    tLayer.polygon(
      [
        { x: cx - torsoHalfW, y: 19 + by },
        { x: cx + torsoHalfW, y: 19 + by },
        { x: cx + waistHalfW, y: 27 + by },
        { x: cx + waistHalfW + 0.5, y: 30 + by },
        { x: cx - waistHalfW - 0.5, y: 30 + by },
        { x: cx - waistHalfW, y: 27 + by },
      ],
      P.leatherBase,
    );

    if (!isBackSide && !isSideProfile) {
      // Front / 3-4 Front: crisp white undershirt opening shifted by yaw
      const shirtX = cx + sinY * 2.1;
      tLayer.polygon(
        [
          { x: shirtX - 1.9, y: 19 + by },
          { x: shirtX + 1.9, y: 19 + by },
          { x: shirtX + 1.3, y: 27 + by },
          { x: shirtX - 1.3, y: 27 + by },
        ],
        P.shirt,
      );
      tLayer.line(shirtX + 1, 20 + by, shirtX + 1, 26 + by, P.shirtShade);
    } else if (isSideProfile) {
      // Side profile: subtle sliver of white undershirt along leading chest edge
      const chestX = cx + sideDir * (torsoHalfW - 0.9);
      tLayer.line(chestX, 20 + by, chestX, 26 + by, P.shirt);
    } else {
      // Back / 3-4 Back: solid tailored leather vest back with center stitch seam!
      const seamX = cx - sinY * 2.0;
      tLayer.line(seamX, 19.5 + by, seamX, 26.5 + by, P.leatherDark);
      tLayer.line(cx - torsoHalfW + 1.2, 20 + by, cx - waistHalfW + 1.0, 26 + by, P.leatherLight);
    }

    // Vest side shading
    tLayer.line(cx - torsoHalfW + 0.4, 19.5 + by, cx - waistHalfW + 0.4, 26 + by, P.leatherLight);
    tLayer.line(cx + torsoHalfW - 0.4, 19.5 + by, cx + waistHalfW - 0.4, 26 + by, P.leatherDark);

    // Slim adventurer belt (brass buckle only visible from front/side!)
    tLayer.rect(Math.round(cx - waistHalfW - 0.5), 27 + by, Math.round((waistHalfW + 0.5) * 2), 2, P.belt);
    if (!isBackSide) {
      const buckleX = Math.round(cx + sinY * 2.3 - 1);
      tLayer.rect(buckleX, 27 + by, 2, 2, P.brass);
    }
    // Fitted trouser pelvis band
    tLayer.rect(Math.round(cx - waistHalfW - 0.5), 29 + by, Math.round((waistHalfW + 0.5) * 2), 2, P.leatherBase);

    // Snug rust-red bandana collar wrapped cleanly around neck
    tLayer.polygon(
      [
        { x: cx - torsoHalfW - 0.3, y: 17 + by },
        { x: cx + torsoHalfW + 0.3, y: 17 + by },
        { x: cx + torsoHalfW - 0.5, y: 20.5 + by },
        { x: cx + sinY * 0.8, y: isBackSide ? 20.5 + by : 21.8 + by },
        { x: cx - torsoHalfW + 0.5, y: 20.5 + by },
      ],
      P.scarfBase,
    );
    tLayer.line(cx - torsoHalfW + 0.5, 17.5 + by, cx + torsoHalfW - 0.5, 17.5 + by, P.scarfLight);
    tLayer.line(cx - torsoHalfW + 1, 20 + by, cx + torsoHalfW - 1, 20 + by, P.scarfDark);
  }
  tLayer.outline(P.outline);
  buf.blit(tLayer, 0, 0);

  // When seen from behind, bandana knot/tails and tail sit OVER the back of the vest!
  if (isBackSide) {
    drawScarfTails();
    drawTail();
  }

  // Front-layered arms
  drawArms('front');

  // 5. Refined stylized rat/mouse head (smooth rotation, clean outer outline, razor-thin whiskers AFTER outline!)
  const hLayer = new PixelBuffer(W, H);

  const drawMouseEar = (ex: number, ey: number, showInner: boolean, innerSide: -1 | 0 | 1, scaleX = 1) => {
    const rx = 3.7 * scaleX;
    hLayer.ellipse(ex, ey, rx, 3.7, P.furBase);
    hLayer.line(ex - rx * 0.4, ey - 2.7, ex + rx * 0.4, ey - 2.7, P.furLight);
    if (showInner) {
      hLayer.ellipse(ex + innerSide * 0.3, ey + 0.3, Math.max(1.1, 1.9 * scaleX), 2.0, P.furShade);
      const ix = Math.round(ex + innerSide * 0.2);
      hLayer.set(ix - 1, ey - 1, P.earInner);
      hLayer.set(ix, ey - 1, P.earInner);
      hLayer.set(ix + 1, ey - 1, P.earInner);
      hLayer.set(ix + (innerSide >= 0 ? -1 : 1), ey, P.earInner);
      hLayer.set(ix + (innerSide >= 0 ? -1 : 1), ey + 1, P.earInner);
      hLayer.set(ix, ey + 1, P.earInner);
    } else {
      // Back of ear: clean lavender-grey with soft recessed fur shading (no inner ear notch)
      hLayer.ellipse(ex, ey + 0.5, Math.max(1.0, 2.0 * scaleX), 2.1, P.furShade);
    }
  };

  if (isPureBack) {
    // Pure back view (struggling toward barstool/bar!) — ears flatten & pinch back when straining!
    drawMouseEar(cx - 6.0 - earPinchX, hy - 4.8 + earL + earPinchY, false, 0, 1);
    drawMouseEar(cx + 6.0 + earPinchX, hy - 4.8 + earR + earPinchY, false, 0, 1);
    hLayer.ellipse(cx, hy - 0.1 + (isStraining ? 0.4 : 0), 6.0, 5.1, P.furBase);
    hLayer.ellipse(cx, hy + 2.2, 5.0, 3.5, P.furBase);
    hLayer.line(cx - 3.2, hy - 4.2 + (isStraining ? 0.4 : 0), cx + 3.2, hy - 4.2 + (isStraining ? 0.4 : 0), P.furLight);
    // Soft nape shadow & subtle back fur tuft (taut crease lines when straining hard!)
    hLayer.line(cx - 3.2, hy + 4.4, cx + 3.2, hy + 4.4, P.furShade);
    if (isStraining) {
      hLayer.line(cx - 2.2, hy - 1.5, cx - 1.0, hy - 0.5, P.furShade);
      hLayer.line(cx + 2.2, hy - 1.5, cx + 1.0, hy - 0.5, P.furShade);
    } else {
      hLayer.set(cx, hy - 3.2, P.furLight);
      hLayer.set(cx, hy - 1.0, P.furShade);
    }
  } else if (is3QBack) {
    // 3/4 Back view — used for struggling glance & turning around on the stool
    const nearEarX = cx - sideDir * 5.2;
    const farEarX = cx + sideDir * 5.6;
    drawMouseEar(farEarX, hy - 4.6 + earR + earPinchY, true, sideDir, 0.72);
    hLayer.ellipse(cx, hy - 0.2, 5.8, 4.9, P.furBase);
    hLayer.ellipse(cx + sideDir * 1.6, hy + 1.8, 4.6, 3.3, P.furBase);
    // Wider visible pale cheek/muzzle facing sideDir so expressions stay super readable!
    hLayer.ellipse(cx + sideDir * 4.4, hy + 1.2, 2.8, 2.4, P.furPale);
    hLayer.line(cx - 2.8, hy - 4.1, cx + 2.6, hy - 4.1, P.furLight);

    const ex = Math.round(cx + sideDir * 3.5);
    const ey = hy + (pose.lookUp ? -0.4 : 0.1);
    const eyI = Math.round(ey);
    if (pose.expression === 'strain') {
      // Squeezed-shut > strain eye + clenched effort mouth line
      hLayer.set(ex - sideDir, ey - 1, P.outline);
      hLayer.set(ex, ey, P.outline);
      hLayer.set(ex - sideDir, ey + 1, P.outline);
      // Tiny furrowed brow above eye
      hLayer.line(ex - sideDir * 2, ey - 2, ex, ey - 1, P.outline);
      // Tight grimace mouth with grit tooth
      hLayer.set(Math.round(cx + sideDir * 4.6), hy + 2.7, P.outline);
      hLayer.set(Math.round(cx + sideDir * 5.4), hy + 2.6, '#ffffff');
    } else if (pose.expression === 'surprised') {
      // Wide alarmed solid black eye + open 'o' gasp
      hLayer.rect(ex - (sideDir > 0 ? 0 : 1), ey - 1, 2, 2, P.outline);
      hLayer.set(Math.round(cx + sideDir * 4.8), hy + 2.8, P.outline);
    } else if (pose.expression === 'sigh') {
      // Heavy relaxed closed downward-arc eyelid + soft exhale mouth
      hLayer.line(ex - sideDir, ey + 0.5, ex + sideDir * 0.5, ey + 0.5, P.outline);
      hLayer.set(ex, ey + 1.2, P.furShade);
      hLayer.set(Math.round(cx + sideDir * 5.2), hy + 2.6, P.outline);
    } else if (pose.expression === 'happy') {
      hLayer.set(ex - sideDir, ey + 0.6, P.outline);
      hLayer.set(ex, ey - 0.4, P.outline);
      hLayer.set(ex + sideDir, ey + 0.6, P.outline);
    } else if (pose.expression === 'annoyed') {
      hLayer.set(ex - sideDir, eyI - 2, P.outline);
      hLayer.set(ex, eyI - 1, P.outline);
      hLayer.set(ex, eyI, P.outline);
      hLayer.set(ex, eyI + 1, P.outline);
      hLayer.set(Math.round(cx + sideDir * 4), hy + 2, P.outline);
      hLayer.set(Math.round(cx + sideDir * 5), hy + 2, P.outline);
    } else if (pose.expression === 'angry') {
      hLayer.set(ex - sideDir, eyI - 2, P.outline);
      hLayer.set(ex, eyI - 1, P.outline);
      hLayer.set(ex + sideDir, eyI - 1, P.outline);
      hLayer.set(ex, eyI, P.outline);
      hLayer.set(ex, eyI + 1, P.outline);
      const amx = Math.round(cx + sideDir * 4.2);
      hLayer.rect(sideDir > 0 ? amx : amx - 1, hy + 2, 2, 2, '#691f32');
      hLayer.set(Math.round(cx + sideDir * 4.8), hy + 2, '#ffffff');
    } else if (pose.expression === 'tease') {
      hLayer.set(ex - sideDir, eyI - 2, P.outline);
      hLayer.set(ex, eyI - 3, P.outline);
      hLayer.set(ex - sideDir, eyI, P.outline);
      hLayer.set(ex, eyI, P.outline);
      hLayer.set(ex, eyI + 1, P.outline);
      hLayer.set(Math.round(cx + sideDir * 3.8), hy + 2.5, P.outline);
      hLayer.set(Math.round(cx + sideDir * 4.8), hy + 2.0, P.outline);
    } else if (pose.expression === 'neutral') {
      hLayer.set(ex, ey, P.outline);
      hLayer.set(ex, ey + 1, P.outline);
      hLayer.set(Math.round(cx + sideDir * 5.0), hy + 2.8, P.furShade);
    } else {
      hLayer.set(ex, ey, P.outline);
      hLayer.set(ex, ey + 1, P.outline);
    }
    // Tiny nose silhouette tip on snout
    hLayer.set(Math.round(cx + sideDir * 6.4), hy + 1.1, P.outline);
    // Closer ear drawn slightly over back of skull
    drawMouseEar(nearEarX, hy - 4.6 + earL + earPinchY, false, 0, 0.96);
  } else if (isSideProfile) {
    // Clean crisp side profile with roomy snout so every expression reads sharply!
    const farEarX = cx + sideDir * 1.8;
    const nearEarX = cx - sideDir * 2.4;
    drawMouseEar(farEarX, hy - 5.2 + earR + earPinchY, true, sideDir, 0.68);
    hLayer.ellipse(cx, hy - 0.2, 5.4, 4.9, P.furBase);
    // Roomy projecting pale mouse muzzle pointing in sideDir
    hLayer.polygon(
      [
        { x: cx + sideDir * 1.4, y: hy - 1.0 },
        { x: cx + sideDir * 7.8, y: hy + 1.2 },
        { x: cx + sideDir * 7.4, y: hy + 3.6 },
        { x: cx + sideDir * 1.0, y: hy + 4.4 },
      ],
      P.furPale,
    );
    hLayer.line(cx - sideDir * 2.5, hy - 4.1, cx + sideDir * 2.5, hy - 4.1, P.furLight);

    const ex = Math.round(cx + sideDir * 2.8);
    const ey = hy + (pose.lookUp ? -0.4 : 0);
    const eyI = Math.round(ey);
    // Crisp dark nose tip at snout edge
    hLayer.set(Math.round(cx + sideDir * 7.6), hy + 1.4, P.outline);

    if (pose.expression === 'strain') {
      // Squeezed-shut > struggling eye + furrowed effort brow + clenched gritted teeth!
      hLayer.set(ex - sideDir, ey - 1, P.outline);
      hLayer.set(ex, ey, P.outline);
      hLayer.set(ex - sideDir, ey + 1, P.outline);
      hLayer.line(ex - sideDir * 1.5, ey - 2.3, ex + sideDir * 0.8, ey - 1.6, P.outline);
      // Gritted grimace mouth with bright clenched tooth clearly above chin outline
      hLayer.line(cx + sideDir * 3.6, hy + 2.5, cx + sideDir * 5.8, hy + 2.5, P.outline);
      hLayer.set(Math.round(cx + sideDir * 4.6), hy + 2.2, '#ffffff');
    } else if (pose.expression === 'surprised') {
      // Wide shocked solid black eye + raised brow + open 'o' gasp
      hLayer.set(ex - sideDir * 0.5, ey - 2.4, P.outline);
      hLayer.rect(ex - (sideDir > 0 ? 0 : 1), ey - 1, 2, 2, P.outline);
      hLayer.set(Math.round(cx + sideDir * 5.6), hy + 2.4, P.outline);
    } else if (pose.expression === 'sigh') {
      // Heavy relaxed closed downward-arc eyelid + small parted exhale mouth
      hLayer.line(ex - sideDir, ey + 0.5, ex + sideDir, ey + 0.5, P.outline);
      hLayer.set(ex, ey + 1.2, P.furShade);
      hLayer.set(Math.round(cx + sideDir * 5.6), hy + 2.4, P.outline);
    } else if (pose.expression === 'happy') {
      // Joyful upturned ^ eye + tiny upturned smile
      hLayer.set(ex - sideDir, ey + 0.6, P.outline);
      hLayer.set(ex, ey - 0.5, P.outline);
      hLayer.set(ex + sideDir, ey + 0.6, P.outline);
      hLayer.line(cx + sideDir * 4.2, hy + 2.6, cx + sideDir * 5.6, hy + 2.2, P.outline);
    } else if (pose.expression === 'annoyed') {
      // A bit mad: mild angled brow separated cleanly from narrowed eye, subtle pout inside snout
      hLayer.set(ex - sideDir, eyI - 2, P.outline);
      hLayer.set(ex, eyI - 1, P.outline);
      hLayer.set(ex, eyI, P.outline);
      hLayer.set(ex + sideDir, eyI, P.outline);
      hLayer.set(ex, eyI + 1, P.outline);
      // Small downturn pout clearly inside the pale cheek (well above chin outline)
      hLayer.set(Math.round(cx + sideDir * 3), hy + 2, P.outline);
      hLayer.set(Math.round(cx + sideDir * 4), hy + 2, P.outline);
      hLayer.set(Math.round(cx + sideDir * 5), hy + 2.6, P.furShade);
    } else if (pose.expression === 'angry') {
      // Mad & shouting: sharp slanted brow, glaring eye, crisp open yelling mouth with tooth
      hLayer.set(ex - sideDir * 2, eyI - 2, P.outline);
      hLayer.set(ex - sideDir, eyI - 2, P.outline);
      hLayer.set(ex, eyI - 1, P.outline);
      hLayer.set(ex + sideDir, eyI - 1, P.outline);
      hLayer.set(ex, eyI, P.outline);
      hLayer.set(ex + sideDir, eyI, P.outline);
      hLayer.set(ex, eyI + 1, P.outline);
      // Open yelling mouth cleanly inside pale muzzle with crisp white tooth
      const amx = Math.round(cx + sideDir * 3.8);
      hLayer.rect(sideDir > 0 ? amx : amx - 1, hy + 2, 2, 2, '#691f32');
      hLayer.set(Math.round(cx + sideDir * 4.5), hy + 2, '#ffffff');
    } else if (pose.expression === 'tease') {
      // Cheeky teasing smirk: arched raised brow, crisp half-lidded glinting eye, upturned grin inside snout
      hLayer.set(ex - sideDir, eyI - 2, P.outline);
      hLayer.set(ex, eyI - 3, P.outline);
      hLayer.set(ex + sideDir, eyI - 3, P.outline);
      // Solid black half-lidded eye
      hLayer.set(ex - sideDir, eyI, P.outline);
      hLayer.set(ex, eyI, P.outline);
      hLayer.set(ex + sideDir, eyI, P.outline);
      hLayer.set(ex, eyI + 1, P.outline);
      // Playful cheeky smirk well inside the pale muzzle
      hLayer.set(Math.round(cx + sideDir * 3), hy + 2.5, P.outline);
      hLayer.set(Math.round(cx + sideDir * 4), hy + 2.5, P.outline);
      hLayer.set(Math.round(cx + sideDir * 5), hy + 1.8, P.outline);
    } else if (pose.expression === 'determined') {
      hLayer.line(ex - sideDir, ey - 1.5, ex + sideDir, ey - 0.9, P.outline);
      hLayer.set(ex, ey, P.outline);
      hLayer.set(ex, ey + 1, P.outline);
      hLayer.line(cx + sideDir * 4.2, hy + 2.6, cx + sideDir * 5.6, hy + 2.6, P.outline);
    } else {
      // Calm neutral eye looking gently up toward Kuro + quiet tiny mouth
      hLayer.set(ex, ey, P.outline);
      hLayer.set(ex, ey + 1, P.outline);
      hLayer.line(cx + sideDir * 4.4, hy + 2.6, cx + sideDir * 5.5, hy + 2.6, P.furShade);
    }
    drawMouseEar(nearEarX, hy - 4.8 + earL + earPinchY, true, -sideDir as -1 | 1, 0.94);
  } else {
    // Front or 3/4 Front view
    const earShift = sinY * 1.6;
    const lScale = is3QFront ? (sideDir > 0 ? 0.98 : 0.76) : 1;
    const rScale = is3QFront ? (sideDir > 0 ? 0.76 : 0.98) : 1;
    drawMouseEar(cx - 6.0 + earShift, hy - 4.8 + earL, true, -1, lScale);
    drawMouseEar(cx + 6.0 + earShift, hy - 4.8 + earR, true, 1, rScale);

    hLayer.ellipse(cx, hy - 0.2, 6.0, 4.9, P.furBase);
    hLayer.ellipse(cx, hy + 2.1, 5.0, 3.5, P.furBase);
    hLayer.line(cx - 3.3, hy - 4.1, cx + 2.9, hy - 4.1, P.furLight);
    const fx = Math.round(cx + (is3QFront ? sinY * 2.6 : (pose.facing === -1 ? -1 : 0)));
    hLayer.ellipse(fx, hy + 2.6, is3QFront ? 3.4 : 3.8, 2.3, P.furPale);

    // Tiny crisp 1px nose clearly separated above mouth! (Never fuses under EPX)
    hLayer.set(fx, hy + 1.0, P.outline);

    const ey = hy + (pose.lookUp ? -0.7 : 0);
    const eyI = Math.round(ey);
    if (pose.expression === 'strain') {
      hLayer.line(fx - 3.2, ey - 1.0, fx - 2.2, ey, P.outline);
      hLayer.set(fx - 3.0, ey + 0.8, P.outline);
      hLayer.line(fx + 3.2, ey - 1.0, fx + 2.2, ey, P.outline);
      hLayer.set(fx + 3.0, ey + 0.8, P.outline);
      hLayer.line(fx - 1, hy + 3.8, fx + 1, hy + 3.8, P.outline);
    } else if (pose.expression === 'surprised') {
      hLayer.set(fx - 2.8, ey - 0.2, P.outline);
      hLayer.set(fx - 2.8, ey + 0.8, P.outline);
      hLayer.set(fx + 2.8, ey - 0.2, P.outline);
      hLayer.set(fx + 2.8, ey + 0.8, P.outline);
      // Small neat 'o' mouth below muzzle nose
      hLayer.set(fx, hy + 3.5, P.outline);
      hLayer.set(fx, hy + 4.1, P.outline);
    } else if (pose.expression === 'happy') {
      // Bright joyful curved ^ smile eyes + crisp happy smile well clear of nose!
      hLayer.set(fx - 4, eyI, P.outline);
      hLayer.set(fx - 3, eyI - 1, P.outline);
      hLayer.set(fx - 2, eyI, P.outline);
      hLayer.set(fx + 2, eyI, P.outline);
      hLayer.set(fx + 3, eyI - 1, P.outline);
      hLayer.set(fx + 4, eyI, P.outline);
      hLayer.set(fx - 2, hy + 3.0, P.outline);
      hLayer.line(fx - 1, hy + 4.0, fx + 1, hy + 4.0, P.outline);
      hLayer.set(fx + 2, hy + 3.0, P.outline);
    } else if (pose.expression === 'sigh') {
      // Relaxed closed downward eyelids + small sigh mouth
      hLayer.line(fx - 3.2, ey + 0.4, fx - 1.8, ey + 0.4, P.outline);
      hLayer.line(fx + 1.8, ey + 0.4, fx + 3.2, ey + 0.4, P.outline);
      hLayer.set(fx, hy + 3.7, P.outline);
    } else if (pose.expression === 'annoyed') {
      hLayer.set(fx - 3, eyI - 2, P.outline);
      hLayer.set(fx - 2, eyI - 1, P.outline);
      hLayer.set(fx + 3, eyI - 2, P.outline);
      hLayer.set(fx + 2, eyI - 1, P.outline);
      hLayer.set(fx - 2, eyI, P.outline);
      hLayer.set(fx + 2, eyI, P.outline);
      hLayer.set(fx - 1, hy + 4, P.outline);
      hLayer.set(fx, hy + 4, P.outline);
      hLayer.set(fx + 1, hy + 4, P.outline);
    } else if (pose.expression === 'angry') {
      hLayer.set(fx - 4, eyI - 2, P.outline);
      hLayer.set(fx - 3, eyI - 1, P.outline);
      hLayer.set(fx - 2, eyI - 1, P.outline);
      hLayer.set(fx + 4, eyI - 2, P.outline);
      hLayer.set(fx + 3, eyI - 1, P.outline);
      hLayer.set(fx + 2, eyI - 1, P.outline);
      hLayer.set(fx - 2, eyI, P.outline);
      hLayer.set(fx + 2, eyI, P.outline);
      hLayer.rect(fx - 1, hy + 3, 3, 2, '#691f32');
      hLayer.line(fx - 1, hy + 3, fx + 1, hy + 3, '#ffffff');
    } else if (pose.expression === 'tease') {
      hLayer.set(fx - 3, eyI - 2, P.outline);
      hLayer.set(fx - 2, eyI - 2, P.outline);
      hLayer.set(fx + 2, eyI - 2, P.outline);
      hLayer.set(fx + 3, eyI - 3, P.outline);
      // Symmetric crisp half-lidded eyes
      hLayer.set(fx - 3, eyI, P.outline);
      hLayer.set(fx - 2, eyI, P.outline);
      hLayer.set(fx + 2, eyI, P.outline);
      hLayer.set(fx + 3, eyI, P.outline);
      hLayer.set(fx - 2, eyI + 1, P.outline);
      hLayer.set(fx + 2, eyI + 1, P.outline);
      // Playful smirk tilted up on the right
      hLayer.set(fx - 1, hy + 4, P.outline);
      hLayer.set(fx, hy + 4, P.outline);
      hLayer.set(fx + 1, hy + 3, P.outline);
    } else if (pose.expression === 'confused') {
      // One raised brow, one level brow, curious eyes, tiny tilted mouth
      hLayer.set(fx - 3, eyI - 2, P.outline);
      hLayer.set(fx - 2, eyI - 2, P.outline);
      hLayer.set(fx + 2, eyI - 3, P.outline);
      hLayer.set(fx + 3, eyI - 4, P.outline);
      hLayer.set(fx - 2, eyI, P.outline);
      hLayer.set(fx - 2, eyI + 1, P.outline);
      hLayer.set(fx + 2, eyI, P.outline);
      hLayer.set(fx + 2, eyI + 1, P.outline);
      hLayer.set(fx, hy + 4, P.outline);
      hLayer.set(fx + 1, hy + 3, P.outline);
    } else if (pose.expression === 'thinking') {
      // Thoughtful glance up-sideways, slightly furrowed brow, small pensive mouth
      hLayer.set(fx - 3, eyI - 2, P.outline);
      hLayer.set(fx - 2, eyI - 2, P.outline);
      hLayer.set(fx + 2, eyI - 3, P.outline);
      hLayer.set(fx + 3, eyI - 3, P.outline);
      // Pupils shifted upward slightly in thought
      hLayer.set(fx - 2, eyI - 1, P.outline);
      hLayer.set(fx - 2, eyI, P.outline);
      hLayer.set(fx + 2, eyI - 1, P.outline);
      hLayer.set(fx + 2, eyI, P.outline);
      hLayer.set(fx + 1, hy + 4, P.outline);
    } else if (pose.expression === 'neutral') {
      // Calm relaxed neutral face (no angry brow, tiny dot eyes, flat mouth)
      hLayer.set(fx - 2.6, ey, P.outline);
      hLayer.set(fx - 2.6, ey + 1, P.outline);
      hLayer.set(fx + 2.6, ey, P.outline);
      hLayer.set(fx + 2.6, ey + 1, P.outline);
      hLayer.line(fx - 1, hy + 3.8, fx + 1, hy + 3.8, P.outline);
    } else {
      // Determined crisp brows + focused eyes
      hLayer.set(fx - 3.2, ey - 1.0, P.outline);
      hLayer.set(fx - 2.4, ey, P.outline);
      hLayer.set(fx + 3.2, ey - 1.0, P.outline);
      hLayer.set(fx + 2.4, ey, P.outline);
      hLayer.set(fx, hy + 3.8, P.outline);
    }
  }

  if (pose.clipBottomY !== undefined) {
    for (let y = Math.max(0, Math.round(pose.clipBottomY)); y < H; y++) {
      for (let x = 0; x < W; x++) {
        hLayer.erase(x, y);
      }
    }
  }
  hLayer.outline(P.outline);
  buf.blit(hLayer, 0, 0);

  // Draw crisp 1px whiskers AFTER head outline so they NEVER thicken into black cheek blobs!
  if (!pose.clipBottomY || hy + 3 < pose.clipBottomY) {
    if (isPureBack) {
      // Subtle whisker tips peeking out past cheek fur from behind
      buf.set(cx - 7, hy + 1, P.outline);
      buf.set(cx - 8, hy + 2, P.outline);
      buf.set(cx + 7, hy + 1, P.outline);
      buf.set(cx + 8, hy + 2, P.outline);
    } else if (isSideProfile) {
      // Delicate whiskers peeking softly off the cheek behind the snout so mouth stays unobstructed
      const wx = cx + sideDir * 1.4;
      buf.line(wx, hy + 2.4, wx - sideDir * 2.0, hy + 2.0, P.furShade);
      buf.line(wx, hy + 3.4, wx - sideDir * 2.0, hy + 3.8, P.furShade);
    } else if (is3QBack) {
      const wx = cx + sideDir * 6.8;
      buf.set(wx, hy + 1.4, P.furShade);
      buf.set(wx + sideDir, hy + 1.2, P.furShade);
      buf.set(wx, hy + 2.6, P.furShade);
      buf.set(wx + sideDir, hy + 2.9, P.furShade);
    } else {
      buf.line(cx - 8, hy + 1, cx - 5.5, hy + 1.3, P.outline);
      buf.line(cx - 8, hy + 3, cx - 5.5, hy + 2.7, P.outline);
      buf.line(cx + 5.5, hy + 1.3, cx + 8, hy + 1, P.outline);
      buf.line(cx + 5.5, hy + 2.7, cx + 8, hy + 3, P.outline);
    }
  }

  // Flying cartoon sweat drops during climbing struggle (positioned beside temples, clear of effort ticks!)
  if ((pose.sweat ?? 0) > 0) {
    const sp = pose.sweat ?? 0;
    const dx1 = cx - 9 - Math.round(sp * 2.5);
    const dy1 = hy - 1 - Math.round(sp * 1.2);
    buf.rect(dx1, dy1, 2, 2, P.sweat);
    buf.set(dx1, dy1, P.sweatHi);
    buf.set(dx1 + 1, dy1 + 2, P.sweat);

    const dx2 = cx + 9 + Math.round(sp * 2.2);
    const dy2 = hy + Math.round(sp * 0.8);
    buf.rect(dx2, dy2, 2, 2, P.sweat);
    buf.set(dx2, dy2, P.sweatHi);
  }

  // Crisp anime effort / struggle ticks floating clearly ABOVE the ears (no collision with sweat!)
  if (isStraining && effort > 0.35) {
    const blink = Math.floor(armP * 6) % 2 === 0;
    const tickCol = blink ? '#ff9f6e' : '#ffcf8f';
    buf.line(cx - 10, hy - 11, cx - 8, hy - 9, tickCol);
    buf.line(cx - 6, hy - 12, cx - 5, hy - 10, tickCol);
    buf.line(cx + 10, hy - 11, cx + 8, hy - 9, tickCol);
    buf.line(cx + 6, hy - 12, cx + 5, hy - 10, tickCol);
  }

  // Soft pixel-art sigh breath puff drifting gently out of the rat's snout
  if ((pose.sigh ?? 0) > 0.05) {
    const sp = pose.sigh ?? 0;
    const dir = cosY < -0.78 ? 1 : sideDir;
    const baseX = Math.round(cx + dir * (8.2 + sp * 6.5));
    const baseY = Math.round(hy + 2.4 - sp * 3.8);
    if (sp < 0.32) {
      buf.rect(baseX - 1, baseY - 1, 2, 2, '#eef5ff');
      buf.set(baseX, baseY, '#ffffff');
    } else if (sp < 0.72) {
      buf.disc(baseX, baseY, 1.9, '#dce8ff');
      buf.disc(baseX + dir * 2, baseY - 1, 1.3, '#f2f7ff');
      buf.set(baseX - dir * 2, baseY + 1, '#c8d9f5');
      buf.set(baseX, baseY - 1, '#ffffff');
    } else {
      buf.set(baseX, baseY, '#dce8ffcc');
      buf.set(baseX + dir * 2, baseY - 2, '#eef5ff99');
      buf.set(baseX - dir * 2, baseY + 1, '#b8cae888');
    }
  }

  // Classic pulsing pixel-art anger vein mark floating cleanly beside temple (clear of ear outline & top edge!)
  if (pose.expression === 'angry') {
    const pulse = Math.floor(armP * 4) % 2 === 0;
    const vx = Math.round(cx + (isSideProfile || is3QBack ? -sideDir * 9 : -10));
    const vy = Math.max(2, Math.round(hy - 8));
    const vCol = pulse ? '#ff5a6e' : '#ff8e9b';
    buf.line(vx - 1, vy - 2, vx - 1, vy - 1, vCol);
    buf.line(vx - 2, vy - 1, vx - 1, vy - 1, vCol);
    buf.line(vx + 1, vy - 2, vx + 1, vy - 1, vCol);
    buf.line(vx + 1, vy - 1, vx + 2, vy - 1, vCol);
    buf.line(vx - 2, vy + 1, vx - 1, vy + 1, vCol);
    buf.line(vx - 1, vy + 1, vx - 1, vy + 2, vCol);
    buf.line(vx + 1, vy + 1, vx + 2, vy + 1, vCol);
    buf.line(vx + 1, vy + 1, vx + 1, vy + 2, vCol);
  }

  // Pixel-art confused question mark (?) bobbing gently above the right ear
  if (pose.questionMark) {
    const qBob = Math.sin(armP * 4) > 0.2 ? -1 : 0;
    const qx = cx + 10;
    const qy = Math.max(0, Math.round(hy - 11 + qBob));
    const qCol = '#ffe17d';
    const qShade = '#170f21';
    // Dark outline shadow for crisp readability over purple shelf
    buf.rect(qx - 1, qy, 5, 1, qShade);
    buf.rect(qx, qy - 1, 3, 1, qShade);
    buf.rect(qx + 2, qy + 1, 2, 3, qShade);
    buf.rect(qx, qy + 3, 3, 2, qShade);
    buf.rect(qx, qy + 6, 2, 2, qShade);
    // Crisp golden pixel '?'
    buf.line(qx, qy, qx + 2, qy, qCol);
    buf.set(qx, qy + 1, qCol);
    buf.set(qx + 3, qy + 1, qCol);
    buf.set(qx + 3, qy + 2, qCol);
    buf.set(qx + 2, qy + 3, qCol);
    buf.set(qx + 1, qy + 4, qCol);
    buf.set(qx + 1, qy + 6, qCol);
  }

  // Animated pixel-art thinking dots (. . .) floating directly on top of the rat's head
  const td = Math.max(0, Math.min(3, Math.floor(pose.thinkDots ?? 0)));
  if (td > 0) {
    const dy = Math.max(1, Math.round(hy - 11));
    const dotXs = [cx - 5, cx, cx + 5];
    for (let i = 0; i < td; i++) {
      const dx = dotXs[i];
      const hop = i === td - 1 ? -1 : 0;
      buf.rect(dx - 1, dy + hop - 1, 4, 4, '#170f21');
      buf.rect(dx, dy + hop, 2, 2, '#f7f3ff');
      buf.set(dx, dy + hop, '#ffe5a3');
    }
  }

  // Subtle floor/scoot dust puffs
  if ((pose.dust ?? 0) > 0) {
    const dp = pose.dust ?? 0;
    buf.disc(cx - 8 - dp * 2, 40, 1.5, P.dust);
    buf.disc(cx + 8 + dp * 2, 40, 1.5, P.dust);
  }

  return buf;
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * High-detail 2× EPX upscaled rat renderer (88×92 native pixels) matching the
 * 256×256 stage grid with razor-sharp 1px whiskers, brass bow-tie glint,
 * sparkling coupe glass rim, and crisp high-res '?' / bouncing '. . .' FX.
 */
export function renderMouseHD(pose: MousePose): PixelBuffer {
  const basePose: MousePose = {
    ...pose,
    questionMark: false,
    thinkDots: 0,
  };
  const buf = renderMouse(basePose).upscale2x();
  const P = MOUSE_PAL;
  const cx = 44; // 22 * 2
  const by = Math.round((pose.bodyBob ?? 0) * 2);
  const lookShiftY = pose.lookUp ? -2 : 0;
  const hy = 24 + by + Math.round((pose.headTilt ?? 0) * 2) + lookShiftY;
  const armP = pose.armPhase ?? 0;

  const rawYaw = pose.yaw ?? 0;
  const yaw = ((rawYaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const isBack = cosY < -0.55;
  const isSide = Math.abs(sinY) >= 0.78;

  // 1. Subtle crisp crown rim glint on top of skull
  buf.line(cx - 5, hy - 9, cx + 4, hy - 9, '#eef0ff66');

  // 2. Delicate 1px extended whisker tips (adds hand-drawn HD sharpness)
  if (!isBack && !isSide && (!pose.clipBottomY || hy + 6 < pose.clipBottomY * 2)) {
    buf.line(cx - 19, hy + 1, cx - 15, hy + 2, P.furPale);
    buf.line(cx - 19, hy + 6, cx - 15, hy + 5, P.furLight);
    buf.line(cx + 15, hy + 2, cx + 19, hy + 1, P.furPale);
    buf.line(cx + 15, hy + 5, cx + 19, hy + 6, P.furLight);
  }

  // 3. Bartender bow-tie pin, white collar & brass button glints when facing front/3-4
  if (pose.outfit === 'bartender' && !isBack && !isSide) {
    const shirtX = Math.round(cx + sinY * 3.8);
    // Crisp collar highlight ticks
    buf.line(shirtX - 4, 37 + by, shirtX - 2, 37 + by, '#ffffff');
    buf.line(shirtX + 2, 37 + by, shirtX + 4, 37 + by, '#ffffff');
    // Brass bow-tie center pin & waistcoat button glints
    buf.set(shirtX, 37 + by, '#fff0ba');
    buf.set(shirtX, 48 + by, '#ffe8a6');
    buf.set(shirtX, 51 + by, '#ffe8a6');
    buf.set(shirtX, 54 + by, '#ffe8a6');
  }

  // 3b. Soft rosy cheek blush when rat bartender is genuinely happy
  if (pose.expression === 'happy' && !isBack && !isSide) {
    const fx = Math.round(cx + (sinY * 5.2));
    buf.line(fx - 9, hy + 6, fx - 6, hy + 6, '#ff9bb899');
    buf.line(fx + 6, hy + 6, fx + 9, hy + 6, '#ff9bb899');
    buf.set(fx - 8, hy + 7, '#ff9bb866');
    buf.set(fx + 7, hy + 7, '#ff9bb866');
  }

  // 4. Twinkling star sparkles & polish sheen sweeping across the crystal coupe glass
  if (pose.armPose === 'polish' || pose.armPose === 'serve') {
    const gx = pose.armPose === 'polish' ? Math.round(cx - 18) : cx - 16;
    const gy = pose.armPose === 'polish' ? 35 + by : 40 + by;
    const twinkle = Math.sin(armP * 6.0);
    if (twinkle > -0.2) {
      const r = twinkle > 0.4 ? 4 : 2;
      buf.line(gx - 6 - r, gy - 5, gx - 6 + r, gy - 5, '#fffdf5');
      buf.line(gx - 6, gy - 5 - r, gx - 6, gy - 5 + r, '#fffdf5');
      buf.set(gx - 6, gy - 5, '#ffe896');
    }
    if (pose.armPose === 'polish') {
      const tw2 = Math.sin(armP * 6.0 + 2.4);
      if (tw2 > 0.15) {
        buf.line(gx - 1, gy - 10, gx + 3, gy - 10, '#e6f6ff');
        buf.line(gx + 1, gy - 12, gx + 1, gy - 8, '#e6f6ff');
        buf.set(gx + 1, gy - 10, '#ffffff');
      }
      const sweep = Math.round(Math.sin(armP * Math.PI * 4.0) * 2);
      buf.line(gx - 4 + sweep, gy + 1, gx - 1 + sweep, gy - 4, '#ffffffcc');
    }
  }

  // 5. Crisp high-res golden question mark (?) floating clearly above right ear inside alcove
  if (pose.questionMark) {
    const qBob = Math.round(Math.sin(armP * 3.8) * 2.0);
    const qx = cx + 17;
    const qy = Math.max(2, hy - 24 + qBob);
    const qCol = '#ffe17d';
    const qHi = '#fff6cc';
    const qEdge = '#170f21';
    // Outlined curved '?' shape on 88×92 grid
    buf.rect(qx - 1, qy - 1, 9, 3, qEdge);
    buf.rect(qx + 5, qy + 1, 4, 6, qEdge);
    buf.rect(qx + 1, qy + 5, 6, 4, qEdge);
    buf.rect(qx + 1, qy + 8, 4, 3, qEdge);
    buf.rect(qx + 1, qy + 12, 4, 4, qEdge);
    // Inner warm gold pixels
    buf.rect(qx, qy, 7, 2, qCol);
    buf.line(qx + 1, qy, qx + 5, qy, qHi);
    buf.rect(qx, qy + 1, 2, 2, qCol);
    buf.rect(qx + 6, qy + 2, 2, 4, qCol);
    buf.rect(qx + 2, qy + 6, 4, 2, qCol);
    buf.rect(qx + 2, qy + 8, 2, 2, qCol);
    buf.rect(qx + 2, qy + 13, 2, 2, qCol);
    buf.set(qx + 2, qy + 13, qHi);
  }

  // 6. Smooth high-res bouncing thinking dots (. . .) floating clearly above both ears
  const td = Math.max(0, Math.min(3, Math.floor(pose.thinkDots ?? 0)));
  if (td > 0) {
    const dy = Math.max(4, hy - 22);
    const dotXs = [cx - 12, cx, cx + 12];
    for (let i = 0; i < td; i++) {
      const dx = dotXs[i];
      const wave = Math.sin(armP * 4.5 - i * 1.15);
      const hop = Math.round(Math.max(0, wave) * -2.6);
      // Dark crisp rounded pixel outline
      buf.rect(dx - 2, dy + hop - 2, 6, 6, '#170f21');
      buf.rect(dx - 1, dy + hop - 3, 4, 8, '#170f21');
      buf.rect(dx - 3, dy + hop - 1, 8, 4, '#170f21');
      // Soft glowing pearl-cream dot
      buf.rect(dx - 1, dy + hop - 1, 4, 4, '#efe9ff');
      buf.rect(dx, dy + hop, 2, 2, '#fff5d1');
      buf.set(dx - 1, dy + hop - 1, '#ffffff');
    }
  }

  return buf;
}

/**
 * Draws crisp high-res floating head FX ('?' when confused, bouncing '. . .' when thinking)
 * directly in 256×256 stage coordinates so they float cleanly above the rat's ears without clipping.
 */
export function drawMouseSceneFX(
  buf: PixelBuffer,
  centerX: number,
  earTopY: number,
  options: { questionMark?: boolean; thinkDots?: number; timeSec: number },
): void {
  const t = options.timeSec;
  if (options.questionMark) {
    const qBob = Math.round(Math.sin(t * 4.6) * 2.2);
    const qx = Math.round(centerX + 16);
    const qy = Math.round(earTopY - 14 + qBob);
    const qCol = '#ffe17d';
    const qHi = '#fff6cc';
    const qEdge = '#170f21';
    buf.rect(qx - 1, qy - 1, 9, 3, qEdge);
    buf.rect(qx + 5, qy + 1, 4, 6, qEdge);
    buf.rect(qx + 1, qy + 5, 6, 4, qEdge);
    buf.rect(qx + 1, qy + 8, 4, 3, qEdge);
    buf.rect(qx + 1, qy + 12, 4, 4, qEdge);
    buf.rect(qx, qy, 7, 2, qCol);
    buf.line(qx + 1, qy, qx + 5, qy, qHi);
    buf.rect(qx, qy + 1, 2, 2, qCol);
    buf.rect(qx + 6, qy + 2, 2, 4, qCol);
    buf.rect(qx + 2, qy + 6, 4, 2, qCol);
    buf.rect(qx + 2, qy + 8, 2, 2, qCol);
    buf.rect(qx + 2, qy + 13, 2, 2, qCol);
    buf.set(qx + 2, qy + 13, qHi);
  }

  const td = Math.max(0, Math.min(3, Math.floor(options.thinkDots ?? 0)));
  if (td > 0) {
    const dy = Math.round(earTopY - 10);
    const dotXs = [centerX - 13, centerX, centerX + 13];
    for (let i = 0; i < td; i++) {
      const dx = Math.round(dotXs[i]);
      const wave = Math.sin(t * 5.4 - i * 1.15);
      const hop = Math.round(Math.max(0, wave) * -3.0);
      buf.rect(dx - 2, dy + hop - 2, 6, 6, '#170f21');
      buf.rect(dx - 1, dy + hop - 3, 4, 8, '#170f21');
      buf.rect(dx - 3, dy + hop - 1, 8, 4, '#170f21');
      buf.rect(dx - 1, dy + hop - 1, 4, 4, '#efe9ff');
      buf.rect(dx, dy + hop, 2, 2, '#fff5d1');
      buf.set(dx - 1, dy + hop - 1, '#ffffff');
    }
  }
}

export interface MouseSceneFrame {
  buf: PixelBuffer;
  x: number;
  y: number;
  label: string;
  showMouse?: boolean;
  sighTag?: boolean;
  mouseDialogue?: string;
  mouseMood?: 'normal' | 'annoyed' | 'angry' | 'tease' | 'confused' | 'thinking';
  questionMark?: boolean;
  thinkDots?: number;
  stoolState: BarstoolState;
  catCue: CatStoryCue;
}

/**
 * Computes the role-swapped Midnight Bar scene:
 * - Compact RAT bartender behind the y=90 counter (ear tops ~y=68, 22px above counter)
 * - Tall casual-outfit KURO customer seated right on barstool #2 (x=70)
 *
 * 37.6s Dialogue Timeline:
 *  0.0–1.6s  : Rat greets/polishes quietly, Kuro sits tired
 *  1.6–4.0s  : Rat (happy)     "Oh? hey babyyy!!"
 *  4.0–7.2s  : Rat (confused?) "Kenapa kamu kesini tumben?"
 *  7.2–10.4s : Cat (tired)     "I just want to see you"
 * 10.4–12.4s : Cat (sigh)      *sigh...*
 * 12.4–15.4s : Cat (tired)     "i miss you"
 * 15.4–18.4s : Cat (excited)   "and im in a mood for a beer!"
 * 18.4–21.6s : Rat (happy)     "mau beer? segelas aja ya"
 * 21.6–24.8s : Cat (pleading)  "awh cmonn youre almost closing"
 * 24.8–28.0s : Cat (pleading)  "i can get anything i want right?"
 * 28.0–31.0s : Rat (thinking)  "hmm.."  with animated . . . dots above head
 * 31.0–33.2s : Rat turns around to grab a glass from the shelf & turns back
 * 33.2–37.6s : Rat (tease, polishing glass) "maybe if you try to flatter me you'll get a free drink"
 */
export function buildMouseSceneFrame(
  mode: MouseStoryMode,
  timeSec: number,
): MouseSceneFrame | null {
  if (mode === 'hidden') return null;

  const ratCenterX = 176; // centered cleanly in open lavender window beside tall Kuro at x=82
  const centerOffset = 44; // half of 88px HD rat buffer
  const ratX = ratCenterX - centerOffset; // 132
  const ratY = 128; // ear tops ≈ 134 (46px above y=180 counter), hands/glass rest nicely along y=176..180

  const cycleT = ((timeSec % 37.6) + 37.6) % 37.6;

  let mouseExpr: MouseExpression = 'neutral';
  let mouseArm: MousePose['armPose'] = 'serve';
  let mouseYaw = -0.32;
  let mouseLookUp = true;
  let questionMark = false;
  let thinkDots = 0;
  let mouseDialogue: string | undefined;
  let mouseMood: MouseSceneFrame['mouseMood'] = 'normal';
  let ratBob = Math.sin(timeSec * 2.4) * 0.45;
  let earBounceL = 0;
  let earBounceR = 0;
  let headTilt = 0;
  let label = 'Rat bartender tends the bar for tall Kuro';
  let catCue: CatStoryCue;

  if (cycleT < 1.6) {
    mouseExpr = 'happy';
    mouseArm = 'idle';
    label = 'Kuro drops by the bar after work';
    catCue = { action: 'tired', pupilDir: 1, pupilDown: true, mood: 'tired' };
  } else if (cycleT < 4.0) {
    mouseExpr = 'happy';
    mouseArm = 'idle';
    mouseMood = 'normal';
    earBounceL = Math.sin(timeSec * 5.8) > 0.4 ? -0.7 : 0;
    earBounceR = Math.sin(timeSec * 5.8) > 0.4 ? -0.7 : 0;
    headTilt = Math.sin(timeSec * 3.2) * 0.35;
    mouseDialogue = 'Oh? hey babyyy!!';
    label = 'Rat bartender beams: "Oh? hey babyyy!!"';
    catCue = { action: 'tired', pupilDir: 1, pupilDown: true, mood: 'tired' };
  } else if (cycleT < 7.2) {
    mouseExpr = 'confused';
    mouseArm = 'idle';
    mouseMood = 'confused';
    questionMark = true;
    mouseDialogue = 'Kenapa kamu kesini tumben?';
    label = 'Rat bartender tilts head: "Kenapa kamu kesini tumben?"';
    catCue = { action: 'tired', pupilDir: 1, pupilDown: true, mood: 'tired' };
  } else if (cycleT < 10.4) {
    mouseExpr = 'neutral';
    mouseArm = 'idle';
    label = 'Kuro looks tired: "I just want to see you"';
    catCue = {
      action: 'tired',
      pupilDir: 1,
      pupilDown: true,
      mood: 'tired',
      dialogue: 'I just want to see you',
    };
  } else if (cycleT < 12.4) {
    const sp = (cycleT - 10.4) / 2.0;
    mouseExpr = 'neutral';
    mouseArm = 'idle';
    label = 'Kuro exhales softly... *sigh*';
    catCue = {
      action: 'sigh',
      pupilDir: 1,
      pupilDown: true,
      sigh: sp < 0.14 ? 0 : (sp - 0.14) / 0.86,
      sighTag: sp > 0.14 && sp < 0.92,
    };
  } else if (cycleT < 15.4) {
    mouseExpr = 'happy';
    mouseArm = 'idle';
    label = 'Kuro says softly: "i miss you"';
    catCue = {
      action: 'tired',
      pupilDir: 1,
      pupilDown: true,
      mood: 'tired',
      dialogue: 'i miss you',
    };
  } else if (cycleT < 18.4) {
    mouseExpr = 'happy';
    mouseArm = 'idle';
    label = 'Kuro perks up: "and im in a mood for a beer!"';
    catCue = {
      action: 'excited',
      pupilDir: 1,
      pupilDown: true,
      mood: 'excited',
      dialogue: 'and im in a mood for a beer!',
    };
  } else if (cycleT < 21.6) {
    mouseExpr = 'happy';
    mouseArm = 'idle';
    mouseMood = 'normal';
    mouseDialogue = 'mau beer? segelas aja ya';
    label = 'Rat bartender replies: "mau beer? segelas aja ya"';
    catCue = { action: 'excited', pupilDir: 1, pupilDown: true, mood: 'excited' };
  } else if (cycleT < 24.8) {
    mouseExpr = 'neutral';
    mouseArm = 'idle';
    label = 'Kuro pleads: "awh cmonn youre almost closing"';
    catCue = {
      action: 'pleading',
      pupilDir: 1,
      pupilDown: true,
      mood: 'pleading',
      dialogue: 'awh cmonn youre almost closing',
    };
  } else if (cycleT < 28.0) {
    mouseExpr = 'neutral';
    mouseArm = 'idle';
    label = 'Kuro still pleads: "i can get anything i want right?"';
    catCue = {
      action: 'pleading',
      pupilDir: 1,
      pupilDown: true,
      mood: 'pleading',
      dialogue: 'i can get anything i want right?',
    };
  } else if (cycleT < 31.0) {
    mouseExpr = 'thinking';
    mouseArm = 'idle';
    mouseMood = 'thinking';
    thinkDots = 1 + (Math.floor((cycleT - 28.0) * 2.0) % 3);
    mouseDialogue = 'hmm..';
    label = 'Rat bartender thinks: "hmm.."';
    catCue = { action: 'pleading', pupilDir: 1, pupilDown: true, mood: 'pleading' };
  } else if (cycleT < 33.2) {
    // Turn around smoothly to face the back shelf, reach up for a glass, and spin back to Kuro!
    const gp = (cycleT - 31.0) / 2.2;
    mouseExpr = 'tease';
    mouseMood = 'tease';
    mouseLookUp = false;
    mouseDialogue = "maybe if you try to flatter me you'll get a free drink";
    if (gp < 0.34) {
      // Smooth eased spin toward back shelf (-0.32 -> -PI)
      const u = easeInOutCubic(gp / 0.34);
      mouseYaw = -0.32 + (-Math.PI - -0.32) * u;
      mouseArm = 'idle';
      earBounceL = Math.sin(u * Math.PI) * -0.8;
      earBounceR = Math.sin(u * Math.PI) * 0.6;
    } else if (gp < 0.70) {
      // Face back shelf & reach up gracefully to grab a glass
      mouseYaw = -Math.PI;
      mouseArm = 'reachUp';
      ratBob = Math.sin(((gp - 0.34) / 0.36) * Math.PI) * -0.9;
    } else {
      // Smooth eased spin back holding glass (-PI -> -0.32)
      const u = easeInOutCubic((gp - 0.70) / 0.30);
      mouseYaw = -Math.PI + (-0.32 - -Math.PI) * u;
      mouseArm = 'serve';
      earBounceL = Math.sin(u * Math.PI) * 0.7;
      earBounceR = Math.sin(u * Math.PI) * -0.7;
    }
    label = 'Rat turns to grab a glass from the shelf';
    catCue = { action: 'pleading', pupilDir: 1, pupilDown: true, mood: 'pleading' };
  } else {
    mouseExpr = 'tease';
    mouseArm = 'polish';
    mouseMood = 'tease';
    mouseDialogue = "maybe if you try to flatter me you'll get a free drink";
    headTilt = Math.sin(timeSec * 3.1) * 0.35;
    earBounceR = Math.sin(timeSec * 4.5) > 0.65 ? -0.7 : 0;
    label = 'Rat teases while polishing a glass in front of Kuro';
    catCue = { action: 'tease', pupilDir: 1, pupilDown: true, mood: 'tease' };
  }

  // Subtle lively ear bounce & speaking cadence whenever rat is talking
  if (mouseDialogue) {
    ratBob += Math.sin(timeSec * 7.2) * 0.25;
    if (mouseMood === 'confused') {
      earBounceR = Math.sin(timeSec * 3.6) * 0.6;
      headTilt = -0.35;
    } else if (mouseMood === 'thinking') {
      earBounceL = Math.sin(timeSec * 2.5) > 0.5 ? -0.5 : 0;
    }
  }

  return {
    buf: renderMouseHD({
      outfit: 'bartender',
      expression: mouseExpr,
      yaw: mouseYaw,
      facing: -1,
      lookUp: mouseLookUp,
      bodyBob: ratBob,
      headTilt,
      earBounceL,
      earBounceR,
      armPose: mouseArm,
      armPhase: timeSec * 1.45,
      legPose: 'stand',
      tailPhase: timeSec * 1.05,
      questionMark: false,
      thinkDots: 0,
    }),
    x: ratX,
    y: ratY,
    showMouse: true,
    mouseDialogue,
    mouseMood,
    questionMark,
    thinkDots,
    label,
    stoolState: {
      index: 0,
      spinAngle: Math.PI * 0.42, // facing right toward the rat bartender
      wobbleY: 0,
      tiltX: 0,
      showBackrest: true,
    },
    catCue,
  };
}

export interface MouseVariantDef {
  id: string;
  label: string;
  caption: string;
  build: (phase: number) => MousePose;
}

export const MOUSE_VARIANTS: MouseVariantDef[] = [
  {
    id: 'bartender',
    label: 'Bartender',
    caption: 'Tailored burgundy vest, brass bow tie & glass-polishing cloth behind the counter.',
    build: (p) => ({
      outfit: 'bartender',
      expression: 'tease',
      yaw: -0.25,
      bodyBob: Math.sin(p * Math.PI * 2) > 0.5 ? -1 : 0,
      armPose: 'polish',
      armPhase: p * 1.5,
      legPose: 'stand',
      tailPhase: p,
    }),
  },
  {
    id: 'sword',
    label: 'Sword Ready',
    caption: 'Short humanoid stance with bandana, vest, boots & broadsword.',
    build: (p) => ({
      outfit: 'sword',
      expression: 'determined',
      yaw: 0,
      bodyBob: Math.sin(p * Math.PI * 2) > 0.5 ? -1 : 0,
      armPose: 'sword',
      legPose: 'wide',
      scarfWave: p,
      tailPhase: p,
    }),
  },
  {
    id: 'bare',
    label: 'No Gear',
    caption: 'Base short humanoid silhouette with curious expression & whiskers.',
    build: (p) => ({
      outfit: 'bare',
      expression: 'surprised',
      yaw: 0,
      bodyBob: Math.sin(p * Math.PI * 2) > 0.5 ? -1 : 0,
      armPose: 'idle',
      legPose: 'stand',
      tailPhase: p,
    }),
  },
];
