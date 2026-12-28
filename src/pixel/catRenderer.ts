import { PixelBuffer, Point } from './buffer';
import { CatPalette } from './palettes';

export type HeadView = 'front' | 'threeQuarter' | 'side' | 'bow' | 'lookUp' | 'lookDown' | 'overShoulder' | 'back';
export type EyeState = 'open' | 'half' | 'blink' | 'wink' | 'focus';
export type ExpressionId =
  | 'calm'
  | 'happy'
  | 'laugh'
  | 'excited'
  | 'focused'
  | 'wink'
  | 'smug'
  | 'determined'
  | 'sleepy'
  | 'blink'
  | 'annoyed'
  | 'angry'
  | 'sigh'
  | 'tired'
  | 'pleading';

export const EXPRESSION_OPTIONS: { id: ExpressionId | 'auto'; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'calm', label: 'Calm' },
  { id: 'happy', label: 'Happy' },
  { id: 'excited', label: 'Excited' },
  { id: 'focused', label: 'Focused' },
  { id: 'wink', label: 'Wink' },
  { id: 'smug', label: 'Smug' },
  { id: 'determined', label: 'Determined' },
  { id: 'sleepy', label: 'Sleepy' },
];

export type PropType = 'none' | 'shaker' | 'coupe' | 'tray' | 'pour' | 'wipe' | 'flourish' | 'towelHold' | 'holdGlassNapkin';

export interface LimbSpec {
  start?: Point;
  mid: Point;
  end: Point;
  layer: 'back' | 'front';
  inPocket?: boolean;
  showSole?: boolean;
  footDir?: number; // -1 left, 1 right, 0 front
  footTilt?: number; // vertical tilt px at toe
  towelOver?: boolean;
}

export interface TailSpec {
  start?: Point;
  c1: Point;
  c2: Point;
  tip: Point;
  layer?: 'back' | 'front';
  r0?: number;
  r1?: number;
}

export interface PropSpec {
  type: PropType;
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  tilt?: number;
  phase?: number;
  active?: boolean;
}

export interface CatPose {
  flipX?: boolean;
  headView: HeadView;
  headX: number;
  headY: number;
  headShiftX?: number;
  eyeState?: EyeState;
  expression?: ExpressionId;
  /** Optional gaze override used in storyline interactions (defaults to dead-center 0) */
  pupilDir?: -1 | 0 | 1;
  /** Shift pupil 1px lower inside iris when watching something short/below counter */
  pupilDown?: boolean;
  /** Subtle parted-mouth frame for animated chuckling */
  mouthOpen?: boolean;
  /** 0..1 sigh exhale breath puff progress */
  sigh?: number;
  /** Render pulsing anime anger vein mark beside temple */
  angerPulse?: boolean;
  earTwitchL?: number;
  earTwitchR?: number;
  torsoTop: Point;
  torsoBot: Point;
  torsoWidthTop: number;
  torsoWidthBot: number;
  torsoMode?: 'front' | 'side' | 'threeQuarter' | 'bow' | 'crouch' | 'back';
  outfit?: 'bartender' | 'casual';
  showApron?: boolean;
  apronSway?: number;
  apronLength?: number;
  showJacketBack?: boolean;
  leftArm: LimbSpec;
  rightArm: LimbSpec;
  leftLeg: LimbSpec;
  rightLeg: LimbSpec;
  tail: TailSpec;
  prop?: PropSpec;
  shadowX?: number;
  shadowY?: number;
  shadowRx?: number;
  shadowRy?: number;
  shadowStyle?: 'blue' | 'slate';
  hideShadow?: boolean;
}

export interface RenderOptions {
  palette: CatPalette;
  showProps?: boolean;
  showShadow?: boolean;
  backdropMode?: 'bar' | 'sage' | 'obsidian' | 'transparent';
  expressionOverride?: ExpressionId | 'auto';
  time?: number;
}

export function getResolvedExpression(
  pose: CatPose,
  override?: ExpressionId | 'auto',
): ExpressionId {
  if (override && override !== 'auto') return override;
  if (pose.expression) return pose.expression;
  switch (pose.eyeState) {
    case 'blink':
      return 'blink';
    case 'wink':
      return 'wink';
    case 'focus':
      return 'focused';
    case 'open':
      return 'excited';
    default:
      return 'calm';
  }
}

export const SPRITE_SIZE = 256;
const BASE_SIZE = 128;
const S = 2; // Maps 0..64 pose rig coordinates onto 128×128 base, then EPX upscale2x() -> native 256×256

function pt(p: Point): Point {
  return { x: p.x * S, y: p.y * S };
}

/**
 * Draws the crisp hand-pixelled cast shadow underneath the cat on the 128×128 base layer.
 */
function drawShadow(buf: PixelBuffer, pose: CatPose, pal: CatPalette, barFloor: boolean): void {
  if (pose.hideShadow) return;
  const sx = (pose.shadowX ?? 32) * S;
  const sy = (pose.shadowY ?? 56) * S;
  const rx = (pose.shadowRx ?? 10) * S;
  const ry = (pose.shadowRy ?? 2.6) * S;

  if (barFloor) {
    buf.ellipse(sx, sy, rx + 5, ry + 1.5, '#120b0999');
    buf.ellipse(sx, sy, Math.max(4, rx - 2), Math.max(1.5, ry - 0.8), '#090504cc');
    return;
  }

  const isSlate = pose.shadowStyle === 'slate';
  const main = isSlate ? '#6d7a89cc' : pal.shadowBlue;
  const rim = isSlate ? '#95a3b5dd' : pal.shadowRim;

  buf.ellipse(sx, sy, rx, ry, main);
  buf.ellipse(sx - 2, sy - 0.4, Math.max(4, rx - 6), Math.max(1.6, ry - 1.8), rim);
}

/**
 * Draws the sinuous black-cat tail with smooth satin sheen and crisp 1px outline.
 */
function drawTail(buf: PixelBuffer, pose: CatPose, pal: CatPalette): void {
  const layer = new PixelBuffer(buf.width, buf.height);
  const root = pt(pose.tail.start ?? { x: pose.torsoBot.x, y: pose.torsoBot.y - 2 });
  const c1 = pt(pose.tail.c1);
  const c2 = pt(pose.tail.c2);
  const tip = pt(pose.tail.tip);
  const r0 = (pose.tail.r0 ?? 1.85) * S;
  const r1 = (pose.tail.r1 ?? 1.2) * S;

  layer.cubicBezier(root, c1, c2, tip, r0, r1, pal.furBase, 44);
  layer.rimShade(pal.furBase, pal.furMid, 0, -1);
  layer.rimShade(pal.furMid, pal.furRim, 0, -1);
  layer.shadowEdge(pal.furBase, pal.furDark, 0, 1);
  layer.disc(tip.x, tip.y, r1, pal.furBase);
  layer.set(tip.x - 1, tip.y - 1, pal.furMid);

  layer.outline(pal.outline);
  buf.blit(layer, 0, 0);
}

/**
 * Draws a slender tailored trouser leg + dress loafer with warm leather sole.
 */
function drawLeg(
  buf: PixelBuffer,
  hipLogical: Point,
  leg: LimbSpec,
  pal: CatPalette,
  isBack: boolean,
): void {
  const layer = new PixelBuffer(buf.width, buf.height);
  const start = pt(leg.start ?? hipLogical);
  const mid = pt(leg.mid);
  const end = pt(leg.end);
  const baseCol = isBack ? pal.pantsDark : pal.pantsBase;
  const hiCol = isBack ? pal.pantsBase : pal.pantsLight;

  // Crisp tailored slim-fit trousers
  layer.capsule(start.x, start.y, mid.x, mid.y, 4.8, 3.8, baseCol);
  layer.capsule(mid.x, mid.y, end.x, end.y, 3.8, 2.7, baseCol);

  // Subtle crease & directional fabric sheen
  if (!isBack) {
    layer.rimShade(baseCol, hiCol, -1, 0);
    layer.line(start.x - 1, start.y + 4, mid.x - 1, mid.y, hiCol);
    layer.line(mid.x - 1, mid.y + 2, end.x - 0.5, end.y - 3, hiCol);
  }
  if (!isBack) {
    layer.shadowEdge(baseCol, pal.pantsDark, 1, 0);
  }

  // Polished dress loafer shoe
  const fDir = leg.footDir ?? 1;
  const tilt = (leg.footTilt ?? 0) * S;
  const shoeCol = isBack ? pal.furDark : pal.shoeBase;
  const toeX = end.x + (fDir === 0 ? 0 : fDir * 8.2);
  const toeY = end.y + 3.0 + tilt;
  const heelX = end.x - (fDir === 0 ? 0 : fDir * 2.2);
  const heelY = end.y + 3.0;

  if (fDir === 0) {
    layer.ellipse(end.x, end.y + 3.4, 4.0, 3.2, shoeCol);
    layer.ellipse(end.x - 1, end.y + 2.2, 2.0, 1.0, pal.shoeLight);
    if (leg.showSole) {
      layer.rect(end.x - 3.2, end.y + 5.6, 6.6, 2.2, pal.shoeSole);
    }
  } else {
    layer.capsule(heelX, heelY, toeX, toeY, 3.0, 2.2, shoeCol);
    // Crisp trouser cuff seam over ankle
    layer.line(end.x - 2.6, end.y + 0.5, end.x + 2.6, end.y + 0.5, isBack ? pal.pantsBase : pal.pantsLight);
    // Glossy leather toe highlight
    layer.line(
      (heelX + toeX) * 0.45,
      Math.min(heelY, toeY) - 1.3,
      toeX - fDir * 1.2,
      toeY - 1.1,
      pal.shoeLight,
    );
    // Warm cognac-brown leather sole
    if (leg.showSole) {
      layer.capsule(heelX, heelY + 2.5, toeX, toeY + 2.4, 1.2, 1.0, pal.shoeSole);
      layer.line(heelX + fDir, heelY + 1.4, toeX - fDir * 0.5, toeY + 1.4, '#bd723c');
    } else {
      layer.line(heelX, heelY + 2.6, toeX, toeY + 2.6, pal.shoeSole);
      layer.line(heelX, heelY + 3.1, toeX, toeY + 3.1, pal.shoeSole);
    }
  }

  layer.outline(pal.outline);
  buf.blit(layer, 0, 0);
}

/**
 * Warm unbleached cotton-linen tones so bartender towels read unmistakably as
 * soft woven fabric and separate cleanly from cool white dress shirt sleeves.
 */
function getTowelColors(pal: CatPalette) {
  return {
    light: '#fdf9f0',
    base: '#efe5d1',
    shade: '#cab99e',
    deep: '#a69378',
    stripe: pal.bowTie,
    stripeDark: pal.bowTieShade,
    fringe: '#dfd2ba',
  };
}

/**
 * Draws a soft, folded, pleated pixel-art bartender towel with a peeking back
 * layer, natural gravity drape, curved double bistro stripes, and hem fringe.
 * Rendered on its own PixelBuffer and outlined so it never fuses into sleeves or aprons.
 */
function drawFoldedTowel(
  buf: PixelBuffer,
  opts: {
    mode: 'drapedOverArm' | 'tucked' | 'hanging';
    x: number;
    y: number;
    width: number;
    length: number;
    sway?: number;
    isBack?: boolean;
    withGripPaw?: boolean;
    pal: CatPalette;
  },
): void {
  const { mode, x, y, width, length, pal, withGripPaw } = opts;
  const sway = opts.sway ?? 0;
  const isBack = opts.isBack ?? false;
  const t = getTowelColors(pal);
  const layer = new PixelBuffer(buf.width, buf.height);

  const cx = Math.round(x);
  const topY = Math.round(y);
  const w = Math.max(6, width);
  const h = Math.max(9, length);

  const mainBase = isBack ? t.shade : t.base;
  const mainHi = isBack ? t.base : t.light;
  const mainShade = isBack ? t.deep : t.shade;
  const backFill = isBack ? t.deep : t.shade;

  if (mode === 'drapedOverArm') {
    // 1. Back hanging flap (shifted slightly right/down and longer for layered folded depth)
    const bTopW = w * 0.42;
    const bBotW = w * 0.48;
    const bShift = 1.6;
    const bLen = h + 2.0;
    layer.polygon(
      [
        { x: cx - bTopW + bShift, y: topY + 2 },
        { x: cx + bTopW + bShift, y: topY + 2 },
        { x: cx + bBotW + bShift + sway, y: topY + bLen },
        { x: cx - bBotW + bShift + sway, y: topY + bLen - 0.5 },
      ],
      backFill,
    );
    const bSy = Math.round(topY + bLen - 3);
    layer.line(cx - bBotW + bShift + 1 + sway, bSy, cx + bBotW + bShift + sway, bSy, t.stripeDark);

    // 2. Front hanging drape panel (narrow under saddle fold, softly flared at wavy hem)
    const fTopW = w * 0.42;
    const fBotW = w * 0.56;
    const hemY = topY + h;
    layer.polygon(
      [
        { x: cx - fTopW, y: topY + 0.5 },
        { x: cx + fTopW, y: topY + 0.5 },
        { x: cx + fBotW + sway, y: hemY - 0.4 },
        { x: cx + sway + 1.0, y: hemY + 0.6 },
        { x: cx + sway - 1.2, y: hemY - 0.1 },
        { x: cx - fBotW + sway, y: hemY + 0.5 },
      ],
      mainBase,
    );

    // 3. Soft rounded saddle crest wrapping OVER the top of the forearm
    layer.ellipse(cx, topY + 0.6, fTopW + 0.8, 2.0, mainHi);
    layer.line(cx - fTopW + 1, topY - 1, cx + fTopW - 1, topY - 1, t.light);
    layer.line(cx - fTopW + 0.5, topY + 2, cx + fTopW - 0.5, topY + 2, mainShade);

    // 4. Vertical soft fabric pleats fanning gently from fold to hem
    const pLeftX0 = cx - fTopW * 0.45;
    const pLeftX1 = cx - fBotW * 0.42 + sway;
    const pRightX0 = cx + fTopW * 0.36;
    const pRightX1 = cx + fBotW * 0.38 + sway;
    layer.line(pLeftX0, topY + 2.6, pLeftX1, hemY - 0.4, mainShade);
    layer.line(pLeftX0 + 1.0, topY + 2.6, pLeftX1 + 1.0, hemY - 0.4, mainHi);
    layer.line(pRightX0, topY + 2.8, pRightX1, hemY - 0.6, mainShade);
    layer.line(cx - fTopW + 0.5, topY + 2.4, cx - fBotW + 0.5 + sway, hemY - 0.2, mainHi);
    layer.line(cx + fTopW - 0.2, topY + 2.2, cx + fBotW - 0.2 + sway, hemY - 0.6, mainShade);

    // 5. Crisp pixel-aligned double bistro stripes near the bottom hem
    const sX0 = Math.round(cx - fBotW + sway + 0.5);
    const sX1 = Math.round(cx + fBotW + sway - 0.5);
    const s1Y = Math.round(hemY - 4);
    const s2Y = Math.round(hemY - 2);
    layer.line(sX0, s1Y, sX1, s1Y, t.stripe);
    layer.line(sX0, s2Y, sX1, s2Y, t.stripe);
    // Shade stripe subtly inside vertical pleat valleys
    layer.set(Math.round(pLeftX1), s1Y, t.stripeDark);
    layer.set(Math.round(pLeftX1), s2Y, t.stripeDark);
    layer.set(Math.round(pRightX1), s2Y, t.stripeDark);

    // Soft hem border highlight
    layer.line(sX0 + 1, Math.round(hemY), sX1 - 1, Math.round(hemY), t.fringe);
  } else if (mode === 'tucked') {
    // Tucked neatly into apron sash: narrow pinch at waist fanning into crisp pleated tail
    const topW = w * 0.29;
    const botW = w * 0.53;
    const hemY = topY + h;

    // Back peeking folded edge
    layer.polygon(
      [
        { x: cx - topW * 0.5 + 1.1, y: topY + 0.5 },
        { x: cx + topW + 1.2, y: topY + 0.5 },
        { x: cx + botW + 1.4 + sway, y: hemY + 1.0 },
        { x: cx - botW * 0.1 + sway, y: hemY + 0.6 },
      ],
      t.deep,
    );
    const bSy = Math.round(hemY - 1);
    layer.line(cx + sway, bSy, cx + botW + 1.0 + sway, bSy, t.stripeDark);

    // Front soft gathered flare
    layer.polygon(
      [
        { x: cx - topW, y: topY },
        { x: cx + topW, y: topY },
        { x: cx + botW + sway, y: hemY - 0.3 },
        { x: cx + sway + 0.5, y: hemY + 0.5 },
        { x: cx - botW + sway, y: hemY - 0.1 },
      ],
      mainBase,
    );

    // Bunched puff right under sash waistband + tuck crease
    layer.ellipse(cx, topY + 0.7, topW + 0.6, 1.2, mainHi);
    layer.line(cx - topW, topY, cx + topW, topY, t.deep);

    // Vertical pleat folds
    const pL = cx - botW * 0.42 + sway;
    const pR = cx + botW * 0.42 + sway;
    layer.line(cx - 0.5, topY + 1.4, pL, hemY - 0.2, mainShade);
    layer.line(cx + 0.5, topY + 1.4, pL + 1.0, hemY - 0.2, mainHi);
    layer.line(cx + 0.9, topY + 1.5, pR, hemY - 0.3, mainShade);

    // Crisp horizontal double bistro stripe near bottom hem
    const sX0 = Math.round(cx - botW + sway + 0.5);
    const sX1 = Math.round(cx + botW + sway - 0.5);
    const s1 = Math.round(hemY - 3);
    const s2 = Math.round(hemY - 1.5);
    layer.line(sX0, s1, sX1, s1, t.stripe);
    layer.line(sX0, s2, sX1, s2, t.stripe);
    layer.set(Math.round(pL), s2, t.stripeDark);
    layer.set(Math.round(pR), s2, t.stripeDark);
  } else {
    // 'hanging' — pinched from top by a paw, fanning softly downward with layered flaps
    const pinchW = w * 0.27;
    const botW = w * 0.55;
    const hemY = topY + h;

    // Back layered corner peeking out wider & longer
    layer.polygon(
      [
        { x: cx - pinchW * 0.4, y: topY + 1.0 },
        { x: cx + pinchW * 1.1, y: topY + 1.0 },
        { x: cx + botW + 1.6 + sway, y: hemY + 1.6 },
        { x: cx - botW * 0.3 + sway, y: hemY + 0.8 },
      ],
      backFill,
    );
    const bSy = Math.round(hemY - 1);
    layer.line(cx - botW * 0.1 + sway, bSy, cx + botW + 1.2 + sway, bSy, t.stripeDark);

    // Front soft draped body flaring naturally with gently curved bottom hem
    layer.polygon(
      [
        { x: cx - pinchW, y: topY + 0.5 },
        { x: cx + pinchW, y: topY + 0.5 },
        { x: cx + botW + sway, y: hemY - 0.4 },
        { x: cx + botW * 0.25 + sway, y: hemY + 0.7 },
        { x: cx - botW * 0.25 + sway, y: hemY - 0.1 },
        { x: cx - botW + sway, y: hemY + 0.5 },
      ],
      mainBase,
    );

    // Soft pinched gather crown
    layer.ellipse(cx, topY + 0.8, pinchW + 0.6, 1.6, mainHi);
    // Fanning drape creases from paw grip down to hem
    const pL = cx - botW * 0.48 + sway;
    const pR = cx + botW * 0.36 + sway;
    layer.line(cx - pinchW * 0.5, topY + 1.6, pL, hemY - 0.2, mainShade);
    layer.line(cx, topY + 1.6, pL + 1.2, hemY - 0.2, mainHi);
    layer.line(cx + pinchW * 0.45, topY + 1.6, pR, hemY - 0.4, mainShade);
    layer.line(cx - pinchW + 0.4, topY + 1.4, cx - botW + 0.7 + sway, hemY, mainHi);

    // Crisp pixel-aligned double bistro stripes near hem
    const sX0 = Math.round(cx - botW + sway + 0.6);
    const sX1 = Math.round(cx + botW + sway - 0.6);
    const s1 = Math.round(hemY - 4);
    const s2 = Math.round(hemY - 2);
    layer.line(sX0, s1, sX1, s1, t.stripe);
    layer.line(sX0, s2, sX1, s2, t.stripe);
    layer.set(Math.round(pL), s1, t.stripeDark);
    layer.set(Math.round(pL), s2, t.stripeDark);
    layer.set(Math.round(pR), s2, t.stripeDark);

    // Soft hem border highlight
    layer.line(sX0 + 1, Math.round(hemY), sX1 - 1, Math.round(hemY), t.fringe);
  }

  layer.outline(pal.outline);
  buf.blit(layer, 0, 0);

  // Small black-cat paw pinching the top gather so grip reads cleanly
  if (withGripPaw) {
    const pLayer = new PixelBuffer(buf.width, buf.height);
    pLayer.ellipse(cx, topY + 0.1, 2.4, 1.8, pal.furBase);
    pLayer.set(cx - 0.9, topY - 0.5, pal.furMid);
    pLayer.set(cx, topY - 0.7, pal.furRim);
    pLayer.outline(pal.outline);
    buf.blit(pLayer, 0, 0);
  }
}

/**
 * Draws the bartender's glass-polishing towel pinched inside Kuro's paw,
 * pressed into the crystal coupe bowl with a draped bistro-striped tail
 * spilling softly over the rim.
 */
function drawWipeCloth(
  buf: PixelBuffer,
  clothX: number,
  clothY: number,
  gx: number,
  gy: number,
  angle: number,
  pal: CatPalette,
): void {
  const t = getTowelColors(pal);
  const cLayer = new PixelBuffer(buf.width, buf.height);
  const cx = Math.round(clothX);
  const cy = Math.round(clothY);
  const trail = -Math.sin(angle) * 2.0;
  const side = Math.sin(angle) >= 0 ? 1 : -1;

  // 1. Inner cloth fold pressed down inside the crystal coupe bowl
  cLayer.polygon(
    [
      { x: cx - 3.8, y: cy - 1.0 },
      { x: cx + 4.0, y: cy - 1.0 },
      { x: cx + 3.0, y: cy + 3.4 },
      { x: cx - 2.8, y: cy + 3.6 },
    ],
    t.shade,
  );

  // 2. Draped corner spilling gracefully OVER the coupe rim & down the front glass side
  const drX = cx + side * 1.8 + trail * 0.35;
  const drBotY = gy + 3.0;
  cLayer.polygon(
    [
      { x: cx - 3.2, y: cy - 2.0 },
      { x: cx + 3.4, y: cy - 2.0 },
      { x: drX + 4.2, y: drBotY - 0.3 },
      { x: drX + 0.8, y: drBotY + 0.8 },
      { x: drX - 3.6, y: drBotY - 0.2 },
    ],
    t.base,
  );

  // 3. Soft rumpled crest gathered up around the paw grip
  cLayer.ellipse(cx, cy - 1.7, 3.6, 2.2, t.light);
  cLayer.line(cx - 2.2, cy - 2.9, cx + 2.2, cy - 2.9, '#ffffff');
  // Peeking rear corner fold fluttering slightly opposite to motion
  cLayer.polygon(
    [
      { x: cx - side * 1.4, y: cy - 2.8 },
      { x: cx - side * 4.8 + trail * 0.45, y: cy - 0.4 },
      { x: cx - side * 2.2, y: cy + 1.8 },
    ],
    t.shade,
  );

  // 4. Soft vertical cloth folds radiating from grip down over the rim drape
  cLayer.line(cx - 1.2, cy - 0.2, drX - 1.4, drBotY - 0.2, t.shade);
  cLayer.line(cx - 0.1, cy - 0.2, drX - 0.2, drBotY - 0.1, t.light);
  cLayer.line(cx + 1.4, cy - 0.2, drX + 1.7, drBotY - 0.3, t.shade);
  cLayer.line(cx - 2.5, cy + 0.6, cx + 2.7, cy + 0.6, t.light);

  // 5. Crisp pixel-aligned double bistro stripes near the draped hem
  const sX0 = Math.round(drX - 3.0);
  const sX1 = Math.round(drX + 3.4);
  const s1 = Math.round(drBotY - 3);
  const s2 = Math.round(drBotY - 1);
  cLayer.line(sX0, s1, sX1, s1, t.stripe);
  cLayer.line(sX0, s2, sX1, s2, t.stripe);
  cLayer.set(Math.round(drX - 1.4), s2, t.stripeDark);
  cLayer.set(Math.round(drX + 1.7), s2, t.stripeDark);

  cLayer.outline(pal.outline);
  buf.blit(cLayer, 0, 0);

  // 6. Subtle black-cat paw thumb gripping the arm-side top fold (never floating dead-center!)
  const pLayer = new PixelBuffer(buf.width, buf.height);
  pLayer.ellipse(cx - 1.4, cy - 2.4, 1.9, 1.2, pal.furBase);
  pLayer.set(cx - 2.0, cy - 2.8, pal.furMid);
  pLayer.outline(pal.outline);
  buf.blit(pLayer, 0, 0);
}

/**
 * Draws the bartender half-apron tied smoothly at the waist with linen bar towel.
 */
function drawApron(buf: PixelBuffer, pose: CatPose, pal: CatPalette, showProps = true): void {
  if (pose.showApron === false) return;
  const layer = new PixelBuffer(buf.width, buf.height);
  const cx = pose.torsoBot.x * S;
  const topY = (pose.torsoBot.y - 2.2) * S;
  const len = (pose.apronLength ?? 9) * S;
  const sway = (pose.apronSway ?? 0) * S;
  const wTop = (pose.torsoMode === 'side' ? 2.9 : Math.max(3.8, pose.torsoWidthBot * 0.94)) * S;
  const wBot = wTop + (pose.torsoMode === 'side' ? 2.8 : 4.2);

  if (pose.torsoMode === 'back') {
    const pts: Point[] = [
      { x: cx - wTop, y: topY },
      { x: cx + wTop, y: topY },
      { x: cx + wBot + sway, y: topY + len },
      { x: cx - wBot + sway, y: topY + len },
    ];
    layer.polygon(pts, pal.apronBase);
    // Waist sash band wrapped across back
    layer.rect(cx - wTop, topY, wTop * 2 + 1, 3, pal.apronLight);
    layer.line(cx - wTop, topY + 3, cx + wTop, topY + 3, pal.apronShade);
    // Cute apron tie bow knot & hanging ribbons at the small of the back!
    layer.polygon(
      [
        { x: cx - 5.5, y: topY - 0.5 },
        { x: cx, y: topY + 1.5 },
        { x: cx - 5.5, y: topY + 3.5 },
      ],
      pal.apronLight,
    );
    layer.polygon(
      [
        { x: cx + 5.5, y: topY - 0.5 },
        { x: cx, y: topY + 1.5 },
        { x: cx + 5.5, y: topY + 3.5 },
      ],
      pal.apronLight,
    );
    layer.rect(cx - 1.5, topY + 0.5, 3, 2.5, pal.apronShade);
    layer.line(cx - 1.5, topY + 3, cx - 3.5 + sway * 0.4, topY + 10, pal.apronLight);
    layer.line(cx + 1.5, topY + 3, cx + 3.5 + sway * 0.4, topY + 10, pal.apronLight);
    // Pleat shadow lines
    layer.line(cx + sway * 0.4, topY + 5, cx + sway * 0.9, topY + len - 1, pal.apronShade);
  } else if (pose.torsoMode === 'side') {
    const pts: Point[] = [
      { x: cx - 2, y: topY },
      { x: cx + wTop + 2, y: topY },
      { x: cx + wBot + 2.5 + sway, y: topY + len },
      { x: cx - 2 + sway * 0.55, y: topY + len - 1 },
    ];
    layer.polygon(pts, pal.apronBase);
    // Waistband tie + ribbon
    layer.rect(cx - 2.5, topY, wTop + 5, 3, pal.apronLight);
    layer.rect(cx - 5.5, topY - 1, 4, 3.5, pal.apronShade);
    layer.line(cx - 4.5, topY + 2, cx - 6.5, topY + 6, pal.apronShade);
    // Crisp fold shade
    layer.line(cx + 2, topY + 4, cx + 2 + sway * 0.65, topY + len - 2, pal.apronShade);
    layer.line(cx + wTop, topY + 3, cx + wBot + 0.5 + sway, topY + len - 1, pal.apronLight);
  } else {
    const pts: Point[] = [
      { x: cx - wTop, y: topY },
      { x: cx + wTop, y: topY },
      { x: cx + wBot + sway, y: topY + len },
      { x: cx - wBot + sway, y: topY + len },
    ];
    layer.polygon(pts, pal.apronBase);
    // Crisp sash waistband
    layer.rect(cx - wTop, topY, wTop * 2 + 1, 3, pal.apronLight);
    layer.line(cx - wTop, topY + 3, cx + wTop, topY + 3, pal.apronShade);
    // Tailored vertical pleat shadows
    layer.line(cx + sway * 0.3, topY + 4, cx + sway * 0.9, topY + len - 1, pal.apronShade);
    layer.line(cx - wTop + 2.5, topY + 4, cx - wBot + 3 + sway, topY + len - 1, pal.apronShade);
    layer.line(cx + wTop - 2.5, topY + 4, cx + wBot - 3 + sway, topY + len - 1, pal.apronLight);

    // Outline apron first so the tucked linen towel separates cleanly on top
    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);

    // Tucked soft cotton bar towel hanging from right hip sash (skip when Kuro already holds or drapes a towel)
    const holdingTowel =
      Boolean(pose.leftArm.towelOver) ||
      Boolean(pose.rightArm.towelOver) ||
      (showProps &&
        (pose.prop?.type === 'wipe' ||
          pose.prop?.type === 'holdGlassNapkin' ||
          pose.prop?.type === 'towelHold'));

    if (pose.torsoMode !== 'crouch' && !holdingTowel) {
      drawFoldedTowel(buf, {
        mode: 'tucked',
        x: cx + wTop - 2.8,
        y: topY + 2.8,
        width: 6.8,
        length: 10.2,
        sway: sway * 0.65,
        pal,
      });
    }
    return;
  }

  layer.outline(pal.outline);
  buf.blit(layer, 0, 0);
}

/**
 * Draws the torso: crisp white shirt V-neck, tailored bartender waistcoat with
 * brass buttons, refined bow tie, and subtle directional cel shading.
 */
function drawTorso(buf: PixelBuffer, pose: CatPose, pal: CatPalette): void {
  const layer = new PixelBuffer(buf.width, buf.height);
  const { x: tx, y: ty } = pt(pose.torsoTop);
  const { x: bx, y: by } = pt(pose.torsoBot);
  const wt = pose.torsoWidthTop * S;
  const wb = pose.torsoWidthBot * S;
  const mode = pose.torsoMode ?? 'front';

  if (mode === 'back') {
    // Tailored back view of bartender waistcoat with center seam & brass cinch buckle
    const pts: Point[] = [
      { x: tx - wt, y: ty },
      { x: tx + wt, y: ty },
      { x: bx + wb, y: by },
      { x: bx - wb, y: by },
    ];
    layer.polygon(pts, pal.vestBase);
    // Side shoulder/waist shading
    layer.line(tx - wt + 1.5, ty + 2, bx - wb + 1.5, by - 1, pal.vestDark);
    layer.line(tx + wt - 1.5, ty + 2, bx + wb - 1.5, by - 1, pal.vestLight);
    // Clean center back seam
    layer.line(tx, ty + 1, bx, by - 1, pal.vestDark);
    // Crisp white shirt collar wrapped cleanly across back of neck
    layer.rect(tx - 4.2, ty - 2.4, 8.4, 2.8, pal.shirtLight);
    layer.line(tx - 4.2, ty + 0.3, tx + 4.2, ty + 0.3, pal.shirtShade);
    // Classic adjustable waistcoat back cinch strap & tiny brass buckle!
    const strapY = Math.round(ty + (by - ty) * 0.68);
    layer.rect(bx - wb + 1.5, strapY, wb * 2 - 3, 2.2, pal.vestDark);
    layer.rect(bx - 1.8, strapY - 0.3, 3.6, 2.8, pal.brass);
    layer.set(bx, strapY + 0.8, pal.vestDark);
    layer.set(bx - 1, strapY, pal.brassLight);
  } else if (mode === 'side' && pose.outfit === 'casual') {
    // Casual after-work outfit facing RIGHT: unbuttoned slate-navy jacket over crisp open-collar white shirt + loosened tie
    const jBase = '#3c4861';
    const jDark = '#293245';
    const jLight = '#586787';
    const jRim = '#6f80a3';
    const tieBase = '#8f3046';
    const tieHi = '#b84962';
    const tieShade = '#5d1b2c';

    // Crisp white dress shirt core visible at open front chest
    layer.polygon(
      [
        { x: tx + 1.0, y: ty - 0.6 },
        { x: tx + 6.2, y: ty + 0.8 },
        { x: tx + 7.5, y: ty + (by - ty) * 0.34 },
        { x: bx + 6.4, y: by + 1.8 },
        { x: bx + 1.4, y: by + 1.8 },
      ],
      pal.shirtBase,
    );
    layer.line(tx + 5.6, ty + 2.2, bx + 5.6, by + 1.2, pal.shirtLight);
    layer.line(tx + 2.2, ty + 2.6, bx + 2.4, by + 1.4, pal.shirtShade);

    // Subtle tiny V-peek of black fur at unbuttoned top shirt collar
    layer.polygon(
      [
        { x: tx + 2.2, y: ty - 1.2 },
        { x: tx + 5.8, y: ty - 0.2 },
        { x: tx + 5.0, y: ty + 3.2 },
      ],
      pal.furBase,
    );

    // Loosened burgundy necktie hanging slightly forward down the chest
    layer.rect(tx + 4.4, ty + 1.8, 2.2, 2.1, tieShade);
    layer.set(tx + 4.8, ty + 2.0, tieHi);
    layer.polygon(
      [
        { x: tx + 4.9, y: ty + 3.6 },
        { x: tx + 6.8, y: ty + 3.6 },
        { x: tx + 7.4, y: ty + 13.6 },
        { x: tx + 6.4, y: ty + 16.0 },
        { x: tx + 5.2, y: ty + 13.6 },
      ],
      tieBase,
    );
    layer.line(tx + 5.4, ty + 4.2, tx + 6.4, ty + 14.0, tieHi);
    layer.set(tx + 6.8, ty + 13.0, tieShade);

    // Open-collar white dress shirt slightly relaxed around neck
    layer.polygon(
      [
        { x: tx - 4.2, y: ty - 2.6 },
        { x: tx + 3.4, y: ty - 2.2 },
        { x: tx + 5.2, y: ty + 1.2 },
        { x: tx + 2.0, y: ty + 1.8 },
        { x: tx - 3.6, y: ty + 0.8 },
      ],
      pal.shirtLight,
    );
    layer.line(tx - 3.2, ty + 0.9, tx + 1.9, ty + 1.7, pal.shirtShade);

    // Tailored unbuttoned dark slate-navy casual blazer/jacket panel (sweeps open behind front shirt!)
    const jPts: Point[] = [
      { x: tx - 8.4, y: ty + 0.5 },  // upper back shoulder
      { x: tx + 2.4, y: ty + 0.6 },  // collar/lapel shoulder edge
      { x: tx + 3.6, y: ty + (by - ty) * 0.42 }, // open front lapel edge
      { x: bx + 3.0, y: by + 2.6 },  // unbuttoned lower front hem
      { x: bx - 7.4, y: by + 2.2 },  // relaxed blazer back hem
      { x: bx - 8.6, y: by - 0.8 },  // lower back curve
    ];
    layer.polygon(jPts, jBase);

    // Back shadow panel for crisp depth
    layer.polygon(
      [
        { x: tx - 8.2, y: ty + 1.2 },
        { x: tx - 3.2, y: ty + 1.6 },
        { x: bx - 3.6, y: by + 2.0 },
        { x: bx - 7.4, y: by + 2.0 },
      ],
      jDark,
    );

    // Crisp notched jacket lapel along the open front edge
    layer.polygon(
      [
        { x: tx + 1.6, y: ty + 0.6 },
        { x: tx + 4.4, y: ty + 1.6 },
        { x: tx + 3.0, y: ty + 8.6 },
        { x: tx + 0.8, y: ty + 6.6 },
      ],
      jLight,
    );
    layer.line(tx + 3.0, ty + 8.6, bx + 2.6, by + 2.4, jLight);
    layer.line(tx - 7.6, ty + 0.8, tx + 1.4, ty + 0.8, jRim);
    // Subtle blazer hip pocket flap
    layer.line(bx - 3.2, by - 4.0, bx + 1.4, by - 3.6, jDark);
    layer.line(bx - 3.2, by - 3.0, bx + 1.4, by - 2.6, jLight);
  } else if (mode === 'side') {
    // Sleek tailored side-profile waistcoat facing RIGHT (no giant white stripe splitting vest!)
    const pts: Point[] = [
      { x: tx - 8.2, y: ty + 0.5 },  // upper back shoulder
      { x: tx + 5.8, y: ty + 0.8 },  // front upper chest edge
      { x: tx + 7.2, y: ty + (by - ty) * 0.34 }, // subtle chest curve
      { x: bx + 6.0, y: by - 0.5 },  // trim waist front
      { x: bx + 4.0, y: by + 2.4 },  // sharp waistcoat bottom tip
      { x: bx - 7.6, y: by - 0.6 },  // lower back hem
    ];
    layer.polygon(pts, pal.vestBase);

    // Subtle back/shadow tailoring panel so silhouette reads with rich depth
    layer.polygon(
      [
        { x: tx - 8.0, y: ty + 1.0 },
        { x: tx - 3.0, y: ty + 1.5 },
        { x: bx - 3.4, y: by - 0.6 },
        { x: bx - 7.4, y: by - 0.8 },
      ],
      pal.vestDark,
    );

    // Clean small white shirt triangle V-peek ONLY at the upper front chest corner
    layer.polygon(
      [
        { x: tx + 1.8, y: ty - 0.5 },
        { x: tx + 5.8, y: ty + 0.8 },
        { x: tx + 6.8, y: ty + 5.4 },
        { x: tx + 3.2, y: ty + 3.2 },
      ],
      pal.shirtBase,
    );
    layer.line(tx + 2.4, ty, tx + 6.0, ty + 3.6, pal.shirtLight);

    // Crisp folded white dress collar hugging the neck smoothly
    layer.polygon(
      [
        { x: tx - 4.0, y: ty - 2.4 },
        { x: tx + 3.4, y: ty - 2.2 },
        { x: tx + 4.4, y: ty + 0.6 },
        { x: tx - 3.4, y: ty + 0.8 },
      ],
      pal.shirtLight,
    );
    layer.line(tx - 3.2, ty + 0.9, tx + 4.2, ty + 0.7, pal.shirtShade);

    // Compact tailored side-profile bow tie seated flush under front collar tip
    layer.rect(tx + 3.6, ty - 0.6, 1.8, 2.2, pal.bowTieShade);
    layer.polygon(
      [
        { x: tx + 4.8, y: ty - 0.4 },
        { x: tx + 7.2, y: ty - 1.3 },
        { x: tx + 7.3, y: ty + 1.8 },
        { x: tx + 4.8, y: ty + 1.1 },
      ],
      pal.bowTie,
    );
    layer.line(tx + 5.2, ty + 0.4, tx + 6.8, ty + 0.4, pal.bowTieShade);

    // Gleaming brass waistcoat buttons down the front chest line
    const midY = (ty + by) * 0.5;
    layer.disc(bx + 4.2, midY + 1.0, 1.0, pal.brassLight);
    layer.disc(bx + 3.8, midY + 6.0, 1.0, pal.brass);
    layer.disc(bx + 3.4, by - 2.0, 0.95, pal.brass);
    layer.rimShade(pal.vestBase, pal.vestLight, 1, -1);
  } else {
    // Classic tailored bartender waistcoat
    const pts: Point[] = [
      { x: tx - wt, y: ty },
      { x: tx + wt, y: ty },
      { x: bx + wb, y: by },
      { x: bx, y: by + 3.6 },
      { x: bx - wb, y: by },
    ];
    layer.polygon(pts, pal.vestBase);

    // Side lapel shading
    layer.line(tx - wt + 1.5, ty + 2, bx - wb + 1.5, by - 1, pal.vestDark);
    layer.line(tx + wt - 1.5, ty + 2, bx + wb - 1.5, by - 1, pal.vestLight);

    // Crisp white dress shirt V-opening at chest
    const shift = mode === 'threeQuarter' ? 2.4 : 0;
    const vPts: Point[] = [
      { x: tx - 5.2 + shift, y: ty - 1 },
      { x: tx + 5.2 + shift, y: ty - 1 },
      { x: tx + shift * 0.7, y: ty + 13.5 },
    ];
    layer.polygon(vPts, pal.shirtBase);
    // Subtle dark waistcoat lapel edges framing the shirt
    layer.line(tx - 5.5 + shift, ty, tx + shift * 0.7, ty + 13.8, pal.vestDark);
    layer.line(tx + 5.5 + shift, ty, tx + shift * 0.7, ty + 13.8, pal.vestLight);
    // Center shirt placket
    layer.line(tx + shift * 0.7, ty + 1.5, tx + shift * 0.7, ty + 11.5, pal.shirtShade);

    // Crisp folded collar
    layer.polygon(
      [
        { x: tx - 4.8 + shift * 0.8, y: ty - 2.6 },
        { x: tx + shift * 0.8, y: ty + 0.8 },
        { x: tx - 1.5 + shift * 0.8, y: ty - 2.8 },
      ],
      pal.shirtLight,
    );
    layer.polygon(
      [
        { x: tx + 4.8 + shift * 0.8, y: ty - 2.6 },
        { x: tx + shift * 0.8, y: ty + 0.8 },
        { x: tx + 1.5 + shift * 0.8, y: ty - 2.8 },
      ],
      pal.shirtLight,
    );

    // Classic crisp tailored butterfly bow tie nestled neatly under collar
    const bowX = Math.round(tx + shift * 0.8);
    const bowY = Math.round(ty - 0.1);
    layer.polygon(
      [
        { x: bowX - 4.4, y: bowY - 1.5 },
        { x: bowX - 0.8, y: bowY - 0.3 },
        { x: bowX - 0.8, y: bowY + 0.9 },
        { x: bowX - 4.4, y: bowY + 2.1 },
      ],
      pal.bowTie,
    );
    layer.polygon(
      [
        { x: bowX + 4.4, y: bowY - 1.5 },
        { x: bowX + 0.8, y: bowY - 0.3 },
        { x: bowX + 0.8, y: bowY + 0.9 },
        { x: bowX + 4.4, y: bowY + 2.1 },
      ],
      pal.bowTie,
    );
    // Soft rounded outer edges on loops
    layer.line(bowX - 4.6, bowY - 0.8, bowX - 4.6, bowY + 1.4, pal.bowTie);
    layer.line(bowX + 4.6, bowY - 0.8, bowX + 4.6, bowY + 1.4, pal.bowTie);
    // Subtle center crease shadow & highlight on each wing
    layer.line(bowX - 3.6, bowY + 0.3, bowX - 1.4, bowY + 0.3, pal.bowTieShade);
    layer.line(bowX + 1.4, bowY + 0.3, bowX + 3.6, bowY + 0.3, pal.bowTieShade);
    // Crisp central silk knot
    layer.rect(bowX - 1.0, bowY - 0.9, 2.2, 2.4, pal.bowTieShade);
    layer.set(bowX, bowY - 0.3, pal.bowTie);

    // Gleaming brass waistcoat buttons + subtle pocket chain
    const midY = (ty + by) * 0.5;
    layer.disc(bx + shift * 0.45, midY + 2.2, 1.05, pal.brassLight);
    layer.disc(bx + shift * 0.35, midY + 7.2, 1.05, pal.brass);
    if (by - ty >= 22) {
      layer.disc(bx + shift * 0.25, by - 1.5, 1.05, pal.brass);
    }
    // Pocket watch chain glint across left waistcoat side
    layer.line(bx - wb + 3, by - 4.5, bx - wb + 7, by - 3.5, pal.brass);
    layer.set(bx - wb + 5, by - 3.2, pal.brassLight);
  }

  layer.outline(pal.outline);
  buf.blit(layer, 0, 0);
}

/**
 * Draws a bartender arm: crisp rolled-up white dress shirt sleeve + slim black
 * cat forearm & dainty paw!
 */
function drawArm(
  buf: PixelBuffer,
  shoulderLogical: Point,
  arm: LimbSpec,
  pal: CatPalette,
  isBack: boolean,
  isSide = false,
  isCasual = false,
): void {
  const layer = new PixelBuffer(buf.width, buf.height);
  const start = pt(arm.start ?? shoulderLogical);
  const mid = pt(arm.mid);
  const end = pt(arm.end);
  const shirtCol = isBack ? pal.shirtShade : pal.shirtBase;
  const shirtHi = isBack ? pal.shirtBase : pal.shirtLight;
  const sleeveCol = isCasual ? (isBack ? '#293245' : '#3c4861') : shirtCol;
  const sleeveHi = isCasual ? (isBack ? '#3c4861' : '#586787') : shirtHi;

  // Slimmer sleeves in side view so the tailored waistcoat / casual jacket & tie stay crisp
  const rUpper = isSide ? (isCasual ? 2.4 : 1.9) : 3.5;
  const rElbow = isSide ? (isCasual ? 2.0 : 1.7) : 3.0;
  const rCuff = isSide ? (isCasual ? 1.65 : 1.85) : 3.2;

  // Upper arm sleeve (jacket sleeve in casual mode, rolled dress shirt in bartender mode)
  layer.capsule(start.x, start.y, mid.x, mid.y, rUpper, rElbow, sleeveCol);
  if (!isBack) {
    layer.rimShade(sleeveCol, sleeveHi, -1, -1);
  }

  // Crisp pushed-up jacket edge + peeking white dress shirt cuff at elbow
  if (isCasual && !isBack) {
    layer.line(mid.x - rElbow + 0.2, mid.y - 1.4, mid.x + rElbow - 0.2, mid.y - 1.4, sleeveHi);
  }
  layer.disc(mid.x, mid.y, rCuff, shirtHi);
  layer.line(mid.x - rCuff + 0.5, mid.y + 1.0, mid.x + rCuff - 0.5, mid.y + 1.0, pal.shirtShade);

  if (arm.inPocket) {
    layer.capsule(mid.x, mid.y, end.x, end.y, rElbow - 0.2, rElbow - 0.6, shirtCol);
  } else {
    const cuffX = mid.x + (end.x - mid.x) * 0.24;
    const cuffY = mid.y + (end.y - mid.y) * 0.24;
    layer.capsule(mid.x, mid.y, cuffX, cuffY, rElbow - 0.1, rElbow - 0.3, shirtCol);
    layer.capsule(cuffX, cuffY, end.x, end.y, isSide ? 1.85 : 2.3, isSide ? 1.65 : 2.0, isBack ? pal.furDark : pal.furBase);
    layer.disc(end.x, end.y, isSide ? 2.0 : 2.45, isBack ? pal.furDark : pal.furBase);
    if (!isBack) {
      layer.set(end.x - 1, end.y - 1, pal.furMid);
      layer.set(end.x, end.y - 1.5, pal.furRim);
    }
  }

  layer.outline(pal.outline);
  buf.blit(layer, 0, 0);

  // Folded cotton bartender towel draped over forearm on its own outlined layer
  if (arm.towelOver) {
    const anchorX = mid.x + (end.x - mid.x) * 0.16;
    const anchorY = mid.y + (end.y - mid.y) * 0.10 - 1.0;
    const sway = (end.x - mid.x) * 0.10;
    drawFoldedTowel(buf, {
      mode: 'drapedOverArm',
      x: anchorX,
      y: anchorY,
      width: isSide ? 7.4 : 8.6,
      length: isSide ? 12.8 : 13.8,
      sway,
      isBack,
      pal,
    });
  }
}

// Expressive contrast tones tuned so facial lines stay readable on black fur
const EXPR_LID_HI = '#7e88a8';
const EXPR_BROW = '#6d7798';
const EXPR_MOUTH_HI = '#9aa4c2';
const EXPR_BLUSH = '#9e5062';
const EXPR_TONGUE = '#de7b8d';
const EXPR_MOUTH_DARK = '#591e2f';
const EXPR_SWEAT = '#8ed2ff';
const EXPR_SWEAT_HI = '#f0faff';
const EXPR_SPARK = '#fff4bd';

/**
 * Draws a sleek, expressive cat eye with readable lashes, iris, slit pupil,
 * and catchlights tuned for contrast against obsidian-black fur.
 */
function drawAlmondEye(
  layer: PixelBuffer,
  cx: number,
  cy: number,
  w: number,
  eye: EyeState,
  pal: CatPalette,
  lookDir: -1 | 0 | 1 = 0,
  variant: 'normal' | 'happy' | 'wide' | 'narrow' | 'sleepy' = 'normal',
  lookDown = false,
): void {
  const x = Math.round(cx);
  const y = Math.round(cy);

  if (eye === 'blink') {
    if (variant === 'happy') {
      // Joyful upturned ^ crescent eye (readable bright rim on dark fur!)
      layer.line(x - w, y + 1, x, y - 1, pal.outline);
      layer.line(x, y - 1, x + w, y + 1, pal.outline);
      layer.line(x - w, y + 2, x, y, EXPR_LID_HI);
      layer.line(x, y, x + w, y + 2, EXPR_LID_HI);
    } else {
      // Sleek relaxed closed lash curve with soft slate highlight
      layer.line(x - w, y + 0.5, x + w, y + 0.8, pal.outline);
      layer.line(x - w + 1, y + 1.5, x + w - 1, y + 1.6, EXPR_LID_HI);
    }
    return;
  }

  if (variant === 'sleepy') {
    // Relaxed heavy droopy lid with subtle bottom amber peek
    layer.rect(x - 2, y + 1, 5, 2, pal.eyeIris);
    layer.line(x - 1, y + 2, x + 1, y + 2, pal.eyeBright);
    layer.set(x + lookDir, y + 1, pal.eyePupil);
    layer.set(x + lookDir, y + 2, pal.eyePupil);
    layer.line(x - 2, y, x + 2, y, pal.outline);
    layer.line(x - 2, y - 1, x + 2, y - 1, EXPR_LID_HI);
    return;
  }

  // Exact integer pupil column so direct forward gaze is dead-center between both eyes
  const px = x + lookDir;

  if (variant === 'wide') {
    // Alert wide-eyed sparkle stare looking straight at the player
    layer.line(x - 1, y - 3, x + 1, y - 3, pal.outline);
    layer.set(x - 2, y - 2, pal.outline);
    layer.set(x + 2, y - 2, pal.outline);
    layer.rect(x - 2, y - 1, 5, 3, pal.eyeIris);
    layer.line(x - 1, y - 2, x + 1, y - 2, pal.eyeIris);
    layer.line(x - 1, y + 2, x + 1, y + 2, pal.eyeBright);
    // Dead-center vertical cat slit pupil (never overwritten by catchlights)
    layer.line(px, y - 2, px, y + 1, pal.eyePupil);
    // Crisp dual catchlights on outer iris edges
    layer.set(x - 1, y - 2, '#ffffff');
    layer.set(x - 2, y - 1, '#fff9e6');
    layer.set(x + 2, y + 1, '#fff9e6');
    return;
  }

  if (variant === 'narrow' || eye === 'half') {
    // Sharp level gaze locked forward (or tracking story direction when pupilDir is set)
    layer.line(x - 2, y - 2, x + 2, y - 2, pal.outline);
    layer.rect(x - 2, y - 1, 5, 2, pal.eyeIris);
    layer.line(x - 1, y + 1, x + 1, y + 1, pal.eyeBright);
    const pyOff = lookDown ? 1 : 0;
    layer.set(px, y - 1 + pyOff, pal.eyePupil);
    layer.set(px, y + pyOff, pal.eyePupil);
    // Catchlight sits cleanly on outer corner away from pupil
    if (px !== x - 2) {
      layer.set(x - 2, y - 1, '#fff9e6');
    } else {
      layer.set(x + 2, y - 1, '#fff9e6');
    }
    return;
  }

  // Default open cat eye (idle / calm / determined / wink): direct eye contact straight at the player!
  layer.line(x - 2, y - 2, x + 2, y - 2, pal.outline);
  layer.rect(x - 2, y - 1, 5, 3, pal.eyeIris);
  layer.line(x - 1, y + 2, x + 1, y + 2, pal.eyeBright);
  // Crisp symmetric vertical slit pupil (or shifted slightly down when watching tiny mouse)
  if (lookDown) {
    layer.line(px, y, px, y + 2, pal.eyePupil);
  } else {
    layer.line(px, y - 1, px, y + 1, pal.eyePupil);
  }
  // Upper specular catchlight clearly separated from the pupil
  layer.set(px === x - 2 ? x + 2 : x - 2, y - 1, '#fff9e6');
}

function drawSweatDrop(layer: PixelBuffer, x: number, y: number): void {
  const cx = Math.round(x);
  const cy = Math.round(y);
  layer.set(cx, cy - 2, EXPR_SWEAT);
  layer.set(cx, cy - 1, EXPR_SWEAT);
  layer.rect(cx - 1, cy, 3, 2, EXPR_SWEAT);
  layer.set(cx, cy + 2, EXPR_SWEAT);
  layer.set(cx - 1, cy, EXPR_SWEAT_HI);
}

function drawTinySpark(layer: PixelBuffer, x: number, y: number): void {
  const cx = Math.round(x);
  const cy = Math.round(y);
  layer.set(cx, cy, '#ffffff');
  layer.set(cx - 1, cy, EXPR_SPARK);
  layer.set(cx + 1, cy, EXPR_SPARK);
  layer.set(cx, cy - 1, EXPR_SPARK);
  layer.set(cx, cy + 1, EXPR_SPARK);
}

function drawFrontMouth(
  layer: PixelBuffer,
  nx: number,
  my: number,
  expr: ExpressionId,
  pal: CatPalette,
  mouthOpen = false,
): void {
  const mx = Math.round(nx);
  const y = Math.round(my);
  if (expr === 'happy') {
    // Warm cute :3 cat smile sitting cleanly on lower muzzle
    layer.line(mx - 3, y, mx - 1, y + 1, EXPR_MOUTH_HI);
    layer.line(mx - 1, y + 1, mx, y, EXPR_MOUTH_HI);
    layer.line(mx, y, mx + 1, y + 1, EXPR_MOUTH_HI);
    layer.line(mx + 1, y + 1, mx + 3, y, EXPR_MOUTH_HI);
  } else if (expr === 'laugh') {
    if (mouthOpen) {
      // Slight parted chuckle breath ("heh") — subtle dark opening beneath raised smile
      layer.line(mx - 2, y, mx + 2, y, EXPR_MOUTH_HI);
      layer.set(mx + 3, y - 1, EXPR_MOUTH_HI);
      layer.line(mx - 1, y + 1, mx + 1, y + 1, EXPR_MOUTH_DARK);
    } else {
      // Resting closed lopsided amused smirk between chuckle breaths
      layer.line(mx - 2, y + 1, mx, y, EXPR_MOUTH_HI);
      layer.line(mx, y, mx + 2, y + 1, EXPR_MOUTH_HI);
      layer.set(mx + 3, y, EXPR_MOUTH_HI);
    }
  } else if (expr === 'excited') {
    // Open joyful :D grin with pink tongue peek tucked cleanly inside chin
    layer.rect(mx - 2, y - 1, 5, 3, EXPR_MOUTH_DARK);
    layer.line(mx - 2, y - 1, mx + 2, y - 1, '#eef2fa');
    layer.rect(mx - 1, y + 1, 3, 1, EXPR_TONGUE);
    layer.set(mx - 2, y + 1, pal.furBase);
    layer.set(mx + 2, y + 1, pal.furBase);
  } else if (expr === 'wink' || expr === 'smug') {
    // Cheeky asymmetric lop-sided cat smirk
    layer.line(mx - 2, y, mx + 1, y, EXPR_MOUTH_HI);
    layer.line(mx + 1, y, mx + 3, y - 1, EXPR_MOUTH_HI);
    if (expr === 'wink') {
      // Cute tiny peeking fang dot
      layer.set(mx + 1, y + 1, '#eef2fa');
    }
  } else if (expr === 'determined') {
    // Taut focused mouth
    layer.line(mx - 2, y, mx + 2, y, EXPR_MOUTH_HI);
    layer.set(mx - 2, y + 1, pal.furDark);
    layer.set(mx + 2, y + 1, pal.furDark);
  } else if (expr === 'focused') {
    // Quiet straight composed line
    layer.line(mx - 2, y, mx + 2, y, EXPR_MOUTH_HI);
  } else if (expr === 'annoyed') {
    // Mildly mad pout frown
    layer.line(mx - 2, y + 1, mx, y, EXPR_MOUTH_HI);
    layer.line(mx, y, mx + 2, y + 1, EXPR_MOUTH_HI);
    layer.set(mx - 3, y + 2, pal.furDark);
  } else if (expr === 'angry') {
    // Open shouting mouth with crisp tiny fang
    layer.rect(mx - 2, y - 1, 5, 3, '#691f32');
    layer.line(mx - 2, y - 1, mx + 2, y - 1, '#eef2fa');
    layer.set(mx - 1, y, '#eef2fa');
    layer.set(mx + 1, y, '#eef2fa');
    layer.set(mx, y + 1, EXPR_TONGUE);
  } else if (expr === 'sigh') {
    // Small parted exhale breath 'o'
    layer.rect(mx - 1, y, 2, 2, EXPR_MOUTH_DARK);
    layer.set(mx - 1, y, EXPR_MOUTH_HI);
  } else if (expr === 'sleepy') {
    // Soft tiny relaxed mouth
    layer.line(mx - 1, y + 1, mx + 1, y + 1, EXPR_MOUTH_HI);
    layer.set(mx, y, EXPR_MOUTH_DARK);
  } else {
    // Calm / blink: subtle composed feline mouth
    layer.line(mx - 2, y + 1, mx, y, EXPR_MOUTH_HI);
    layer.line(mx, y, mx + 2, y + 1, EXPR_MOUTH_HI);
  }
}

/**
 * Hand-sculpted 128×128 black cat head renderer.
 * Draws the ears, cranium, cheeks, and chin as ONE seamless silhouette before
 * outlining once, with low-placed wide-set almond eyes matching the reference!
 */
function drawHead(
  buf: PixelBuffer,
  pose: CatPose,
  pal: CatPalette,
  expressionOverride?: ExpressionId | 'auto',
): void {
  const layer = new PixelBuffer(buf.width, buf.height);
  const hx = Math.round(pose.headX * S);
  const hy = Math.round(pose.headY * S);
  const expr = getResolvedExpression(pose, expressionOverride);
  const eye: EyeState =
    expr === 'blink'
      ? 'blink'
      : expr === 'wink'
        ? 'wink'
        : expr === 'sleepy'
          ? 'half'
          : expr === 'focused'
            ? 'focus'
            : 'open';
  const twL = (pose.earTwitchL ?? 0) * S;
  const twR = (pose.earTwitchR ?? 0) * S;

  // Helper: smoothly attached triangular cat ear integrated seamlessly into skull
  const drawCatEar = (
    baseLeft: Point,
    baseRight: Point,
    tip: Point,
    isFar: boolean,
    innerOffset: number,
  ) => {
    const outerCol = isFar ? pal.furDark : pal.furBase;
    layer.polygon([baseLeft, baseRight, tip], outerCol);
    // Soft rounded ear tip so it never looks needle-harsh
    layer.disc(tip.x, tip.y + 0.8, 0.9, outerCol);

    if (!isFar) {
      // Soft plum-rose inner ear triangle nested cleanly inside outer ear
      const innerLeft = {
        x: baseLeft.x + (baseRight.x - baseLeft.x) * 0.24 + innerOffset,
        y: baseLeft.y - 0.2,
      };
      const innerRight = {
        x: baseRight.x - (baseRight.x - baseLeft.x) * 0.22 + innerOffset * 0.4,
        y: baseRight.y - 0.2,
      };
      const innerTip = {
        x: (innerLeft.x + innerRight.x) * 0.5 + (tip.x - (baseLeft.x + baseRight.x) * 0.5) * 0.72,
        y: tip.y + 3.6,
      };
      layer.polygon([innerLeft, innerRight, innerTip], pal.earInner);
      // Tiny dark fur tuft at bottom of inner ear
      layer.set((innerLeft.x + innerRight.x) * 0.5, innerLeft.y - 0.5, pal.furBase);
      // Cool satin rim on outer ear slope
      layer.line(baseLeft.x, baseLeft.y - 1, tip.x - 0.5, tip.y + 1, pal.furMid);
    }
  };

  if (pose.headView === 'back') {
    // Sleek back-of-head view for full 360° idle turnaround
    drawCatEar(
      { x: hx - 10.8, y: hy - 2.8 },
      { x: hx - 3.2, y: hy - 7.6 },
      { x: hx - 11.2 - twL * 0.4, y: hy - 16.0 },
      true,
      0,
    );
    drawCatEar(
      { x: hx + 3.2, y: hy - 7.6 },
      { x: hx + 10.8, y: hy - 2.8 },
      { x: hx + 11.2 + twR * 0.4, y: hy - 16.0 },
      true,
      0,
    );
    // Slight rim sheen along outer edges of ear backs
    layer.line(hx - 10.2, hy - 3.5, hx - 10.8, hy - 14.8, pal.furMid);
    layer.line(hx + 10.2, hy - 3.5, hx + 10.8, hy - 14.8, pal.furMid);

    // Smooth rounded back of cranium & cheek contour
    layer.ellipse(hx, hy - 0.5, 10.8, 8.4, pal.furBase);
    layer.ellipse(hx, hy + 2.6, 9.2, 6.0, pal.furBase);
    // Cool satin crown sheen
    layer.ellipse(hx - 1.5, hy - 5.6, 5.6, 1.9, pal.furMid);
    layer.line(hx - 4.8, hy - 6.8, hx + 2.2, hy - 6.8, pal.furRim);
    // Subtle dark nape shade
    layer.capsule(hx, hy + 6.8, pose.torsoTop.x * S, pose.torsoTop.y * S - 1.5, 3.0, 2.8, pal.furDark);
  } else if (pose.headView === 'side' || pose.headView === 'lookUp' || pose.headView === 'lookDown') {
    // Hand-crafted pixel-art side profile cat head (facing RIGHT, mirrored automatically for LEFT!)
    const key: Record<string, string> = {
      b: pal.furBase,
      d: pal.furDark,
      m: pal.furMid,
      r: pal.furRim,
      e: pal.earInner,
      E: '#5a3340',
      n: pal.nose,
    };

    // Fuller feline side profile matching front-view head scale (~23×25px): alert ears, rounded crown, dainty muzzle, cheek tuft & sleek neck
    const sideStamp = [
      '.....bb.......b...........',
      '....bmbd.....dbd..........',
      '....bembd...dbbbd.........',
      '...bbEemmb..dbbbbd........',
      '...bbEEemmb.dbbbbd........',
      '...bbEEeembdbbbbbd........',
      '...bbbEeemmbbbbbbd........',
      '...bbbbmmmmrrrmmbbb.......',
      '..bbbbbmmmrrrrrmmmbb......',
      '..bbbbbbmmmmmmmmmmbbb.....',
      '.bbbbbbbbbbbbbbbbbbbbb....',
      '.bbbbbbbbbbbbbbbbbbbbbb...',
      '.bbbbbbbbbbbbbbbbbbbbbb...',
      '.bbbbbbbbbbbbbbbbbbbbbb...',
      '.bbbbbbbbbbbbbbbbbbbbbb...',
      '.bbbbbbbbbbbbbbbbbbbbbbn..',
      'mbbbbbbbbbbbbbbbbbbbbbbn..',
      '.mmbbbbbbbbbbbbbbbbbbbbd..',
      '..bbbbbbbbbbbbbbbbbbbbd...',
      '...mbbbbbbbbbbbbbbbbbdd...',
      '.....mmbbbbbbbbbbbbdd.....',
      '.......bbbbbbbdddd........',
      '.........bbbdddd..........',
      '.........bbbdddd..........',
      '.........bbbdddd..........',
    ];

    const yTilt = pose.headView === 'lookUp' ? -2 : pose.headView === 'lookDown' ? 2 : 0;
    const ox = hx - 12;
    const oy = hy - 15 + Math.round(yTilt * 0.5);

    layer.stamp(ox, oy, sideStamp, key);

    // Subtle ear twitch flick on outer tip
    if (Math.abs(twR) > 0.5) {
      layer.set(ox + 5, oy - 1, pal.furMid);
    }

    // Mouth tucked cleanly near the snout edge (subtle slate highlight so it never looks like a mustache)
    const subtleMouth = '#7f89a8';
    if (pose.headView === 'lookUp') {
      layer.set(ox + 23, oy + 14, pal.nose);
      layer.set(ox + 21, oy + 18, pal.furDark);
    } else if (expr === 'happy') {
      layer.line(ox + 19, oy + 18, ox + 21, oy + 18, EXPR_MOUTH_HI);
      layer.set(ox + 22, oy + 17, EXPR_MOUTH_HI);
    } else if (expr === 'excited') {
      layer.rect(ox + 19, oy + 18, 3, 2, EXPR_MOUTH_DARK);
      layer.line(ox + 19, oy + 18, ox + 21, oy + 18, '#eef2fa');
      layer.set(ox + 20, oy + 19, EXPR_TONGUE);
    } else if (expr === 'smug' || expr === 'wink') {
      layer.line(ox + 18, oy + 18, ox + 20, oy + 18, subtleMouth);
      layer.set(ox + 21, oy + 17, subtleMouth);
      if (expr === 'wink') layer.set(ox + 20, oy + 19, '#eef2fa');
    } else if (expr === 'annoyed') {
      layer.line(ox + 19, oy + 18, ox + 21, oy + 18, subtleMouth);
      layer.set(ox + 18, oy + 19, subtleMouth);
    } else if (expr === 'angry') {
      // Shouting open side-profile mouth with tiny white fang
      layer.rect(ox + 18, oy + 17, 4, 2, '#691f32');
      layer.set(ox + 18, oy + 17, '#eef2fa');
      layer.set(ox + 20, oy + 17, '#eef2fa');
      layer.set(ox + 21, oy + 17, '#eef2fa');
      layer.line(ox + 19, oy + 18, ox + 21, oy + 18, EXPR_TONGUE);
    } else if (expr === 'sigh') {
      // Small parted exhale 'o' near snout tip
      layer.rect(ox + 20, oy + 17, 2, 2, EXPR_MOUTH_DARK);
      layer.set(ox + 20, oy + 17, subtleMouth);
    } else if (expr === 'determined') {
      layer.line(ox + 19, oy + 18, ox + 21, oy + 18, subtleMouth);
    } else if (expr === 'sleepy' || expr === 'tired') {
      layer.set(ox + 20, oy + 18, subtleMouth);
      layer.set(ox + 21, oy + 18, EXPR_MOUTH_DARK);
    } else if (expr === 'pleading') {
      // Cute tiny upturned begging pout
      layer.line(ox + 19, oy + 18, ox + 21, oy + 17, subtleMouth);
    } else {
      // Quiet subtle mouth crease resting naturally below the cat nose
      layer.line(ox + 19, oy + 18, ox + 21, oy + 18, subtleMouth);
    }

    // Expressive feline eye proportioned naturally for the fuller side-profile head
    const ex = ox + 17;
    const ey = oy + 12 + (pose.headView === 'lookUp' ? -1 : pose.headView === 'lookDown' ? 1 : 0);

    // Subtle cheek blush for warm/pleading expressions
    if (expr === 'happy' || expr === 'excited' || expr === 'wink' || expr === 'pleading') {
      layer.rect(ex - 2, ey + 5, 3, 1, EXPR_BLUSH);
    }

    if (expr === 'blink') {
      layer.line(ex - 2, ey + 2, ex + 2, ey + 2, pal.outline);
      layer.line(ex - 1, ey + 3, ex + 1, ey + 3, EXPR_LID_HI);
    } else if (expr === 'happy') {
      // Joyful ^ side-profile squint
      layer.line(ex - 2, ey + 2, ex, ey, pal.outline);
      layer.line(ex, ey, ex + 2, ey + 2, pal.outline);
      layer.line(ex - 2, ey + 3, ex, ey + 1, EXPR_LID_HI);
      layer.line(ex, ey + 1, ex + 2, ey + 3, EXPR_LID_HI);
    } else if (expr === 'wink') {
      // Cheeky closed wink arc + gold glint
      layer.line(ex - 2, ey + 1, ex + 1, ey, pal.outline);
      layer.line(ex + 1, ey, ex + 3, ey + 1, pal.outline);
      layer.line(ex - 1, ey + 2, ex + 2, ey + 2, EXPR_LID_HI);
      drawTinySpark(layer, ex + 4, ey - 2);
    } else if (expr === 'excited') {
      // Wide gleaming amber eye + raised brow + tiny sparkle
      layer.line(ex - 2, ey - 3, ex + 2, ey - 4, EXPR_BROW);
      layer.line(ex - 2, ey - 1, ex + 3, ey - 1, pal.outline);
      layer.rect(ex - 1, ey, 4, 4, pal.eyeIris);
      layer.set(ex + 2, ey, pal.eyePupil);
      layer.set(ex + 2, ey + 1, pal.eyePupil);
      layer.set(ex + 2, ey + 2, pal.eyePupil);
      layer.set(ex + 2, ey + 3, pal.eyePupil);
      layer.set(ex - 1, ey, '#fff9e6');
      layer.set(ex, ey, pal.eyeBright);
      layer.set(ex, ey + 3, '#fff9e6');
      drawTinySpark(layer, ex - 4, ey - 3);
    } else if (expr === 'determined') {
      // Angled furrowed brow + sharp focused eye + sweat drop
      layer.line(ex - 2, ey - 2, ex + 3, ey - 1, EXPR_BROW);
      layer.line(ex - 2, ey, ex + 3, ey, pal.outline);
      layer.rect(ex - 1, ey + 1, 4, 3, pal.eyeIris);
      layer.set(ex + 2, ey + 1, pal.eyePupil);
      layer.set(ex + 2, ey + 2, pal.eyePupil);
      layer.set(ex + 2, ey + 3, pal.eyePupil);
      layer.set(ex - 1, ey + 1, '#fff9e6');
      layer.line(ex - 1, ey + 3, ex + 2, ey + 3, pal.eyeBright);
      drawSweatDrop(layer, ox + 10, oy + 12);
    } else if (expr === 'focused') {
      // Narrow steady gaze with level brow
      layer.line(ex - 2, ey - 2, ex + 3, ey - 2, EXPR_BROW);
      layer.line(ex - 2, ey, ex + 3, ey, pal.outline);
      layer.line(ex - 1, ey + 1, ex + 2, ey + 1, pal.eyeIris);
      layer.line(ex - 1, ey + 2, ex + 2, ey + 2, pal.eyeBright);
      layer.set(ex + 2, ey + 1, pal.eyePupil);
      layer.set(ex + 2, ey + 2, pal.eyePupil);
      layer.set(ex, ey + 1, '#fff9e6');
    } else if (expr === 'tired') {
      // Heavy exhausted droopy eyelid + faint under-eye shadow
      layer.line(ex - 2, ey - 1, ex + 2, ey - 2, EXPR_BROW);
      layer.line(ex - 2, ey + 1, ex + 3, ey + 1, EXPR_LID_HI);
      layer.line(ex - 2, ey + 2, ex + 3, ey + 2, pal.outline);
      layer.line(ex - 1, ey + 3, ex + 2, ey + 3, pal.eyeIris);
      layer.set(ex + 2, ey + 3, pal.eyePupil);
      layer.line(ex - 1, ey + 4, ex + 1, ey + 4, '#4c536e');
    } else if (expr === 'pleading') {
      // Big sparkling puppy-cat pleading eye + upturned hopeful brow + dual catchlights
      layer.line(ex - 2, ey - 2, ex + 2, ey - 4, EXPR_BROW);
      layer.line(ex - 2, ey - 1, ex + 3, ey - 1, pal.outline);
      layer.rect(ex - 1, ey, 4, 4, pal.eyeIris);
      layer.line(ex - 1, ey + 3, ex + 2, ey + 3, pal.eyeBright);
      layer.rect(ex + 1, ey + 1, 2, 2, pal.eyePupil);
      layer.set(ex - 1, ey, '#ffffff');
      layer.set(ex, ey + 1, '#fffdf2');
      layer.set(ex + 2, ey + 3, '#fff9e6');
    } else if (expr === 'sleepy') {
      // Heavy droopy eyelid
      layer.line(ex - 2, ey + 1, ex + 3, ey + 1, EXPR_LID_HI);
      layer.line(ex - 2, ey + 2, ex + 3, ey + 2, pal.outline);
      layer.line(ex - 1, ey + 3, ex + 2, ey + 3, pal.eyeIris);
      layer.set(ex + 2, ey + 3, pal.eyePupil);
      layer.set(ex, ey + 3, pal.eyeBright);
    } else if (expr === 'annoyed') {
      // Slightly furrowed brow + narrowed side-glare amber eye
      layer.line(ex - 2, ey - 2, ex + 3, ey - 1, EXPR_BROW);
      layer.line(ex - 2, ey, ex + 3, ey, pal.outline);
      layer.rect(ex - 1, ey + 1, 4, 2, pal.eyeIris);
      layer.line(ex - 1, ey + 2, ex + 2, ey + 2, pal.eyeBright);
      layer.set(ex + 2, ey + 1, pal.eyePupil);
      layer.set(ex + 2, ey + 2, pal.eyePupil);
      layer.set(ex, ey + 1, '#fff9e6');
    } else if (expr === 'angry') {
      // Steep glaring brow + sharp narrowed eye
      layer.line(ex - 2, ey - 3, ex + 3, ey - 1, EXPR_BROW);
      layer.line(ex - 2, ey - 2, ex + 3, ey, pal.outline);
      layer.line(ex - 2, ey, ex + 3, ey + 1, pal.outline);
      layer.rect(ex - 1, ey + 1, 4, 2, pal.eyeIris);
      layer.line(ex - 1, ey + 2, ex + 2, ey + 2, pal.eyeBright);
      layer.set(ex + 2, ey + 1, pal.eyePupil);
      layer.set(ex + 2, ey + 2, pal.eyePupil);
      layer.set(ex - 1, ey + 1, '#fff9e6');
    } else if (expr === 'sigh') {
      // Tired soft brow + closed downward eyelid line
      layer.line(ex - 2, ey - 2, ex + 2, ey - 3, EXPR_BROW);
      layer.line(ex - 2, ey + 1, ex + 2, ey + 1, pal.outline);
      layer.line(ex - 1, ey + 2, ex + 1, ey + 2, EXPR_LID_HI);
    } else if (expr === 'smug') {
      // Raised cool brow + half-lidded smirk eye
      layer.line(ex - 2, ey - 2, ex + 2, ey - 3, EXPR_BROW);
      layer.line(ex - 2, ey, ex + 3, ey, pal.outline);
      layer.line(ex - 1, ey + 1, ex + 2, ey + 1, pal.eyeIris);
      layer.set(ex + 2, ey + 1, pal.eyePupil);
      layer.set(ex, ey + 1, pal.eyeBright);
      layer.line(ex - 1, ey + 2, ex + 2, ey + 2, pal.eyeIris);
      layer.set(ex + 2, ey + 2, pal.eyePupil);
      layer.set(ex + 1, ey + 2, '#fff9e6');
    } else {
      // Alert forward-looking side-profile cat eye (4×4 fuller silhouette)
      layer.line(ex - 2, ey - 1, ex + 3, ey - 1, pal.outline);
      layer.rect(ex - 1, ey, 4, 4, pal.eyeIris);
      layer.line(ex - 1, ey + 3, ex + 2, ey + 3, pal.eyeBright);
      layer.set(ex + 2, ey, pal.eyePupil);
      layer.set(ex + 2, ey + 1, pal.eyePupil);
      layer.set(ex + 2, ey + 2, pal.eyePupil);
      layer.set(ex + 2, ey + 3, pal.eyePupil);
      layer.set(ex - 1, ey, '#fff9e6');
    }

    // Crisp short neck stops cleanly at the top edge of the white collar (NO black beard over chest!)
    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);
    return;
  } else if (pose.headView === 'bow') {
    // Graceful downward-bowed head (reference pose #1)
    drawCatEar(
      { x: hx - 9.8, y: hy - 3.2 },
      { x: hx - 2.8, y: hy - 7.4 },
      { x: hx - 10.6 - twL * 0.3, y: hy - 14.8 },
      false,
      0.4,
    );
    drawCatEar(
      { x: hx + 2.8, y: hy - 7.4 },
      { x: hx + 9.8, y: hy - 3.2 },
      { x: hx + 10.6 + twR * 0.3, y: hy - 14.8 },
      false,
      -0.4,
    );

    layer.ellipse(hx, hy - 0.2, 10.2, 8.0, pal.furBase);
    layer.ellipse(hx, hy + 3.4, 7.6, 5.0, pal.furBase);
    // Smooth top crown sheen facing overhead light during bow
    layer.ellipse(hx - 1.2, hy - 4.0, 5.8, 2.2, pal.furMid);
    layer.line(hx - 4.2, hy - 5.4, hx + 2.6, hy - 5.4, pal.furRim);

    // Expressive downward-bowed eyes & subtle smile kept cleanly inside chin
    if (expr === 'happy') {
      layer.ellipse(hx - 6.0, hy + 4.0, 1.4, 0.7, EXPR_BLUSH);
      layer.ellipse(hx + 6.0, hy + 4.0, 1.4, 0.7, EXPR_BLUSH);
      drawAlmondEye(layer, hx - 4.2, hy + 2.2, 1.9, 'blink', pal, 0, 'happy');
      drawAlmondEye(layer, hx + 4.2, hy + 2.2, 1.9, 'blink', pal, 0, 'happy');
    } else if (expr === 'wink') {
      drawAlmondEye(layer, hx - 4.2, hy + 2.2, 1.9, 'half', pal, 0, 'normal');
      drawAlmondEye(layer, hx + 4.2, hy + 2.4, 1.9, 'blink', pal, 0, 'happy');
    } else if (expr === 'excited') {
      layer.ellipse(hx - 6.0, hy + 4.0, 1.4, 0.7, EXPR_BLUSH);
      layer.ellipse(hx + 6.0, hy + 4.0, 1.4, 0.7, EXPR_BLUSH);
      drawAlmondEye(layer, hx - 4.2, hy + 2.0, 2.0, 'open', pal, 0, 'wide');
      drawAlmondEye(layer, hx + 4.2, hy + 2.0, 2.0, 'open', pal, 0, 'wide');
    } else if (expr === 'sleepy') {
      drawAlmondEye(layer, hx - 4.2, hy + 2.6, 1.9, 'half', pal, 0, 'sleepy');
      drawAlmondEye(layer, hx + 4.2, hy + 2.6, 1.9, 'half', pal, 0, 'sleepy');
    } else if (expr === 'determined' || expr === 'focused') {
      layer.line(hx - 6, hy + 0.4, hx - 2.5, hy + 1.2, EXPR_BROW);
      layer.line(hx + 2.5, hy + 1.2, hx + 6, hy + 0.4, EXPR_BROW);
      drawAlmondEye(layer, hx - 4.2, hy + 2.4, 1.9, 'open', pal, 0, 'narrow');
      drawAlmondEye(layer, hx + 4.2, hy + 2.4, 1.9, 'open', pal, 0, 'narrow');
    } else {
      drawAlmondEye(layer, hx - 4.2, hy + 2.4, 1.9, expr === 'blink' ? 'blink' : 'open', pal, 0);
      drawAlmondEye(layer, hx + 4.2, hy + 2.4, 1.9, expr === 'blink' ? 'blink' : 'open', pal, 0);
    }
    layer.disc(hx, hy + 4.4, 0.8, pal.nose);
    if (expr === 'happy' || expr === 'excited' || expr === 'wink') {
      drawFrontMouth(layer, hx, hy + 6, expr, pal);
    }
  } else if (pose.headView === 'overShoulder') {
    // Aloof back-turned profile glancing over shoulder (reference pose #11)
    drawCatEar(
      { x: hx - 8.4, y: hy - 4.4 },
      { x: hx - 1.6, y: hy - 7.2 },
      { x: hx - 7.2 - twL * 0.35, y: hy - 15.6 },
      false,
      0.4,
    );
    drawCatEar(
      { x: hx + 2.0, y: hy - 6.8 },
      { x: hx + 7.2, y: hy - 3.8 },
      { x: hx + 6.8 + twR * 0.35, y: hy - 14.6 },
      true,
      0,
    );

    layer.ellipse(hx - 0.4, hy, 9.2, 8.2, pal.furBase);
    layer.ellipse(hx + 4.0, hy + 2.4, 4.4, 3.6, pal.furBase);
    layer.ellipse(hx - 2.0, hy - 4.8, 4.8, 1.9, pal.furMid);
    layer.line(hx - 4.8, hy - 6.2, hx + 1.0, hy - 6.0, pal.furRim);

    // One expressive eye peeking back smoothly
    if (expr === 'happy') {
      layer.rect(hx + 2, hy + 4, 3, 1, EXPR_BLUSH);
      drawAlmondEye(layer, hx + 4.0, hy + 1.4, 2.0, 'blink', pal, 1, 'happy');
    } else if (expr === 'wink') {
      drawAlmondEye(layer, hx + 4.0, hy + 1.4, 2.0, 'blink', pal, 1, 'happy');
      drawTinySpark(layer, hx + 7.5, hy - 1.5);
    } else if (expr === 'smug') {
      layer.line(hx + 2.0, hy - 1.5, hx + 6.2, hy - 2.4, EXPR_BROW);
      drawAlmondEye(layer, hx + 4.0, hy + 1.4, 2.0, 'half', pal, 0, 'narrow');
    } else if (expr === 'determined') {
      layer.line(hx + 2.0, hy - 1.8, hx + 6.2, hy - 0.8, EXPR_BROW);
      drawAlmondEye(layer, hx + 4.0, hy + 1.4, 2.0, 'open', pal, 0, 'narrow');
      drawSweatDrop(layer, hx - 3.5, hy - 1.0);
    } else if (expr === 'sleepy') {
      drawAlmondEye(layer, hx + 4.0, hy + 1.8, 2.0, 'half', pal, 0, 'sleepy');
    } else if (expr === 'excited') {
      layer.rect(hx + 2, hy + 4, 3, 1, EXPR_BLUSH);
      drawAlmondEye(layer, hx + 4.0, hy + 1.2, 2.1, 'open', pal, 0, 'wide');
      drawTinySpark(layer, hx + 1.0, hy - 2.2);
    } else {
      drawAlmondEye(layer, hx + 4.0, hy + 1.4, 2.0, eye, pal, 0);
    }
    layer.disc(hx + 7.8, hy + 2.8, 0.75, pal.nose);
    if (expr === 'happy' || expr === 'smug' || expr === 'wink') {
      layer.line(hx + 5.2, hy + 5.2, hx + 7.4, hy + 4.5, EXPR_MOUTH_HI);
    }
    layer.rect(hx - 3.0, hy + 7.2, 5.4, 3.2, pal.furDark);
  } else {
    // Iconic front & 3/4 black cat head!
    const sh = pose.headView === 'threeQuarter' ? 1.8 : 0;

    // Wide-set crisp triangular cat ears flowing organically from upper skull
    drawCatEar(
      { x: hx - 10.8 + sh * 0.2, y: hy - 2.8 },
      { x: hx - 3.2 + sh * 0.2, y: hy - 7.6 },
      { x: hx - 11.4 - twL * 0.5, y: hy - 16.0 },
      false,
      0.6,
    );
    drawCatEar(
      { x: hx + 3.2 + sh * 0.2, y: hy - 7.6 },
      { x: hx + 10.8 + sh * 0.2, y: hy - 2.8 },
      { x: hx + 11.4 + twR * 0.5, y: hy - 16.0 },
      false,
      -0.6,
    );

    // Soft wide oval feline cranium + gently rounded cheeks + petite tapered chin
    layer.ellipse(hx, hy - 0.8, 10.8, 8.2, pal.furBase);
    layer.ellipse(hx + sh * 0.2, hy + 2.4, 9.6, 6.2, pal.furBase);
    layer.polygon(
      [
        { x: hx - 8.5, y: hy + 3.8 },
        { x: hx + 8.5, y: hy + 3.8 },
        { x: hx + 3.2 + sh * 0.3, y: hy + 8.4 },
        { x: hx - 3.2 + sh * 0.3, y: hy + 8.4 },
      ],
      pal.furBase,
    );

    // Subtle fluffy cheek tuft flicks (gives unmistakable charming cat contour!)
    layer.polygon(
      [
        { x: hx - 10.2, y: hy + 1.2 },
        { x: hx - 12.6, y: hy + 2.8 },
        { x: hx - 9.2, y: hy + 4.4 },
      ],
      pal.furBase,
    );
    layer.polygon(
      [
        { x: hx + 10.2, y: hy + 1.2 },
        { x: hx + 12.6, y: hy + 2.8 },
        { x: hx + 9.2, y: hy + 4.4 },
      ],
      pal.furBase,
    );

    // Glossy obsidian crown sheen (curved top highlight matching overhead lounge light)
    layer.ellipse(hx - 1.5 + sh * 0.3, hy - 5.8, 5.2, 1.7, pal.furMid);
    layer.line(hx - 4.8 + sh * 0.3, hy - 6.8, hx + 2.2 + sh * 0.3, hy - 6.8, pal.furRim);
    // Delicate cheek sheen
    layer.line(hx - 10.0, hy + 2.5, hx - 11.4, hy + 2.8, pal.furMid);
    layer.line(hx + 10.0, hy + 2.5, hx + 11.4, hy + 2.8, pal.furMid);

    // Expressive wide-set almond eyes (dead-center forward by default; tracks mouse in story cues)
    const ey = hy + 1;
    const lx = Math.round(hx - 5 + sh * 0.9);
    const rx = Math.round(hx + 5 + sh * 0.7);
    const lookDir: -1 | 0 | 1 = pose.pupilDir ?? 0;
    const lookDown = pose.pupilDown ?? false;

    // Subtle rosy cheek blush for warm/cheerful moods
    if (expr === 'happy' || expr === 'laugh' || expr === 'excited' || expr === 'wink') {
      layer.ellipse(lx - 2.2, ey + 3.4, 1.7, 0.8, EXPR_BLUSH);
      layer.ellipse(rx + 2.2, ey + 3.4, 1.7, 0.8, EXPR_BLUSH);
    }

    if (expr === 'wink') {
      layer.line(lx - 2.2, ey - 3.4, lx + 1.8, ey - 3.8, EXPR_BROW);
      drawAlmondEye(layer, lx, ey, 2.35, 'open', pal, lookDir, 'normal', lookDown);
      drawAlmondEye(layer, rx, ey + 0.3, 2.2, 'blink', pal, lookDir, 'happy', lookDown);
      drawTinySpark(layer, rx + 3.2, ey - 2.6);
    } else if (expr === 'happy') {
      drawAlmondEye(layer, lx, ey + 0.2, 2.3, 'blink', pal, lookDir, 'happy', lookDown);
      drawAlmondEye(layer, rx, ey + 0.2, 2.3, 'blink', pal, lookDir, 'happy', lookDown);
    } else if (expr === 'laugh') {
      // Quiet amused chuckle: relaxed half-lidded eyes still glancing down at the mouse
      layer.line(lx - 2.0, ey - 3.2, lx + 2.0, ey - 3.4, EXPR_BROW);
      layer.line(rx - 2.0, ey - 3.6, rx + 2.2, ey - 3.2, EXPR_BROW);
      drawAlmondEye(layer, lx, ey + 0.2, 2.3, 'half', pal, lookDir, 'narrow', lookDown);
      drawAlmondEye(layer, rx, ey + 0.2, 2.3, 'half', pal, lookDir, 'narrow', lookDown);
    } else if (expr === 'excited') {
      layer.line(lx - 2.4, ey - 4.2, lx + 1.8, ey - 4.8, EXPR_BROW);
      layer.line(rx - 1.8, ey - 4.8, rx + 2.4, ey - 4.2, EXPR_BROW);
      drawAlmondEye(layer, lx, ey, 2.5, 'open', pal, lookDir, 'wide', lookDown);
      drawAlmondEye(layer, rx, ey, 2.5, 'open', pal, lookDir, 'wide', lookDown);
      drawTinySpark(layer, hx, hy - 3.6);
    } else if (expr === 'focused') {
      layer.line(lx - 2.0, ey - 3.2, lx + 2.4, ey - 2.4, EXPR_BROW);
      layer.line(rx - 2.4, ey - 2.4, rx + 2.0, ey - 3.2, EXPR_BROW);
      drawAlmondEye(layer, lx, ey, 2.35, 'open', pal, lookDir, 'narrow', lookDown);
      drawAlmondEye(layer, rx, ey, 2.35, 'open', pal, lookDir, 'narrow', lookDown);
    } else if (expr === 'determined') {
      layer.line(lx - 2.2, ey - 4.0, lx + 2.6, ey - 2.6, EXPR_BROW);
      layer.line(rx - 2.6, ey - 2.6, rx + 2.2, ey - 4.0, EXPR_BROW);
      drawAlmondEye(layer, lx, ey, 2.35, 'open', pal, lookDir, 'normal', lookDown);
      drawAlmondEye(layer, rx, ey, 2.35, 'open', pal, lookDir, 'normal', lookDown);
      drawSweatDrop(layer, hx - 9.0, hy - 2.4);
    } else if (expr === 'smug') {
      // Cool asymmetric brow raise with teasing gaze
      layer.line(lx - 2.2, ey - 3.0, lx + 2.0, ey - 3.0, EXPR_BROW);
      layer.line(rx - 2.0, ey - 4.0, rx + 2.4, ey - 4.6, EXPR_BROW);
      drawAlmondEye(layer, lx, ey, 2.35, 'half', pal, lookDir, 'narrow', lookDown);
      drawAlmondEye(layer, rx, ey, 2.35, 'half', pal, lookDir, 'narrow', lookDown);
    } else if (expr === 'annoyed') {
      layer.line(lx - 2.2, ey - 3.6, lx + 2.2, ey - 2.6, EXPR_BROW);
      layer.line(rx - 2.2, ey - 2.6, rx + 2.2, ey - 3.6, EXPR_BROW);
      drawAlmondEye(layer, lx, ey + 0.2, 2.3, 'half', pal, lookDir, 'narrow', lookDown);
      drawAlmondEye(layer, rx, ey + 0.2, 2.3, 'half', pal, lookDir, 'narrow', lookDown);
    } else if (expr === 'angry') {
      layer.line(lx - 2.8, ey - 4.4, lx + 2.4, ey - 2.2, EXPR_BROW);
      layer.line(lx - 2.4, ey - 3.4, lx + 2.4, ey - 1.6, pal.outline);
      layer.line(rx - 2.4, ey - 2.2, rx + 2.8, ey - 4.4, EXPR_BROW);
      layer.line(rx - 2.4, ey - 1.6, rx + 2.4, ey - 3.4, pal.outline);
      drawAlmondEye(layer, lx, ey + 0.2, 2.35, 'open', pal, lookDir, 'narrow', lookDown);
      drawAlmondEye(layer, rx, ey + 0.2, 2.35, 'open', pal, lookDir, 'narrow', lookDown);
    } else if (expr === 'sigh') {
      layer.line(lx - 2.4, ey + 0.8, lx + 2.0, ey + 1.0, pal.outline);
      layer.line(lx - 1.8, ey + 1.8, lx + 1.4, ey + 1.8, EXPR_LID_HI);
      layer.line(rx - 2.0, ey + 1.0, rx + 2.4, ey + 0.8, pal.outline);
      layer.line(rx - 1.4, ey + 1.8, rx + 1.8, ey + 1.8, EXPR_LID_HI);
    } else if (expr === 'sleepy') {
      drawAlmondEye(layer, lx, ey + 0.6, 2.35, 'half', pal, lookDir, 'sleepy', lookDown);
      drawAlmondEye(layer, rx, ey + 0.6, 2.35, 'half', pal, lookDir, 'sleepy', lookDown);
    } else if (expr === 'blink') {
      drawAlmondEye(layer, lx, ey, 2.35, 'blink', pal, lookDir, 'normal', lookDown);
      drawAlmondEye(layer, rx, ey, 2.35, 'blink', pal, lookDir, 'normal', lookDown);
    } else {
      drawAlmondEye(layer, lx, ey, 2.35, 'open', pal, lookDir, 'normal', lookDown);
      drawAlmondEye(layer, rx, ey, 2.35, 'open', pal, lookDir, 'normal', lookDown);
    }

    // Minimalist petite dusty-rose triangle nose (clean gap above mouth)
    const nx = Math.round(hx + sh * 0.45);
    layer.rect(nx - 1, hy + 3, 3, 1, pal.nose);
    layer.set(nx, hy + 4, pal.nose);

    // Expressive readable mouth placed naturally on lower muzzle
    drawFrontMouth(layer, nx, hy + 6, expr, pal, pose.mouthOpen);

    // Sleek neck column connecting cleanly to shirt collar
    layer.rect(hx - 3.0, hy + 8.0, 6.0, 3.0, pal.furDark);
  }

  // ONE single crisp 1px outer ink outline around the entire seamless head!
  layer.outline(pal.outline);
  buf.blit(layer, 0, 0);
}

/**
 * Draws gleaming pixel-art bartender barware props & animated effects at 128×128.
 */
function drawProp(buf: PixelBuffer, prop: PropSpec, pal: CatPalette): void {
  if (prop.type === 'none') return;
  const layer = new PixelBuffer(buf.width, buf.height);
  const px = Math.round(prop.x * S);
  const py = Math.round(prop.y * S);
  const phase = prop.phase ?? 0;

  if (prop.type === 'shaker') {
    // Realistic 3-piece metallic cobbler/Boston shaker tilted dynamically along shake axis
    const angle = prop.tilt ?? -0.45;
    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);

    // Subtle speed ghost smear trailing behind the fast snap
    if (prop.active) {
      const ghostDir = Math.cos(phase * Math.PI * 4) >= 0 ? -1 : 1;
      const gx = px + dx * ghostDir * 5.0;
      const gy = py + dy * ghostDir * 5.0;
      buf.capsule(gx - dx * 8, gy - dy * 8, gx + dx * 8, gy + dy * 8, 3.8, 3.2, '#e8f4ff40');
    }

    // Bottom tapered tin base -> middle shoulder -> strainer collar -> cap dome
    const base = { x: px - dx * 8.5, y: py - dy * 8.5 };
    const waist = { x: px + dx * 1.5, y: py + dy * 1.5 };
    const neck = { x: px + dx * 7.0, y: py + dy * 7.0 };
    const cap = { x: px + dx * 9.8, y: py + dy * 9.8 };

    layer.capsule(base.x, base.y, waist.x, waist.y, 3.6, 4.7, pal.shakerBase);
    layer.capsule(waist.x, waist.y, neck.x, neck.y, 4.7, 3.1, pal.shakerBase);
    layer.disc(cap.x, cap.y, 2.7, pal.shakerLight);

    // Brushed-steel shading ribbon & bright specular highlight strip along length
    layer.line(base.x - nx * 1.6, base.y - ny * 1.6, neck.x - nx * 1.1, neck.y - ny * 1.1, pal.shakerLight);
    layer.line(base.x - nx * 0.8, base.y - ny * 0.8, waist.x - nx * 1.6, waist.y - ny * 1.6, '#ffffff');
    layer.line(base.x + nx * 2.0, base.y + ny * 2.0, neck.x + nx * 1.3, neck.y + ny * 1.3, pal.shakerShade);
    // Strainer seam ring
    layer.line(waist.x - nx * 4.2, waist.y - ny * 4.2, waist.x + nx * 4.2, waist.y + ny * 4.2, pal.shakerShade);
    layer.line(waist.x - nx * 3.8, waist.y - ny * 3.8 + 1, waist.x + nx * 3.8, waist.y + ny * 3.8 + 1, '#eef5ff');
    // Cap rim line
    layer.line(neck.x - nx * 2.5, neck.y - ny * 2.5, neck.x + nx * 2.5, neck.y + ny * 2.5, pal.shakerShade);
    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);

    if (prop.active) {
      const snap = Math.sin(phase * Math.PI * 4);
      const off = snap > 0 ? 1 : -1;
      // Crisp diagonal ice-rattle motion arcs flanking both ends of shaker
      buf.line(
        cap.x + dx * 4 + nx * 4,
        cap.y + dy * 4 + ny * 4,
        cap.x + dx * 8 + nx * 2,
        cap.y + dy * 8 + ny * 2,
        '#f2f8ffdd',
      );
      buf.line(
        base.x - dx * 4 - nx * 4,
        base.y - dy * 4 - ny * 4,
        base.x - dx * 8 - nx * 2,
        base.y - dy * 8 - ny * 2,
        '#f2f8ffdd',
      );
      // Chilled frost condensate specks + glint sparkles
      buf.set(waist.x + nx * (7 + off), waist.y + ny * 6, '#b8e8ff');
      buf.set(waist.x - nx * (8 - off), waist.y - ny * 5, '#ffffff');
      drawSparkle(buf, cap.x + nx * 8, cap.y - 3 * off, pal.brassLight);
      drawSparkle(buf, base.x - nx * 8, base.y + 3 * off, '#ffffff');
    }
    return;
  }

  if (prop.type === 'wipe') {
    // Realistic empty crystal coupe glass visibly rocking & gleaming as Kuro buffs it!
    const a = phase * Math.PI * 2;
    const rock = Math.sin(a) * 1.4;
    const tilt = ((prop.tilt ?? -0.14) + Math.sin(a) * 0.16) * S;
    const gx = Math.round(px + Math.sin(a) * 0.8);
    const gy = Math.round(py + Math.cos(a * 2) * 0.6);

    // 1. Base & slender stem swaying smoothly with the rotating empty glass
    layer.line(gx - 5 + tilt * 0.5, gy + 11, gx + 5 + tilt * 0.5, gy + 11, '#b8cde6');
    layer.line(gx - 4 + tilt * 0.5, gy + 10, gx + 4 + tilt * 0.5, gy + 10, '#eef5ff');
    layer.line(gx + tilt * 0.3, gy + 10, gx, gy + 2, '#cde0f5');
    layer.line(gx + 1 + tilt * 0.3, gy + 10, gx + 1, gy + 2, '#ffffff');

    // Empty translucent crystal bowl with rocking rim oval & moving reflection band!
    const rimL = { x: gx - 9 + tilt * 0.25, y: gy - 5 - rock };
    const rimR = { x: gx + 9 + tilt * 0.25, y: gy - 5 + rock };
    const botL = { x: gx - 4.5, y: gy + 2 };
    const botR = { x: gx + 4.5, y: gy + 2 };
    layer.polygon([rimL, rimR, botR, botL], '#cfe3f7aa');
    // Subtle tilted rim opening ellipse so the cup reads as 3D & spinning in hand
    const rimMidY = (rimL.y + rimR.y) * 0.5;
    layer.ellipse(gx + tilt * 0.25, rimMidY, 8.8, 1.8 + Math.abs(Math.sin(a)) * 0.7, '#d9ecff66');
    layer.line(rimL.x, rimL.y, rimR.x, rimR.y, '#f5fbff');
    layer.line(botL.x, botL.y, botR.x, botR.y, '#a8c2e0');
    layer.line(rimL.x + 1, rimL.y + 1, botL.x, botL.y - 1, '#ffffff');
    layer.line(rimR.x - 1, rimR.y + 1, botR.x, botR.y - 1, '#9ab8db');

    // Sweeping glossy specular band sliding across the glass as it rotates!
    const glintX = gx + Math.sin(a) * 4.5;
    layer.line(glintX - 1.5, rimMidY + 1, glintX + 1.0, gy + 1.5, '#ffffff');
    layer.line(glintX - 0.5, rimMidY + 1, glintX + 2.0, gy + 1.5, '#e8f4ffaa');

    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);

    // 2. Soft cream linen polishing cloth pinched in paw & draped over the coupe rim
    const clothX = Math.round(gx + Math.sin(a) * 5.6);
    const clothY = Math.round(gy - 4.2 + Math.cos(a * 2) * 1.5);
    drawWipeCloth(buf, clothX, clothY, gx, gy, a, pal);

    // 3. Animated polish motion arcs + bright dual crystal glints chasing the glass spin
    buf.line(rimL.x - 3, rimL.y + 1, rimL.x - 1, rimL.y - 2, '#eef6ffaa');
    buf.line(rimR.x + 1, rimR.y - 2, rimR.x + 3, rimR.y + 1, '#eef6ffaa');
    if (Math.sin(a) > 0.15) {
      drawSparkle(buf, rimL.x - 1, rimL.y - 3, '#ffffff');
      buf.set(rimL.x + 3, rimL.y + 2, pal.brassLight);
    } else if (Math.sin(a) < -0.15) {
      drawSparkle(buf, rimR.x + 1, rimR.y - 3, pal.brassLight);
      buf.set(rimR.x - 3, rimR.y + 2, '#ffffff');
    } else {
      drawSparkle(buf, gx, rimMidY - 5, '#ffffff');
    }
    return;
  }

  if (prop.type === 'holdGlassNapkin') {
    // Kuro paused mid-polish: holding the empty gleaming coupe glass in one hand & folded napkin in the other!
    const gx = px;
    const gy = py;
    const gBob = Math.sin(phase * Math.PI * 2) * 0.8;

    // Empty coupe glass gently glimmering in Kuro's raised hand
    layer.line(gx - 5, gy + 11 + gBob, gx + 5, gy + 11 + gBob, '#b8cde6');
    layer.line(gx - 4, gy + 10 + gBob, gx + 4, gy + 10 + gBob, '#eef5ff');
    layer.line(gx, gy + 10 + gBob, gx, gy + 2 + gBob, '#cde0f5');
    layer.line(gx + 1, gy + 10 + gBob, gx + 1, gy + 2 + gBob, '#ffffff');
    const rimL = { x: gx - 8.5, y: gy - 5 + gBob };
    const rimR = { x: gx + 8.5, y: gy - 5 + gBob };
    const botL = { x: gx - 4.2, y: gy + 2 + gBob };
    const botR = { x: gx + 4.2, y: gy + 2 + gBob };
    layer.polygon([rimL, rimR, botR, botL], '#cfe3f7aa');
    layer.ellipse(gx, gy - 5 + gBob, 8.2, 1.5, '#e8f4ff66');
    layer.line(rimL.x, rimL.y, rimR.x, rimR.y, '#f5fbff');
    layer.line(botL.x, botL.y, botR.x, botR.y, '#a8c2e0');
    layer.line(rimL.x + 1, rimL.y + 1, botL.x, botL.y - 1, '#ffffff');
    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);

    // Subtle sparkle on clean glass rim
    if (Math.sin(phase * Math.PI * 2) > 0.3) {
      drawSparkle(buf, gx - 8, gy - 7 + gBob, '#ffffff');
    }

    // Softly draped cotton bartender towel pinched from top by Kuro's left paw
    if (prop.x2 !== undefined && prop.y2 !== undefined) {
      const nx = Math.round(prop.x2 * S);
      const ny = Math.round(prop.y2 * S);
      drawFoldedTowel(buf, {
        mode: 'hanging',
        x: nx,
        y: ny - 2.6,
        width: 11.2,
        length: 14.8,
        sway: Math.sin(phase * Math.PI * 2) * 0.8,
        withGripPaw: true,
        pal,
      });
    }
    return;
  }

  if (prop.type === 'coupe') {
    // Sleek stemmed coupe glass with amber cocktail & skewered olive
    layer.line(px, py + 2, px, py + 10.5, pal.glassEdge);
    layer.line(px + 1, py + 2, px + 1, py + 10.5, pal.glassShine);
    layer.line(px - 4.5, py + 10.5, px + 5, py + 10.5, pal.glassEdge);
    layer.polygon(
      [
        { x: px - 8.2, y: py - 4 },
        { x: px + 8.2, y: py - 4 },
        { x: px + 4.4, y: py + 2.4 },
        { x: px - 4.4, y: py + 2.4 },
      ],
      pal.glassEdge,
    );
    // Glowing liquid
    layer.polygon(
      [
        { x: px - 6.8, y: py - 2.0 },
        { x: px + 6.8, y: py - 2.0 },
        { x: px + 3.6, y: py + 1.4 },
        { x: px - 3.6, y: py + 1.4 },
      ],
      pal.drinkBase,
    );
    layer.line(px - 5.5, py - 1.8, px + 5.5, py - 1.8, pal.drinkLight);
    // Skewered olive garnish
    layer.line(px + 1, py - 1, px + 5, py - 6.5, pal.brassLight);
    layer.disc(px + 2.5, py - 3.2, 1.4, pal.olive);
    layer.set(px + 2.0, py - 3.8, '#b6db7c');
    // Rim specular glint
    layer.line(px - 7, py - 3.5, px - 5.5, py + 1.5, pal.glassShine);
    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);

    if (Math.sin(phase * Math.PI * 2) > 0.35) {
      drawSparkle(buf, px + 9, py - 8, '#ffffff');
    }
    return;
  }

  if (prop.type === 'tray') {
    layer.rect(px - 14.5, py, 29, 3.4, pal.trayBase);
    layer.line(px - 13.5, py + 3.0, px + 13.5, py + 3.0, pal.trayShade);
    layer.line(px - 13, py + 0.5, px + 13, py + 0.5, pal.shakerLight);
    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);
    drawProp(buf, { type: 'coupe', x: prop.x, y: prop.y - 5.6, phase }, pal);
    return;
  }

  if (prop.type === 'pour') {
    const gx = Math.round((prop.x2 ?? prop.x + 6) * S);
    const gy = Math.round((prop.y2 ?? prop.y + 15) * S);

    // Tilted green glass spirit bottle positioned clearly forward away from snout
    const bx1 = px - 5.0;
    const by1 = py - 9.0;
    const bx2 = px + 8.5;
    const by2 = py + 1.5;
    layer.capsule(bx1, by1, px + 2.0, py - 3.5, 4.3, 3.6, '#23593e');
    layer.capsule(px + 2.0, py - 3.5, bx2, by2, 1.8, 1.2, '#23593e');
    layer.line(bx1 - 1.2, by1 + 2, px + 0.5, py - 2, '#62ba8a');
    layer.rect(px - 2.5, py - 5.0, 4.5, 3.4, '#f0e4c8');
    layer.line(px - 1.5, py - 3.5, px + 1.0, py - 3.5, '#7a2c38');
    layer.disc(bx1, by1, 1.7, pal.brass);
    layer.line(bx2, by2, bx2 + 1.5, by2 + 1.0, '#d8e3f0'); // metal speed pourer spout!
    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);

    // Clear heavy-bottom rocks glass clearly visible on the counter top!
    const gLayer = new PixelBuffer(buf.width, buf.height);
    gLayer.rect(gx - 6, gy - 6, 12, 12, '#c8ddf2bb');
    gLayer.rect(gx - 6, gy + 4, 12, 2, '#dce9f7'); // thick glass base
    const fillH = 3.5 + Math.abs(Math.sin(phase * Math.PI)) * 4.5;
    gLayer.rect(gx - 4.5, gy + 4 - fillH, 9, fillH, pal.drinkBase);
    // Floating translucent crystal ice cube peeking in drink
    gLayer.rect(gx - 3, gy + 3 - fillH, 4, 3, '#e8f5ffcc');
    gLayer.set(gx - 3, gy + 3 - fillH, '#ffffff');
    // Glowing liquid surface meniscus
    gLayer.line(gx - 4.5, gy + 4 - fillH, gx + 4.0, gy + 4 - fillH, pal.drinkLight);
    gLayer.line(gx - 5, gy - 5, gx - 5, gy + 3, '#ffffff');
    gLayer.line(gx - 6, gy - 6, gx + 5, gy - 6, '#f4f9ff');
    gLayer.outline(pal.outline);
    buf.blit(gLayer, 0, 0);

    // Crisp animated golden liquid stream arcing cleanly from spout into glass
    const streamShift = Math.floor(phase * 8) % 2;
    const spoutX = bx2 + 1.5;
    const spoutY = by2 + 1.5;
    buf.quadBezier(
      { x: spoutX, y: spoutY },
      { x: spoutX + 2.5, y: (spoutY + gy) * 0.48 },
      { x: gx + 1, y: gy + 3 - fillH },
      0.85,
      1.15,
      pal.drinkBase,
    );
    buf.quadBezier(
      { x: spoutX + 0.6, y: spoutY },
      { x: spoutX + 3.0, y: (spoutY + gy) * 0.48 },
      { x: gx + 1.6, y: gy + 3 - fillH },
      0.45,
      0.55,
      pal.drinkLight,
    );
    // Tiny splash & fizz bubbles rising from impact point
    const bubbleY = gy - 7 - (Math.floor(phase * 6) % 5);
    buf.set(gx + (streamShift === 0 ? -2 : 2), bubbleY, pal.drinkLight);
    buf.set(gx + (streamShift === 0 ? 2 : -1), bubbleY - 1, '#fff3cf');
    buf.set(gx + (streamShift === 0 ? 0 : 3), Math.round(gy + 2 - fillH), '#ffffff');
    return;
  }

  if (prop.type === 'flourish') {
    const spin = phase * Math.PI * 2;
    const tx = Math.sin(spin) * 7.2;
    const ty = Math.cos(spin) * 7.2;
    layer.capsule(px - tx, py - ty, px + tx, py + ty, 3.6, 4.0, pal.shakerBase);
    layer.line(px - tx * 0.55, py - ty * 0.55, px + tx * 0.55, py + ty * 0.55, pal.shakerLight);
    layer.outline(pal.outline);
    buf.blit(layer, 0, 0);
    drawSparkle(buf, px + 10, py - 6, pal.brassLight);
    if (Math.sin(spin * 2) > 0) {
      drawSparkle(buf, px - 10, py + 4, '#ffffff');
    }
    return;
  }

  if (prop.type === 'towelHold') {
    drawFoldedTowel(buf, {
      mode: 'hanging',
      x: px,
      y: py - 2.0,
      width: 10.6,
      length: 14.2,
      sway: Math.sin(phase * Math.PI * 2) * 0.7,
      withGripPaw: true,
      pal,
    });
  }
}

function drawSparkle(buf: PixelBuffer, x: number, y: number, color: string): void {
  const cx = Math.round(x);
  const cy = Math.round(y);
  buf.set(cx, cy, color);
  buf.set(cx - 1, cy, color);
  buf.set(cx + 1, cy, color);
  buf.set(cx - 2, cy, color);
  buf.set(cx + 2, cy, color);
  buf.set(cx, cy - 1, color);
  buf.set(cx, cy + 1, color);
  buf.set(cx, cy - 2, color);
  buf.set(cx, cy + 2, color);
}

/**
 * Native 256×256 micro-detail & atmospheric FX polish pass run after EPX upscale2x().
 * Adds ultra-crisp 1px highlights, richer layered sigh wisps, outlined anger vein,
 * and expressive sparkle/blush accents without altering character proportions.
 */
function applyCatHDDetails(
  buf: PixelBuffer,
  pose: CatPose,
  pal: CatPalette,
  options: RenderOptions,
): void {
  const S2 = S * 2; // 4 px per rig unit on 256×256
  const isSide = pose.torsoMode === 'side';
  const t = options.time ?? 0;
  const resolvedExpr = getResolvedExpression(pose, options.expressionOverride);

  // 1. Subtle 1px crisp obsidian crown/ear rim glint on side profile
  if (isSide && pose.headView === 'side') {
    const cx = Math.round(pose.headX * S2);
    const cy = Math.round(pose.headY * S2);
    buf.line(cx - 10, cy - 22, cx + 2, cy - 22, `${pal.furRim}66`);
    // Delicate 1px casual blazer lapel & tie sheen on 256×256 grid
    if (pose.outfit === 'casual') {
      const tx = Math.round(pose.torsoTop.x * S2);
      const ty = Math.round(pose.torsoTop.y * S2);
      buf.line(tx + 9, ty + 8, tx + 11, ty + 32, '#8da0c444');
      buf.line(tx + 13, ty + 10, tx + 14, ty + 24, '#e07a9440');
      buf.set(tx + 8, ty + 6, '#eef2fa55');
    }
  }

  // 2. Expressive HD sparkle glints when excited / smug
  if (resolvedExpr === 'excited') {
    const pulse = Math.sin(t * 7.5);
    const hx = Math.round(pose.headX * S2);
    const hy = Math.round(pose.headY * S2);
    const drawStar = (sx: number, sy: number, r: number, col: string) => {
      buf.line(sx - r, sy, sx + r, sy, col);
      buf.line(sx, sy - r, sx, sy + r, col);
      buf.set(sx, sy, '#fffdf5');
    };
    const r1 = pulse > 0.2 ? 4 : 3;
    const r2 = pulse < -0.1 ? 3 : 2;
    drawStar(hx + (isSide ? 24 : 26), hy - 22, r1, '#ffd97a');
    drawStar(hx + (isSide ? 35 : -26), hy - 10, r2, '#ffeab0');
    buf.set(hx + (isSide ? 18 : 18), hy - 28, '#ffe9a8cc');
  }

  // 3. Soft rosy pixel blush ticks when pleading or excited
  if (resolvedExpr === 'pleading' || resolvedExpr === 'excited') {
    const hx = Math.round(pose.headX * S2);
    const hy = Math.round(pose.headY * S2);
    const bx = isSide ? hx + 11 : hx - 12;
    const by = hy + 3;
    buf.line(bx, by, bx + 3, by, '#ff8eb388');
    buf.line(bx + 1, by + 2, bx + 4, by + 2, '#ff8eb366');
    if (resolvedExpr === 'pleading') {
      // Shimmering puppy-eye highlight motes
      const glint = Math.sin(t * 5.2) > 0 ? '#ffffff' : '#dce8ff';
      buf.rect(hx + (isSide ? 13 : 8), hy - 5, 2, 2, glint);
    }
  }

  // 4. Layered soft-pixel sigh breath wisps (much richer at 256×256)
  if ((pose.sigh ?? 0) > 0.05) {
    const sp = pose.sigh ?? 0;
    const puffOffsetX = isSide ? 7.6 : 7.2;
    const puffOffsetY = isSide ? 2.2 : 2.8;
    const bx = Math.round((pose.headX + puffOffsetX + sp * 4.8) * S2);
    const by = Math.round((pose.headY + puffOffsetY - sp * 2.4) * S2);
    const fade = sp < 0.72 ? 1 : Math.max(0.2, (1 - sp) / 0.28);
    const aHex = (a: number) => Math.round(Math.max(0, Math.min(255, a * fade))).toString(16).padStart(2, '0');

    // Trailing wispy stream near mouth
    if (sp < 0.65) {
      buf.line(bx - 10, by + 3, bx - 4, by + 1, `#dce8ff${aHex(150)}`);
    }
    buf.disc(bx, by, sp < 0.35 ? 3.5 : 5.0, `#dce8ff${aHex(205)}`);
    buf.disc(bx + 5, by - 2, sp < 0.35 ? 2.2 : 3.6, `#f2f7ff${aHex(190)}`);
    buf.disc(bx - 4, by + 3, 2.2, `#c4d6f5${aHex(165)}`);
    buf.rect(bx - 1, by - 2, 2, 2, `#ffffff${aHex(225)}`);
    if (sp > 0.35) {
      buf.disc(bx + 10, by - 5, 2.4, `#eef5ff${aHex(145)}`);
      buf.set(bx + 14, by - 8, `#ffffff${aHex(120)}`);
    }
  }

  // 5. Crisp outlined pulsing anime anger vein mark on 256×256
  if (pose.angerPulse) {
    const pulse = Math.floor(t * 6) % 2 === 0;
    const veinOffsetX = isSide ? -8.6 : -8.2;
    const veinOffsetY = isSide ? -5.0 : -4.2;
    const vx = Math.round((pose.headX + veinOffsetX) * S2);
    const vy = Math.round((pose.headY + veinOffsetY) * S2);
    const vCol = pulse ? '#ff4f69' : '#ff8ca0';
    const vHi = pulse ? '#ffd1da' : '#ffe3e8';
    const drawCorner = (dx: number, dy: number) => {
      // Dark crisp halo
      buf.line(vx + dx * 2, vy + dy * 7, vx + dx * 2, vy + dy * 2, '#170f21');
      buf.line(vx + dx * 7, vy + dy * 2, vx + dx * 2, vy + dy * 2, '#170f21');
      buf.line(vx + dx * 3, vy + dy * 6, vx + dx * 3, vy + dy * 3, vCol);
      buf.line(vx + dx * 6, vy + dy * 3, vx + dx * 3, vy + dy * 3, vCol);
      buf.set(vx + dx * 2, vy + dy * 2, vHi);
    };
    drawCorner(-1, -1);
    drawCorner(1, -1);
    drawCorner(-1, 1);
    drawCorner(1, 1);
  }
}

/**
 * Full character renderer — composites every outlined layer on a 128×128 base,
 * upscales cleanly with EPX (Scale2x) to native 256×256, then paints crisp HD
 * micro-details and story FX for razor-sharp pixel art of Kuro.
 */
export function renderCatPose(pose: CatPose, options: RenderOptions): PixelBuffer {
  const base = new PixelBuffer(BASE_SIZE, BASE_SIZE);
  const pal = options.palette;
  const showProps = options.showProps !== false;
  const showShadow = options.showShadow !== false;
  const barFloor = options.backdropMode === 'bar';

  if (showShadow) {
    drawShadow(base, pose, pal, barFloor);
  }

  const isSide = pose.torsoMode === 'side';
  const isBackMode = pose.torsoMode === 'back';

  const shoulderY = pose.torsoTop.y + 1.6;
  // Side-view shoulders sit naturally toward center-back of ribcage so the sleeve
  // never splits the waistcoat or shirt front in half!
  const lShoulder = {
    x: pose.torsoTop.x - (isSide ? 1.9 : pose.torsoWidthTop * 0.9),
    y: shoulderY,
  };
  const rShoulder = {
    x: pose.torsoTop.x + (isSide ? -1.4 : pose.torsoWidthTop * 0.9),
    y: shoulderY,
  };
  const lHip = {
    x: pose.torsoBot.x - (pose.torsoMode === 'side' ? 0.4 : pose.torsoWidthBot * 0.55),
    y: pose.torsoBot.y - 0.5,
  };
  const rHip = {
    x: pose.torsoBot.x + (pose.torsoMode === 'side' ? 0.6 : pose.torsoWidthBot * 0.55),
    y: pose.torsoBot.y - 0.5,
  };

  // 1. Tail behind body (unless back view where tail sits in front of apron!)
  if ((pose.tail.layer ?? (isBackMode ? 'front' : 'back')) === 'back') {
    drawTail(base, pose, pal);
  }

  const isCasual = pose.outfit === 'casual';

  // 2. Back arm
  if (pose.leftArm.layer === 'back') drawArm(base, lShoulder, pose.leftArm, pal, true, isSide, isCasual);
  if (pose.rightArm.layer === 'back') drawArm(base, rShoulder, pose.rightArm, pal, true, isSide, isCasual);

  // 3. Back leg
  if (pose.leftLeg.layer === 'back') drawLeg(base, lHip, pose.leftLeg, pal, true);
  if (pose.rightLeg.layer === 'back') drawLeg(base, rHip, pose.rightLeg, pal, true);

  // 4. Front leg
  if (pose.leftLeg.layer === 'front') drawLeg(base, lHip, pose.leftLeg, pal, false);
  if (pose.rightLeg.layer === 'front') drawLeg(base, rHip, pose.rightLeg, pal, false);

  // 5. Tailored bartender waistcoat & bow tie (or casual after-work jacket & shirt)
  drawTorso(base, pose, pal);

  // 6. Half-apron & tucked linen towel (towel hides when Kuro already holds one)
  drawApron(base, pose, pal, showProps);

  // 7. Front arms (rolled white sleeves + black cat paws)
  if (pose.leftArm.layer === 'front') drawArm(base, lShoulder, pose.leftArm, pal, false, isSide, isCasual);
  if (pose.rightArm.layer === 'front') drawArm(base, rShoulder, pose.rightArm, pal, false, isSide, isCasual);

  // 8. Tail in front (e.g. Back View where tail sweeps out over apron!)
  if ((pose.tail.layer ?? (isBackMode ? 'front' : 'back')) === 'front') {
    drawTail(base, pose, pal);
  }

  // 9. Sculpted black cat head with live expressions
  drawHead(base, pose, pal, options.expressionOverride);

  // 10. Gleaming barware prop & motion FX
  if (showProps && pose.prop) {
    drawProp(base, pose.prop, pal);
  }

  // 11. Upscale to true 256×256 via crisp EPX (Scale2x) & apply native HD detail/FX pass
  const buf = base.upscale2x();
  applyCatHDDetails(buf, pose, pal, options);

  if (pose.flipX) {
    return buf.flipHorizontal();
  }
  return buf;
}
