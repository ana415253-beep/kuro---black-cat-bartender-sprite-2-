import { PixelBuffer } from './buffer';
import { BackdropId } from './palettes';

/**
 * Draws a crisp backlit bottle silhouette styled for the neon purple lounge shelves
 * (rich dark glass interiors, glowing rim edge, jewel liquid tone, and crisp paper label).
 */
function drawNeonBottle(
  buf: PixelBuffer,
  x: number,
  shelfY: number,
  kind:
    | 'round'
    | 'tallWine'
    | 'squareDecanter'
    | 'champagne'
    | 'tallSlim'
    | 'emeraldWine'
    | 'rubyWine'
    | 'cobaltGin'
    | 'amberCarafe'
    | 'frosted'
    | 'campari',
  glowMode: 'bright' | 'soft' | 'ghost' = 'bright',
  shimmer = false,
): number {
  const b = Math.round(x);
  const y = Math.round(shelfY);

  // Soft ghostly silhouetted bottles used behind Kuro in the dusky lavender center window
  if (glowMode === 'ghost') {
    const body = '#5e4775';
    const rim = '#846aa0';
    const shade = '#3e2c52';
    switch (kind) {
      case 'tallWine':
      case 'emeraldWine':
      case 'rubyWine':
      case 'champagne':
        buf.rect(b, y - 14, 5, 14, shade);
        buf.rect(b + 1, y - 14, 3, 13, body);
        buf.rect(b + 1, y - 17, 3, 3, shade);
        buf.rect(b + 2, y - 22, 1, 5, shade);
        buf.line(b + 1, y - 14, b + 1, y - 2, rim);
        return 7;
      case 'squareDecanter':
      case 'round':
      case 'amberCarafe':
        buf.rect(b, y - 10, 7, 10, shade);
        buf.rect(b + 1, y - 9, 5, 8, body);
        buf.rect(b + 2, y - 14, 3, 4, shade);
        buf.rect(b + 2, y - 16, 3, 2, rim);
        buf.line(b + 1, y - 9, b + 1, y - 2, rim);
        return 9;
      default:
        buf.rect(b, y - 13, 6, 13, shade);
        buf.rect(b + 1, y - 12, 4, 11, body);
        buf.rect(b + 2, y - 18, 2, 5, shade);
        buf.line(b + 1, y - 12, b + 1, y - 2, rim);
        return 8;
    }
  }

  const hi = '#bda8cf';
  const outline = '#170f21';

  const drawSpark = (sx: number, sy: number) => {
    if (shimmer) buf.set(sx, sy, '#cfc0de');
  };

  switch (kind) {
    case 'emeraldWine': {
      buf.rect(b, y - 14, 6, 14, outline);
      buf.rect(b + 1, y - 13, 4, 12, '#1d473b');
      buf.rect(b + 1, y - 13, 1, 12, '#3d7d6a');
      buf.rect(b + 1, y - 16, 4, 2, '#1a3d33');
      buf.rect(b + 2, y - 21, 2, 5, '#15332b');
      buf.rect(b + 2, y - 22, 2, 2, '#a38956');
      buf.rect(b + 1, y - 10, 4, 5, '#c2b8cc');
      buf.line(b + 1, y - 8, b + 4, y - 8, '#382a42');
      drawSpark(b + 1, y - 12);
      return 8;
    }
    case 'rubyWine': {
      buf.rect(b, y - 14, 6, 14, outline);
      buf.rect(b + 1, y - 13, 4, 12, '#5e213e');
      buf.rect(b + 1, y - 13, 1, 12, '#99426b');
      buf.rect(b + 1, y - 16, 4, 2, '#4d1b33');
      buf.rect(b + 2, y - 21, 2, 5, '#40162a');
      buf.rect(b + 2, y - 22, 2, 1, '#8c3258');
      buf.rect(b + 1, y - 10, 4, 5, '#c7b8c9');
      buf.line(b + 1, y - 8, b + 4, y - 8, '#6e2646');
      drawSpark(b + 1, y - 11);
      return 8;
    }
    case 'champagne': {
      buf.rect(b, y - 13, 6, 13, outline);
      buf.rect(b + 1, y - 12, 4, 11, '#263b3a');
      buf.rect(b + 1, y - 12, 1, 11, '#4d6e6a');
      buf.rect(b + 1, y - 15, 4, 2, '#263b3a');
      buf.rect(b + 2, y - 20, 2, 5, '#ab915c');
      buf.rect(b + 1, y - 21, 4, 1, '#c7af7d');
      buf.rect(b + 1, y - 9, 4, 4, '#c2b9c9');
      buf.line(b + 1, y - 7, b + 4, y - 7, '#7d2f49');
      return 8;
    }
    case 'squareDecanter': {
      buf.rect(b, y - 11, 8, 11, outline);
      buf.rect(b + 1, y - 10, 6, 9, '#916046'); // muted amber spirit
      buf.rect(b + 1, y - 10, 6, 3, '#4c2c57'); // violet glass reflection top
      buf.rect(b + 1, y - 3, 6, 2, '#633834'); // thick base
      buf.line(b + 1, y - 10, b + 1, y - 2, '#bd9eb0');
      buf.rect(b + 2, y - 13, 4, 2, outline);
      buf.rect(b + 3, y - 16, 2, 5, '#8c6994');
      buf.rect(b + 2, y - 17, 4, 2, hi);
      buf.rect(b + 2, y - 8, 4, 4, '#241730');
      buf.line(b + 2, y - 6, b + 5, y - 6, '#b08b63');
      drawSpark(b + 2, y - 10);
      return 10;
    }
    case 'round': {
      buf.rect(b, y - 10, 8, 10, outline);
      buf.rect(b + 1, y - 11, 6, 1, outline);
      buf.rect(b + 1, y - 9, 6, 8, '#824d47');
      buf.rect(b + 1, y - 9, 6, 3, '#4d2b57');
      buf.rect(b + 1, y - 3, 6, 2, '#572d34');
      buf.line(b + 1, y - 9, b + 1, y - 3, '#b894a8');
      buf.rect(b + 3, y - 15, 2, 4, '#6f4878');
      buf.rect(b + 2, y - 16, 4, 2, '#b89fc7');
      buf.rect(b + 2, y - 7, 4, 4, '#21142e');
      buf.set(b + 3, y - 5, '#ba9fb8');
      drawSpark(b + 1, y - 8);
      return 10;
    }
    case 'amberCarafe': {
      buf.rect(b, y - 12, 7, 12, outline);
      buf.rect(b + 1, y - 11, 5, 10, '#7d4942');
      buf.rect(b + 1, y - 11, 5, 4, '#472552');
      buf.rect(b + 1, y - 3, 5, 2, '#522930');
      buf.line(b + 1, y - 11, b + 1, y - 3, '#bd97a6');
      buf.rect(b + 2, y - 16, 3, 4, '#7d5785');
      buf.rect(b + 2, y - 18, 3, 2, '#ab8a6c');
      buf.rect(b + 1, y - 8, 5, 4, '#c2b4c7');
      buf.line(b + 2, y - 6, b + 4, y - 6, '#4d243b');
      return 9;
    }
    case 'cobaltGin': {
      buf.rect(b, y - 13, 6, 13, outline);
      buf.rect(b + 1, y - 12, 4, 11, '#2b4f82');
      buf.rect(b + 1, y - 12, 1, 11, '#5d86ba');
      buf.rect(b + 1, y - 15, 4, 2, '#254470');
      buf.rect(b + 2, y - 18, 2, 3, '#41699c');
      buf.rect(b + 2, y - 19, 2, 1, '#a9bcd4');
      buf.rect(b + 1, y - 9, 4, 6, '#beb7cc');
      buf.set(b + 2, y - 7, '#8f304b');
      drawSpark(b + 1, y - 11);
      return 8;
    }
    case 'campari': {
      buf.rect(b, y - 13, 6, 13, outline);
      buf.rect(b + 1, y - 12, 4, 11, '#82284e');
      buf.rect(b + 1, y - 12, 1, 11, '#b55b80');
      buf.rect(b + 2, y - 18, 2, 6, '#691f3f');
      buf.rect(b + 2, y - 19, 2, 1, '#bfb2c4');
      buf.rect(b + 1, y - 9, 4, 5, '#c4b8c9');
      buf.line(b + 1, y - 7, b + 4, y - 7, '#2d2645');
      return 8;
    }
    case 'frosted': {
      buf.rect(b, y - 14, 6, 14, outline);
      buf.rect(b + 1, y - 13, 4, 12, '#8b83a3');
      buf.rect(b + 1, y - 4, 4, 3, '#675f7d');
      buf.rect(b + 2, y - 19, 2, 6, '#a39bb8');
      buf.rect(b + 2, y - 20, 2, 1, '#665f7a');
      buf.rect(b + 1, y - 10, 4, 3, '#332447');
      buf.line(b + 1, y - 13, b + 1, y - 4, '#c2b9cf');
      return 8;
    }
    default: {
      // tallWine / tallSlim
      buf.rect(b, y - 13, 6, 13, outline);
      buf.rect(b + 1, y - 12, 4, 11, '#44244f');
      buf.rect(b + 1, y - 6, 4, 5, '#78345c');
      buf.rect(b + 1, y - 12, 1, 11, '#9e6ca8');
      buf.rect(b + 2, y - 18, 2, 6, '#633770');
      buf.rect(b + 2, y - 19, 2, 1, '#b59bc2');
      buf.rect(b + 1, y - 9, 4, 4, '#bfb0c7');
      drawSpark(b + 1, y - 11);
      return 8;
    }
  }
}

/**
 * Draws the diagonal diamond wine-rack cubbies with tilted jewel bottles in upper wings.
 */
function drawDiamondWineRack(
  buf: PixelBuffer,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  flipRight = false,
): void {
  // Deep twilight plum cubby interior
  buf.rect(rx, ry, rw, rh, '#170f21');

  // Diagonal dusty-violet cubbies with muted wine bottles
  const bottles: { cx: number; cy: number; col: string; hi: string; label: string; neck: string }[] = [
    { cx: rx + 14, cy: ry + 11, col: '#6e284c', hi: '#a85b82', label: '#c4b5c9', neck: '#471a31' },
    { cx: rx + 30, cy: ry + 21, col: '#26544a', hi: '#52877a', label: '#bcc4c2', neck: '#193832' },
    { cx: rx + 46, cy: ry + 10, col: '#7d4d52', hi: '#b38082', label: '#c7b8c4', neck: '#523036' },
    { cx: rx + 14, cy: ry + 27, col: '#572d6e', hi: '#8d61a6', label: '#c0b2cc', neck: '#381c4a' },
    { cx: rx + 44, cy: ry + 26, col: '#6e3b5c', hi: '#a66b91', label: '#c4b4c4', neck: '#47233b' },
  ];

  // Fill diagonal softly lit dusty-purple cubbies
  for (let y = ry; y < ry + rh; y++) {
    for (let x = rx; x < rx + rw; x++) {
      const lx = flipRight ? rx + rw - 1 - (x - rx) : x - rx;
      const ly = y - ry;
      const d1 = (lx + ly) % 24;
      const d2 = (lx - ly + 120) % 24;
      if (d1 < 3 || d2 < 3) {
        // Dark plum wood diamond divider slat
        buf.set(x, y, d1 === 0 || d2 === 0 ? '#422b59' : '#211430');
      } else {
        // Soft muted lavender-plum recessed cubby glow
        const nearEdge = d1 === 3 || d2 === 3 || d1 === 23 || d2 === 23;
        if (nearEdge) {
          buf.set(x, y, '#533770');
        } else if (ly < 12) {
          buf.set(x, y, '#36214d');
        } else {
          buf.set(x, y, '#261638');
        }
      }
    }
  }

  // Draw angled tilted wine bottles nestled inside each diamond slot
  bottles.forEach((b) => {
    const cx = flipRight ? rx + rw - (b.cx - rx) : b.cx;
    const cy = b.cy;
    if (cx < rx + 6 || cx > rx + rw - 6 || cy < ry + 4 || cy > ry + rh - 4) return;
    const dir = flipRight ? -1 : 1;
    // Outer silhouette capsule angled at 45°
    buf.capsule(cx - dir * 5, cy - 5, cx + dir * 3, cy + 3, 2.7, 2.7, '#160d21');
    buf.capsule(cx - dir * 5, cy - 5, cx + dir * 3, cy + 3, 1.9, 1.9, b.col);
    // Soft twilight glass highlight
    buf.line(cx - dir * 5, cy - 6, cx + dir * 2, cy + 1, b.hi);
    // Angled paper label band
    buf.line(cx - dir * 2, cy - 2, cx, cy, b.label);
    // Angled neck pointing down-outward
    buf.line(cx + dir * 3, cy + 3, cx + dir * 6, cy + 6, b.neck);
    buf.set(cx + dir * 6, cy + 6, '#b09ec4');
  });

  // Crisp dark-violet wood border around wine rack
  buf.line(rx, ry, rx + rw - 1, ry, '#39234f');
  buf.line(rx, ry + rh - 1, rx + rw - 1, ry + rh - 1, '#482d63');
  buf.line(rx, ry, rx, ry + rh - 1, '#221433');
  buf.line(rx + rw - 1, ry, rx + rw - 1, ry + rh - 1, '#221433');
}

/**
 * Draws lush cascading pixel-art hanging ivy vines draped over shelf pillars.
 */
function drawHangingIvy(buf: PixelBuffer, startX: number, startY: number, length: number, swaySeed: number): void {
  const leafDark = '#101d1c';
  const leafMid = '#1b3633';
  const leafBright = '#2d544c';
  const leafTip = '#47786b';

  for (let i = 0; i < length; i += 3) {
    const wy = startY + i;
    const wx = Math.round(startX + Math.sin(i * 0.28 + swaySeed) * 2.2);
    // Vine stem
    buf.set(wx, wy, leafDark);
    buf.set(wx, wy + 1, leafDark);
    buf.set(wx, wy + 2, leafMid);

    // Alternating heart/almond pixel leaf clusters
    const side = (Math.floor(i / 3) + Math.round(swaySeed)) % 2 === 0 ? -1 : 1;
    const size = i > length * 0.7 ? 2 : 3;
    const lx = wx + side * (1 + (i % 2));
    const ly = wy + 1;

    buf.rect(lx - 1, ly - 1, size + 1, size, leafDark);
    buf.rect(lx, ly, size - 1, size - 1, leafMid);
    buf.set(lx, ly, leafBright);
    if (size >= 3) buf.set(lx + (side > 0 ? 1 : 0), ly, leafTip);

    // Occasional smaller counter-leaf
    if (i % 6 === 0 && i < length - 4) {
      const rx = wx - side * 2;
      buf.rect(rx - 1, ly + 1, 3, 2, leafDark);
      buf.set(rx, ly + 1, leafMid);
      buf.set(rx, ly + 2, leafBright);
    }
  }
}

/**
 * Draws a soft, low-glare twilight periwinkle & dusty-orchid neon centerpiece (no text/name)
 * featuring a martini glass, muted rose heart, star accent, and gentle neon rail.
 */
function drawNeonSign(buf: PixelBuffer, cx: number, topY: number, time: number): void {
  const pulse = Math.sin(time * 2.2) > -0.9 ? 1 : 0.85;
  const cyanGlow = pulse > 0.9 ? '#4e8ca829' : '#3d6e851c';
  const cyanMid = '#62a4bf';
  const cyanCore = '#9ac8db';

  const pinkGlow = pulse > 0.9 ? '#8f4d7b29' : '#703b601c';
  const pinkMid = '#9e5c8a';
  const pinkCore = '#c997ba';

  const sy = Math.round(topY);

  // Soft wide dusty-violet ambient wash behind emblem
  buf.ellipse(cx, sy + 9, 34, 10, '#5934781f');
  buf.ellipse(cx, sy + 9, 18, 7, cyanGlow);

  // Centerpiece: soft glowing periwinkle-cyan martini glass
  const glass = [
    '.11111111111.',
    '..1.......1..',
    '...1.222.1...',
    '....1...1....',
    '.....1.1.....',
    '......1......',
    '......1......',
    '....11111....',
  ];
  const gx = Math.round(cx - 13);
  const gy = sy + 1;
  // Soft glow pass
  for (let r = 0; r < glass.length; r++) {
    for (let c = 0; c < glass[r].length; c++) {
      const ch = glass[r][c];
      if (ch === '.') continue;
      buf.rect(gx + c * 2 - 1, gy + r * 2 - 1, 4, 4, ch === '2' ? pinkGlow : cyanGlow);
    }
  }
  // Dark tube backing
  for (let r = 0; r < glass.length; r++) {
    for (let c = 0; c < glass[r].length; c++) {
      if (glass[r][c] === '.') continue;
      buf.rect(gx + c * 2 - 1, gy + r * 2 - 1, 3, 3, '#140c1f');
    }
  }
  // Muted glowing tube core
  for (let r = 0; r < glass.length; r++) {
    for (let c = 0; c < glass[r].length; c++) {
      const ch = glass[r][c];
      if (ch === '.') continue;
      const px = gx + c * 2;
      const py = gy + r * 2;
      buf.rect(px, py, 2, 2, ch === '2' ? pinkMid : cyanMid);
      buf.set(px, py, ch === '2' ? pinkCore : cyanCore);
    }
  }
  // Subtle dusty-orchid garnish skewer diagonally from bowl
  buf.line(cx + 2, gy + 4, cx + 8, gy - 1, pinkMid);
  buf.set(cx + 7, gy, pinkCore);

  // Horizontal soft orchid neon underline rail
  const railY = sy + 18;
  buf.rect(cx - 32, railY - 1, 64, 3, pinkGlow);
  buf.line(cx - 30, railY, cx + 30, railY, pinkMid);
  buf.line(cx - 26, railY, cx + 26, railY, pinkCore);

  // Left flanking soft orchid heart
  const hx = cx - 28;
  const hy = sy + 6;
  const heart = [
    '.1.1.',
    '11111',
    '11111',
    '.111.',
    '..1..',
  ];
  for (let r = 0; r < heart.length; r++) {
    for (let c = 0; c < heart[r].length; c++) {
      if (heart[r][c] !== '1') continue;
      buf.rect(hx + c - 1, hy + r - 1, 3, 3, pinkGlow);
    }
  }
  for (let r = 0; r < heart.length; r++) {
    for (let c = 0; c < heart[r].length; c++) {
      if (heart[r][c] !== '1') continue;
      buf.set(hx + c, hy + r, r === 1 && c === 1 ? pinkCore : pinkMid);
    }
  }

  // Right flanking soft periwinkle diamond star
  const sx = cx + 24;
  const stY = sy + 6;
  const star = [
    '..1..',
    '..1..',
    '11211',
    '..1..',
    '..1..',
  ];
  for (let r = 0; r < star.length; r++) {
    for (let c = 0; c < star[r].length; c++) {
      if (star[r][c] === '.') continue;
      buf.rect(sx + c - 1, stY + r - 1, 3, 3, cyanGlow);
    }
  }
  for (let r = 0; r < star.length; r++) {
    for (let c = 0; c < star[r].length; c++) {
      const ch = star[r][c];
      if (ch === '.') continue;
      buf.set(sx + c, stY + r, ch === '2' ? cyanCore : cyanMid);
    }
  }

  // Subtle twilight twinkling specks
  const tw = Math.floor(time * 1.8) % 4;
  if (tw === 0 || tw === 2) {
    buf.set(cx - 19, sy + 4, '#b8cce0');
    buf.set(cx + 18, sy + 13, pinkCore);
  } else {
    buf.set(cx + 18, sy + 4, '#b8cce0');
    buf.set(cx - 19, sy + 13, cyanCore);
  }
}

/**
 * Draws a cozy low-glare dusty-lavender → twilight-violet → deep-plum backlit shelf panel with ordered dithering.
 */
function drawBacklitShelfPanel(
  buf: PixelBuffer,
  x: number,
  y: number,
  w: number,
  h: number,
  mode: 'side' | 'center',
): void {
  for (let py = y; py < y + h; py++) {
    const t = (py - y) / Math.max(1, h - 1);
    for (let px = x; px < x + w; px++) {
      const checker = (px + py) % 2 === 0;
      if (mode === 'center') {
        // Soft dusky lavender alcove bright enough for black cat Kuro to pop without eye strain
        if (t < 0.34) {
          buf.set(px, py, t < 0.16 ? '#664c80' : checker ? '#5e4678' : '#523b6b');
        } else if (t < 0.64) {
          buf.set(px, py, checker ? '#47315e' : '#3b2750');
        } else if (t < 0.86) {
          buf.set(px, py, checker ? '#2e1d40' : '#241633');
        } else {
          buf.set(px, py, '#1b1026');
        }
      } else {
        // Moody late-night plum-violet backlighting for side bottle shelves
        if (t < 0.22) {
          buf.set(px, py, '#563d70');
        } else if (t < 0.44) {
          buf.set(px, py, checker ? '#493261' : '#3d2852');
        } else if (t < 0.7) {
          buf.set(px, py, checker ? '#311f42' : '#261836');
        } else if (t < 0.88) {
          buf.set(px, py, checker ? '#1f132c' : '#190f24');
        } else {
          buf.set(px, py, '#140c1f');
        }
      }
    }
  }
  // Soft muted lavender shelf LED strip along top edge
  buf.line(x, y, x + w - 1, y, mode === 'center' ? '#967ab5' : '#80649e');
}

/**
 * Draws a gently swaying vintage brass pendant lamp hanging from the ceiling,
 * casting a soft golden-lavender halo cone over the midnight lounge.
 */
function drawPendantLampHD(buf: PixelBuffer, anchorX: number, cordLen: number, time: number, phase: number): void {
  const sway = Math.sin(time * 0.85 + phase) * 2.2;
  const lx = Math.round(anchorX + sway);
  const ly = cordLen;

  // Ceiling canopy mount
  buf.rect(anchorX - 4, 0, 9, 3, '#1a1126');
  buf.line(anchorX - 3, 2, anchorX + 3, 2, '#5a4470');
  // Cord
  buf.line(anchorX, 2, lx, ly - 5, '#2b1e3b');
  buf.line(anchorX + 1, 2, lx + 1, ly - 5, '#46335c');

  // Layered translucent light cone casting gentle warm-amber glow downward
  buf.polygon(
    [
      { x: lx - 8, y: ly + 4 },
      { x: lx + 8, y: ly + 4 },
      { x: lx + 36, y: ly + 98 },
      { x: lx - 36, y: ly + 98 },
    ],
    '#f2c87e0e',
  );
  buf.polygon(
    [
      { x: lx - 6, y: ly + 4 },
      { x: lx + 6, y: ly + 4 },
      { x: lx + 22, y: ly + 64 },
      { x: lx - 22, y: ly + 64 },
    ],
    '#ffdf9e12',
  );

  // Brass lamp bell shade
  buf.polygon(
    [
      { x: lx - 3, y: ly - 5 },
      { x: lx + 3, y: ly - 5 },
      { x: lx + 9, y: ly + 4 },
      { x: lx - 9, y: ly + 4 },
    ],
    '#140c1f',
  );
  buf.polygon(
    [
      { x: lx - 2, y: ly - 4 },
      { x: lx + 2, y: ly - 4 },
      { x: lx + 8, y: ly + 3 },
      { x: lx - 8, y: ly + 3 },
    ],
    '#5e4332',
  );
  buf.line(lx - 2, ly - 4, lx - 6, ly + 2, '#a37b4b');
  buf.line(lx - 7, ly + 3, lx + 7, ly + 3, '#d4a657');

  // Soft glowing Edison bulb filament
  const flicker = 0.88 + Math.sin(time * 3.1 + phase) * 0.12;
  const bulbA = Math.round(215 * flicker).toString(16).padStart(2, '0');
  buf.disc(lx, ly + 5, 11, '#ffd98a1a');
  buf.disc(lx, ly + 5, 5, '#ffe8b030');
  buf.rect(lx - 2, ly + 4, 4, 3, `#ffe8b0${bulbA}`);
  buf.set(lx, ly + 5, '#fffdf5');
}

/**
 * Generates crisp pixel-art stage backgrounds.
 * At 256×256, renders the full high-detail muted-purple neon lounge with
 * swaying pendant lamps, glowing neon halo, drifting dust motes, swaying ivy,
 * and balanced y=180 bar counter.
 */
export function renderStageBackdrop(
  width: number,
  height: number,
  mode: BackdropId,
  time = 0,
): PixelBuffer {
  const buf = new PixelBuffer(width, height);

  if (mode === 'transparent') {
    return buf;
  }

  if (mode === 'sage') {
    buf.clear('#bfd0a6');
    return buf;
  }

  if (mode === 'obsidian') {
    buf.clear('#1a1d26');
    const floorH = Math.round(height * 0.16);
    buf.rect(0, height - floorH, width, floorH, '#14171f');
    buf.line(0, height - floorH, width, height - floorH, '#2c3242');
    return buf;
  }

  // ---- TRUE 256px-TALL HIGH-DETAIL WIDESCREEN MIDNIGHT BAR (fills any width edge-to-edge!) ----
  if (height === 256 && width >= 256) {
    const baseW = Math.max(128, Math.ceil(width / 2));
    const base = new PixelBuffer(baseW, 128);
    base.clear('#130c1c');

    const offX = Math.floor((baseW - 128) / 2);
    const colL = offX + 29; // center left pillar
    const colR = offX + 99; // center right pillar
    const centerW = colR - colL; // 70 -> 140px open window for Kuro + Rat!
    const cx = offX + 64;

    // 1. Center Upper Dark Plum Tile Grid Panel + Soft Twilight Neon Emblem
    const gridH = 30;
    base.rect(colL, 0, centerW, gridH, '#170f21');
    for (let gx = colL; gx < colR; gx += 7) {
      base.line(gx, 0, gx, gridH - 1, '#241733');
    }
    for (let gy = 0; gy < gridH; gy += 6) {
      base.line(colL, gy, colR - 1, gy, '#2d1d40');
    }
    drawNeonSign(base, cx, 1, time);

    // 2. Center Soft Lavender-Plum Window Shelf (counter at y=90 -> y=180 in 256px)
    const winTop = 32;
    const winBot = 90;
    drawBacklitShelfPanel(base, colL + 2, winTop, centerW - 4, winBot - winTop, 'center');
    base.line(colL + 1, winTop - 1, colR - 2, winTop - 1, '#856ca3');
    base.line(colL + 1, winTop - 1, colL + 1, winBot, '#654f80');
    base.line(colR - 2, winTop - 1, colR - 2, winBot, '#654f80');

    // Silhouetted ghost bottles across center alcove
    const ghostKinds: Parameters<typeof drawNeonBottle>[3][] = [
      'round', 'tallWine', 'squareDecanter', 'champagne', 'round', 'tallSlim', 'squareDecanter', 'tallWine',
    ];
    let gbx = colL + 4;
    let gi = 0;
    while (gbx < colR - 9 && gi < ghostKinds.length) {
      gbx += drawNeonBottle(base, gbx, winBot - 2, ghostKinds[gi], 'ghost') + 2;
      gi++;
    }
    drawNeonBottle(base, colL + 3, winBot, 'rubyWine', 'bright', false);
    drawNeonBottle(base, colR - 12, winBot, 'amberCarafe', 'bright', false);

    // 3. Continuous Left & Right Wings extending all the way to x=0 and x=baseW
    const midY = 60;
    const botY = 90;
    const bayW = 34;

    const bottleCycleTop: Parameters<typeof drawNeonBottle>[3][] = [
      'round', 'emeraldWine', 'amberCarafe', 'squareDecanter', 'rubyWine', 'frosted', 'champagne', 'tallWine',
    ];
    const bottleCycleBot: Parameters<typeof drawNeonBottle>[3][] = [
      'cobaltGin', 'campari', 'squareDecanter', 'emeraldWine', 'amberCarafe', 'tallWine', 'round', 'rubyWine',
    ];

    const fillShelf = (
      sx: number,
      maxX: number,
      sy: number,
      list: Parameters<typeof drawNeonBottle>[3][],
      rowSeed: number,
    ) => {
      let x = sx;
      let i = 0;
      while (x < maxX - 7) {
        const shim = (i + rowSeed + Math.floor(time * 1.8)) % 6 === 0;
        const kind = list[(i + rowSeed) % list.length];
        x += drawNeonBottle(base, x, sy, kind, 'bright', shim) + 2;
        i++;
      }
    };

    const drawWingBay = (x0: number, x1: number, idx: number, isRight: boolean) => {
      const bw = x1 - x0;
      if (bw <= 2) return;
      // Upper bay: alternate diamond wine rack and plum tiled wall panel
      if (idx % 2 === 0) {
        drawDiamondWineRack(base, x0, 0, bw, 30, isRight);
      } else {
        base.rect(x0, 0, bw, 30, '#170f21');
        for (let gx = x0; gx < x1; gx += 7) {
          base.line(gx, 0, gx, 29, '#241733');
        }
        for (let gy = 0; gy < 30; gy += 6) {
          base.line(x0, gy, x1 - 1, gy, '#2d1d40');
        }
        // Subtle warm mini wall sconce emblem centered in tiled bay
        if (bw >= 20) {
          const mx = Math.floor((x0 + x1) / 2);
          base.ellipse(mx, 14, 7, 6, '#7a4b8c1f');
          base.rect(mx - 2, 11, 5, 6, '#140c1f');
          base.rect(mx - 1, 12, 3, 4, '#b88a56');
          base.set(mx, 13, '#ffe6b0');
        }
      }

      // Two backlit bottle shelves
      drawBacklitShelfPanel(base, x0, 32, bw, midY - 32, 'side');
      drawBacklitShelfPanel(base, x0, midY + 2, bw, botY - midY - 2, 'side');

      fillShelf(x0 + 2, x1 - 1, midY - 1, bottleCycleTop, idx * 2 + (isRight ? 5 : 0));
      fillShelf(x0 + 2, x1 - 1, botY - 1, bottleCycleBot, idx * 3 + (isRight ? 7 : 2));

      // Horizontal shelf planks
      base.rect(x0, 30, bw, 3, '#1a1026');
      base.line(x0, 30, x1 - 1, 30, '#4f356b');
      base.rect(x0, midY - 1, bw, 3, '#180f24');
      base.line(x0, midY - 1, x1 - 1, midY - 1, '#5e407d');
    };

    const drawPillar = (px: number) => {
      base.rect(px, 0, 4, botY, '#20142e');
      base.line(px, 0, px, botY - 1, '#432d5c');
      base.line(px + 3, 0, px + 3, botY - 1, '#110a1a');
    };

    const ivyAnchors: { x: number; len: number; seed: number }[] = [];
    const lampAnchors: { x: number; cord: number; phase: number }[] = [
      { x: offX * 2 + 72, cord: 26, phase: 0.0 },
      { x: offX * 2 + 184, cord: 30, phase: 2.2 },
    ];

    // Inner core left wing (immediately adjacent to center pillar, preserving original 256 look)
    const innerLeftStart = Math.max(0, offX);
    drawWingBay(innerLeftStart, colL - 2, 0, false);
    ivyAnchors.push({ x: colL - 4, len: 44, seed: 0.2 });
    if (offX > 4) {
      let curR = innerLeftStart;
      let bi = 1;
      while (curR > 0) {
        drawPillar(curR - 3);
        const curL = Math.max(0, curR - 3 - bayW);
        drawWingBay(curL, curR - 3, bi, false);
        if (bi % 2 === 1) {
          if (curR - 3 > 10) {
            ivyAnchors.push({ x: curR - 4, len: 34 + (bi % 3) * 6, seed: 2.4 + bi * 1.1 });
          }
          lampAnchors.push({ x: (curL + curR) - 2, cord: 28, phase: bi * 1.7 + 0.9 });
        }
        curR = curL;
        bi++;
      }
    } else {
      ivyAnchors.push({ x: offX + 4, len: 30, seed: 3.1 });
    }

    // Inner core right wing
    const innerRightEnd = Math.min(baseW, offX + 128);
    drawWingBay(colR + 2, innerRightEnd, 0, true);
    ivyAnchors.push({ x: colR + 3, len: 40, seed: 1.7 });
    if (innerRightEnd < baseW - 4) {
      let curL = innerRightEnd;
      let bi = 1;
      while (curL < baseW) {
        drawPillar(curL);
        const curR = Math.min(baseW, curL + 4 + bayW);
        drawWingBay(curL + 4, curR, bi, true);
        if (bi % 2 === 1) {
          if (curL + 6 < baseW - 10) {
            ivyAnchors.push({ x: curL + 5, len: 32 + (bi % 3) * 7, seed: 3.9 + bi * 1.3 });
          }
          lampAnchors.push({ x: curL + curR + 2, cord: 28, phase: bi * 2.1 + 3.1 });
        }
        curL = curR;
        bi++;
      }
    } else {
      ivyAnchors.push({ x: offX + 123, len: 34, seed: 4.4 });
    }

    // Core framing pillars & center upper transom beam
    drawPillar(colL - 3);
    drawPillar(colR);
    base.rect(colL - 2, 29, centerW + 4, 3, '#20142e');
    base.line(colL, 29, colR - 1, 29, '#4f3669');

    // Gently swaying hanging ivy vines across entire wide lounge
    const sway1 = Math.sin(time * 0.85) * 0.28;
    const sway2 = Math.sin(time * 0.78 + 1.8) * 0.28;
    ivyAnchors.forEach((a, i) => {
      drawHangingIvy(base, a.x, 1, a.len, a.seed + (i % 2 === 0 ? sway1 : sway2));
    });

    // Shadow backdrop below bar line
    base.rect(0, 90, baseW, 38, '#120b1c');

    // Upscale cleanly via EPX to native width×256!
    const up = base.upscale2x();
    const hd = up.width === width ? up : new PixelBuffer(width, 256);
    if (up.width !== width) {
      hd.blit(up, 0, 0);
    }

    // ---- NATIVE 256px HD ATMOSPHERE & MICRO-DETAIL PASS ----
    const hdOff = offX * 2;
    const neonPulse = 0.75 + Math.sin(time * 2.2) * 0.25;
    const neonA = Math.round(28 * neonPulse).toString(16).padStart(2, '0');
    hd.ellipse(hdOff + 128, 30, 56, 20, `#c978d4${neonA}`);
    hd.ellipse(hdOff + 128, 30, 34, 12, `#78c7eb${neonA}`);

    // Subtle horizontal backlit window louver lines & glass gleam on center alcove
    for (let wy = 70; wy < 176; wy += 12) {
      hd.line(hdOff + 62, wy, hdOff + 193, wy, '#ffffff07');
    }
    hd.line(hdOff + 68, 66, hdOff + 98, 174, '#f0e6ff0c');
    hd.line(hdOff + 106, 66, hdOff + 136, 174, '#f0e6ff08');

    // Fine shimmering sparkles distributed across all shelf bottles
    const numGlints = Math.max(10, Math.floor(width / 18));
    for (let idx = 0; idx < numGlints; idx++) {
      const gx = 10 + ((idx * 37) % Math.max(1, width - 20));
      if (gx > hdOff + 60 && gx < hdOff + 196) continue;
      const gy = idx % 2 === 0 ? 94 + (idx % 5) * 3 : 148 + (idx % 4) * 3;
      const tw = Math.sin(time * 2.6 + idx * 1.9);
      if (tw > 0.55) {
        const bright = tw > 0.85;
        hd.set(gx, gy, bright ? '#fff8e8' : '#d9c4f0');
        if (bright) {
          hd.set(gx - 1, gy, '#e6d4fa88');
          hd.set(gx + 1, gy, '#e6d4fa88');
          hd.set(gx, gy - 1, '#e6d4fa88');
          hd.set(gx, gy + 1, '#e6d4fa88');
        }
      }
    }

    // Gently swaying brass hanging pendant lamps across the entire lounge width
    lampAnchors.forEach((l) => {
      if (l.x > 16 && l.x < width - 16) {
        drawPendantLampHD(hd, l.x, l.cord, time, l.phase);
      }
    });

    // Subtle warm drifting twilight dust motes spanning the full widescreen bar
    const moteCount = Math.max(16, Math.floor(width / 14));
    for (let i = 0; i < moteCount; i++) {
      const mx = (i * 29 + time * (2.4 + (i % 3) * 0.9)) % width;
      const my = 68 + ((i * 19 + Math.sin(time * 0.9 + i * 1.3) * 14 + 120) % 104);
      const alpha = 0.22 + 0.45 * Math.max(0, Math.sin(time * 1.8 + i * 2.1));
      const aHex = Math.round(alpha * 255).toString(16).padStart(2, '0');
      hd.set(Math.round(mx), Math.round(my), i % 3 === 0 ? `#ffe6ad${aHex}` : `#e8d8ff${aHex}`);
    }

    return hd;
  }

  // ---- LEGACY 128px-HEIGHT COZY MUTED-PURPLE LOUNGE ----
  buf.clear('#130c1c');

  const isWide = width >= 180;
  const colL = isWide ? Math.floor(width * 0.27) : 0;
  const colR = isWide ? Math.floor(width * 0.73) : width;
  const centerW = colR - colL;
  const cx = Math.floor(width / 2);

  // 1. Center Upper Dark Plum Tile Grid Panel + Soft Twilight Neon Emblem (no text)
  const gridTop = 0;
  const gridH = 30;
  buf.rect(colL, gridTop, centerW, gridH, '#170f21');
  for (let gx = colL; gx < colR; gx += 7) {
    buf.line(gx, gridTop, gx, gridH - 1, '#241733');
  }
  for (let gy = gridTop; gy < gridH; gy += 6) {
    buf.line(colL, gy, colR - 1, gy, '#2d1d40');
  }
  drawNeonSign(buf, cx, 1, time);

  // 2. Center Soft Lavender-Plum Window Shelf (balanced down to waist-height counter at y=90)
  const winTop = 32;
  const winBot = 90;
  drawBacklitShelfPanel(buf, colL + 2, winTop, centerW - 4, winBot - winTop, 'center');
  buf.line(colL + 1, winTop - 1, colR - 2, winTop - 1, '#856ca3');
  buf.line(colL + 1, winTop - 1, colL + 1, winBot, '#654f80');
  buf.line(colR - 2, winTop - 1, colR - 2, winBot, '#654f80');

  const ghostKinds: Parameters<typeof drawNeonBottle>[3][] = [
    'round', 'tallWine', 'squareDecanter', 'champagne', 'round', 'tallSlim', 'squareDecanter', 'tallWine', 'round',
  ];
  let gbx = colL + 6;
  let gi = 0;
  while (gbx < colR - 10 && gi < ghostKinds.length) {
    gbx += drawNeonBottle(buf, gbx, winBot - 2, ghostKinds[gi], 'ghost') + 2;
    gi++;
  }
  drawNeonBottle(buf, colL + 5, winBot, 'squareDecanter', 'bright', false);
  drawNeonBottle(buf, colL + 16, winBot, 'rubyWine', 'bright', false);
  drawNeonBottle(buf, colR - 24, winBot, 'cobaltGin', 'bright', false);
  drawNeonBottle(buf, colR - 13, winBot, 'amberCarafe', 'bright', false);

  if (isWide) {
    drawDiamondWineRack(buf, 0, 0, colL - 2, 30, false);
    drawDiamondWineRack(buf, colR + 2, 0, width - colR - 2, 30, true);

    const midY = 60;
    const botY = 90;

    drawBacklitShelfPanel(buf, 0, 32, colL - 2, midY - 32, 'side');
    drawBacklitShelfPanel(buf, 0, midY + 2, colL - 2, botY - midY - 2, 'side');
    drawBacklitShelfPanel(buf, colR + 2, 32, width - colR - 2, midY - 32, 'side');
    drawBacklitShelfPanel(buf, colR + 2, midY + 2, width - colR - 2, botY - midY - 2, 'side');

    const leftTop: Parameters<typeof drawNeonBottle>[3][] = ['round', 'emeraldWine', 'amberCarafe', 'squareDecanter', 'rubyWine', 'frosted'];
    const leftBot: Parameters<typeof drawNeonBottle>[3][] = ['tallWine', 'cobaltGin', 'campari', 'round', 'amberCarafe', 'squareDecanter'];
    const rightTop: Parameters<typeof drawNeonBottle>[3][] = ['squareDecanter', 'rubyWine', 'round', 'frosted', 'emeraldWine', 'amberCarafe'];
    const rightBot: Parameters<typeof drawNeonBottle>[3][] = ['cobaltGin', 'campari', 'round', 'emeraldWine', 'amberCarafe', 'tallWine'];

    const fillShelf = (
      sx: number,
      maxX: number,
      sy: number,
      list: Parameters<typeof drawNeonBottle>[3][],
      rowSeed: number,
    ) => {
      let x = sx;
      let i = 0;
      while (x < maxX - 8 && i < list.length) {
        const shim = (i + rowSeed + Math.floor(time * 1.6)) % 8 === 0;
        x += drawNeonBottle(buf, x, sy, list[i], 'bright', shim) + 2;
        i++;
      }
    };

    fillShelf(2, colL - 4, midY - 1, leftTop, 0);
    fillShelf(2, colL - 4, botY - 1, leftBot, 3);
    fillShelf(colR + 4, width - 3, midY - 1, rightTop, 5);
    fillShelf(colR + 4, width - 3, botY - 1, rightBot, 7);

    buf.rect(0, 30, colL - 1, 3, '#1a1026');
    buf.line(0, 30, colL - 2, 30, '#4f356b');
    buf.rect(colR + 1, 30, width - colR - 1, 3, '#1a1026');
    buf.line(colR + 2, 30, width - 1, 30, '#4f356b');

    buf.rect(0, midY - 1, colL - 1, 3, '#180f24');
    buf.line(0, midY - 1, colL - 2, midY - 1, '#5e407d');
    buf.rect(colR + 1, midY - 1, width - colR - 1, 3, '#180f24');
    buf.line(colR + 2, midY - 1, width - 1, midY - 1, '#5e407d');

    [colL - 3, colR].forEach((px) => {
      buf.rect(px, 0, 4, botY, '#20142e');
      buf.line(px, 0, px, botY - 1, '#432d5c');
      buf.line(px + 3, 0, px + 3, botY - 1, '#110a1a');
    });

    buf.rect(colL - 2, 29, centerW + 4, 3, '#20142e');
    buf.line(colL, 29, colR - 1, 29, '#4f3669');

    drawHangingIvy(buf, colL - 5, 1, 44, 0.2);
    drawHangingIvy(buf, colR + 4, 1, 40, 1.7);
    drawHangingIvy(buf, 5, 1, 31, 3.1);
    drawHangingIvy(buf, width - 6, 1, 35, 4.4);
  }

  buf.rect(0, 90, width, height - 90, '#120b1c');

  return buf;
}

export interface BarstoolState {
  index?: number; // default 1 (stool #2 at x=70)
  spinAngle?: number; // radians; matches mouse yaw (0 = facing viewer, PI = facing bar)
  wobbleY?: number; // vertical cushion press/bounce in pixels
  tiltX?: number; // subtle horizontal jolt during struggle
  showBackrest?: boolean; // draw low curved swivel backrest that rotates with the seat
}

/**
 * Draws a single curved velvet-plum swivel barstool with rotating stitch seams,
 * brass rivets, rotating swivel collar notches, and optional low curved backrest.
 */
export function drawBarstool(
  buf: PixelBuffer,
  sx: number,
  sy: number,
  height: number,
  state?: BarstoolState,
  pass: 'full' | 'base' | 'front' = 'full',
): void {
  const angle = state?.spinAngle ?? 0;
  const wy = Math.round(state?.wobbleY ?? 0);
  const tx = Math.round(state?.tiltX ?? 0);
  const showBackrest = state?.showBackrest ?? false;

  const cx = sx + tx;
  const cy = sy + wy;

  // Backrest sits opposite the seat facing direction (behind whoever sits on it)
  const backAngle = angle + Math.PI;
  const backCos = Math.cos(backAngle); // > 0 = viewer/front side, < 0 = bar/back side
  const backSin = Math.sin(backAngle); // > 0 = right side, < 0 = left side

  const drawBackrestLip = () => {
    if (!showBackrest) return;
    // Smooth elliptical arc position hugging the cushion rim
    const bx = cx + backSin * 9.5;
    const by = cy + 3 + backCos * 2.2;
    const w = 5.5 + Math.abs(backCos) * 4.5;
    const topY = by - 4;
    const isFrontSide = backCos > 0;

    // Subtle dark outer silhouette + curved velvet-plum mini backrest lip
    buf.ellipse(bx, topY + 2, w + 1, 3.0, '#100817');
    buf.ellipse(bx, topY + 1.5, w, 2.3, isFrontSide ? '#2b1838' : '#3d2452');
    // Curved chrome/lilac top piping highlight
    buf.line(bx - w + 1.5, topY + 0.5, bx + w - 1.5, topY + 0.5, isFrontSide ? '#5c4173' : '#7e6296');
    buf.line(bx - w + 2.5, topY + 2.5, bx + w - 2.5, topY + 2.5, '#20122b');
    // Tiny brass clasp rivet on backrest center
    if (Math.abs(backCos) > 0.25) {
      buf.set(Math.round(bx), Math.round(topY + 2), isFrontSide ? '#b58d52' : '#d4a657');
    }
  };

  if (pass === 'front') {
    if (showBackrest && backCos > 0.1) {
      drawBackrestLip();
    }
    return;
  }

  // Pedestal base stays grounded (no wobble on lower shaft)
  buf.rect(sx - 2, sy + 12, 5, Math.max(0, height - (sy + 12)), '#120a1a');
  buf.line(sx - 1, sy + 12, sx - 1, height - 1, '#3d2a4d');
  buf.line(sx + 1, sy + 12, sx + 1, height - 1, '#241630');

  // Swivel bearing collar under cushion (rotating highlight notches show spin!)
  buf.ellipse(sx, sy + 11, 8, 2.2, '#271736');
  for (let k = 0; k < 4; k++) {
    const a = angle + (k * Math.PI) / 2;
    if (Math.cos(a) > -0.15) {
      const nx = Math.round(sx + Math.sin(a) * 6.5);
      buf.set(nx, sy + 11, Math.cos(a) > 0.4 ? '#8a729e' : '#533e66');
    }
  }

  // Back-side backrest lip (drawn behind the seated character)
  if (showBackrest && (pass === 'full' || backCos <= 0.1)) {
    drawBackrestLip();
  }

  // Cushion outer rim & rounded velvet-plum seat body
  buf.ellipse(cx, cy + 6, 13, 5.5, '#100817');
  buf.ellipse(cx, cy + 5, 12, 4.6, '#321e42');
  buf.rect(cx - 11, cy + 2, 22, 3, '#321e42');
  buf.line(cx - 10, cy + 1, cx + 10, cy + 1, '#100817');

  // Rotating highlight arc across cushion top edge
  const hiCenter = cx + Math.sin(angle) * 3.5;
  buf.line(cx - 9, cy + 2, cx + 9, cy + 2, '#644a7a');
  buf.line(
    Math.max(cx - 9, Math.round(hiCenter - 5)),
    cy + 3,
    Math.min(cx + 9, Math.round(hiCenter + 3)),
    cy + 3,
    '#8e70a8',
  );
  buf.line(cx - 9, cy + 9, cx + 9, cy + 9, '#21132e');

  // Rotating tufted cushion seams & brass welt studs (makes swivel spin crystal clear!)
  for (let k = 0; k < 4; k++) {
    const a = angle + (k * Math.PI) / 2;
    const c = Math.cos(a); // front visibility
    if (c > -0.1) {
      const seamX = Math.round(cx + Math.sin(a) * 11.2);
      buf.line(seamX, cy + 3, seamX, cy + 8, c > 0.35 ? '#1b0f26' : '#251533');
      // Brass stud rivet near top welt of cushion
      buf.set(seamX, cy + 4, c > 0.5 ? '#d4a657' : '#85653b');
      // Tuft sheen beside front-most seam
      if (c > 0.65) {
        buf.set(seamX - 1, cy + 5, '#59406e');
      }
    }
  }
}

/**
 * Draws the front-facing arc of a rotating stool backrest (blitted AFTER the seated mouse
 * so the low backrest naturally wraps in front when the mouse spins to face Kuro/the bar).
 */
export function renderBarstoolFrontOverlay(
  width: number,
  height: number,
  stoolState?: BarstoolState,
): PixelBuffer {
  if (height === 256 && width >= 256) {
    if (!stoolState || !stoolState.showBackrest) return new PixelBuffer(width, 256);
    const baseW = Math.max(128, Math.ceil(width / 2));
    const offX = Math.floor((baseW - 128) / 2);
    const base = new PixelBuffer(baseW, 128);
    const stoolPositions = [offX + 41, offX + 112];
    const idx = stoolState.index ?? 0;
    const sx = stoolPositions[idx];
    if (sx === undefined) return new PixelBuffer(width, 256);
    drawBarstool(base, sx, 103, 128, stoolState, 'front');
    const up = base.upscale2x();
    if (up.width === width) return up;
    const out = new PixelBuffer(width, 256);
    out.blit(up, 0, 0);
    return out;
  }

  const buf = new PixelBuffer(width, height);
  if (!stoolState || !stoolState.showBackrest) return buf;
  const isWide = width >= 180;
  const stoolPositions = isWide ? [28, 70, width - 70, width - 28] : [20, width - 20];
  const idx = stoolState.index ?? 1;
  const sx = stoolPositions[idx];
  if (sx === undefined) return buf;
  const sy = 90 + 10 + 3; // counterTopY + body offset + stool offset = 103
  drawBarstool(buf, sx, sy, height, stoolState, 'front');
  return buf;
}

/**
 * Draws the balanced waist-height foreground bar counter (y=180 on 256×256, y=90 on legacy)
 * with wood-grain sheen, brass footrail, recessed wainscoting, ice bowl, and velvet swivel stools.
 */
export function renderBarForeground(
  width: number,
  height: number,
  time = 0,
  stoolState?: BarstoolState,
): PixelBuffer {
  // ---- TRUE 256px-TALL HIGH-DETAIL WIDESCREEN FOREGROUND (edge-to-edge!) ----
  if (height === 256 && width >= 256) {
    const baseW = Math.max(128, Math.ceil(width / 2));
    const offX = Math.floor((baseW - 128) / 2);
    const base = new PixelBuffer(baseW, 128);
    const counterTopY = 90;
    const bodyY = counterTopY + 10;

    // 1. Sleek continuous smoked-plum counter top & balanced rim lip
    base.rect(0, counterTopY, baseW, 3, '#21152e');
    base.line(0, counterTopY, baseW - 1, counterTopY, '#4d3566');
    base.line(0, counterTopY + 1, baseW - 1, counterTopY + 1, '#2f1f40');

    base.rect(0, counterTopY + 3, baseW, 7, '#271b33');
    base.line(0, counterTopY + 3, baseW - 1, counterTopY + 3, '#4f3b61');
    base.line(0, counterTopY + 4, baseW - 1, counterTopY + 4, '#6d5780');
    base.line(0, counterTopY + 5, baseW - 1, counterTopY + 5, '#806994');
    base.line(0, counterTopY + 6, baseW - 1, counterTopY + 6, '#634f75');
    base.line(0, counterTopY + 7, baseW - 1, counterTopY + 7, '#463657');
    base.line(0, counterTopY + 8, baseW - 1, counterTopY + 8, '#2f213d');
    base.line(0, counterTopY + 9, baseW - 1, counterTopY + 9, '#150c1f');

    // 2. Deep velvet-grape bar front paneling & under-bar LED strip across full width
    base.rect(0, bodyY, baseW, 128 - bodyY, '#180f24');
    base.line(0, bodyY, baseW - 1, bodyY, '#856199');
    base.line(0, bodyY + 1, baseW - 1, bodyY + 1, '#4f3261');
    base.line(0, bodyY + 2, baseW - 1, bodyY + 2, '#2d1b3b');
    base.line(0, bodyY + 3, baseW - 1, bodyY + 3, '#20132b');

    for (let px = (offX % 22); px < baseW; px += 22) {
      base.line(px, bodyY + 4, px, 127, '#10091a');
      base.line(px + 1, bodyY + 4, px + 1, 127, '#241733');
    }

    // 3. Core left counter: chilled wine bucket clear of Kuro
    const ix = offX + 4;
    const iy = counterTopY + 1;
    base.capsule(ix + 6, iy - 3, ix + 2, iy - 10, 2.0, 1.5, '#170f21');
    base.capsule(ix + 6, iy - 3, ix + 2, iy - 10, 1.3, 0.9, '#523440');
    base.line(ix + 5, iy - 5, ix + 2, iy - 10, '#a88fa8');
    base.capsule(ix + 11, iy - 3, ix + 11, iy - 11, 2.1, 1.4, '#142624');
    base.capsule(ix + 11, iy - 3, ix + 11, iy - 11, 1.4, 0.9, '#244d43');
    base.line(ix + 11, iy - 6, ix + 11, iy - 11, '#9c8656');
    base.polygon(
      [
        { x: ix, y: iy - 4 },
        { x: ix + 18, y: iy - 4 },
        { x: ix + 15, y: iy + 3 },
        { x: ix + 3, y: iy + 3 },
      ],
      '#1e1429',
    );
    base.polygon(
      [
        { x: ix + 1, y: iy - 3 },
        { x: ix + 17, y: iy - 3 },
        { x: ix + 14, y: iy + 2 },
        { x: ix + 4, y: iy + 2 },
      ],
      '#403252',
    );
    base.line(ix + 1, iy - 4, ix + 17, iy - 4, '#837099');

    // Core right counter: cocktail coupe & bottle tucked cleanly beside the rat bartender
    const gx = offX + 108;
    const gy = counterTopY + 1;
    base.rect(gx - 2, gy + 1, 9, 1, '#180f24');
    base.line(gx, gy, gx + 4, gy, '#9486a3');
    base.line(gx + 2, gy, gx + 2, gy - 6, '#aba0b8');
    base.rect(gx - 1, gy - 10, 7, 4, '#321a3d');
    base.rect(gx, gy - 9, 5, 3, '#baa8cc');
    base.rect(gx, gy - 8, 5, 2, '#8f3056');
    base.line(gx - 1, gy - 10, gx + 5, gy - 10, '#c4b3d4');
    drawNeonBottle(base, offX + 118, gy + 1, 'round', 'bright', false);

    // Authentic low-profile bar counter props placed cleanly clear of Kuro & the rat bartender!
    // Tiny flat coaster + folded cocktail napkin resting on counter between Kuro & rat (never blocks anyone)
    const drawCoasterNapkin = (nx: number) => {
      base.rect(nx, gy, 7, 1, '#5e3d28'); // cork coaster
      base.line(nx + 1, gy - 1, nx + 5, gy - 1, '#ded4c3'); // neat folded cocktail napkin
    };
    drawCoasterNapkin(offX + 71);

    const drawTealight = (tx: number) => {
      base.rect(tx - 2, gy - 2, 5, 3, '#1a1026');
      base.rect(tx - 1, gy - 1, 3, 2, '#4a325c');
      base.set(tx, gy - 3, '#ffcf75');
      base.set(tx, gy - 4, '#fff2c2');
      base.ellipse(tx, gy - 3, 4, 3, '#ffd27a24');
    };
    const drawWingCoupe = (cx: number) => {
      base.rect(cx - 2, gy + 1, 7, 1, '#180f24');
      base.line(cx + 1, gy, cx + 1, gy - 5, '#9b8eab');
      base.rect(cx - 1, gy - 9, 5, 3, '#321a3d');
      base.rect(cx, gy - 8, 3, 2, '#a84c72');
      base.line(cx - 1, gy - 9, cx + 3, gy - 9, '#c4b3d4');
    };
    // Chrome Boston cocktail shaker + brass double jigger
    const drawCocktailShaker = (sx: number) => {
      base.rect(sx, gy - 10, 7, 12, '#170f21');
      base.rect(sx + 1, gy - 9, 5, 10, '#78849e');
      base.line(sx + 1, gy - 9, sx + 1, gy, '#cbd6e8'); // polished chrome edge
      base.line(sx + 5, gy - 9, sx + 5, gy, '#485066');
      base.rect(sx + 2, gy - 12, 3, 2, '#170f21');
      base.rect(sx + 2, gy - 11, 3, 1, '#b8c4d9');
      // Tiny brass jigger beside shaker
      const jx = sx + 9;
      base.rect(jx, gy - 5, 4, 6, '#170f21');
      base.line(jx + 1, gy - 4, jx + 2, gy - 4, '#d4a657');
      base.set(jx + 1, gy - 2, '#9c7333');
      base.set(jx + 2, gy - 2, '#e3be78');
      base.line(jx + 1, gy, jx + 2, gy, '#c49647');
    };
    // Lowball whiskey rocks glass on coaster with ice cube
    const drawWhiskeyRocks = (wx: number) => {
      base.rect(wx - 1, gy + 1, 7, 1, '#4f3322'); // cork coaster
      base.rect(wx, gy - 4, 5, 5, '#170f21');
      base.rect(wx + 1, gy - 3, 3, 3, '#c47d3b'); // warm amber bourbon
      base.set(wx + 1, gy - 3, '#e8eef5'); // clear ice cube
      base.line(wx + 1, gy - 4, wx + 3, gy - 4, '#d9e3f0'); // glass rim
    };
    // Low-profile garnish caddy with lime wedge & olives
    const drawGarnishTray = (cx: number) => {
      base.rect(cx, gy - 2, 12, 4, '#170f21');
      base.rect(cx + 1, gy - 1, 10, 2, '#3d334d');
      base.line(cx + 1, gy - 1, cx + 10, gy - 1, '#7a708c');
      // Lime wedge + orange twist + olive
      base.rect(cx + 2, gy - 3, 3, 2, '#6ec45e');
      base.set(cx + 3, gy - 3, '#b5f09e');
      base.rect(cx + 6, gy - 3, 2, 2, '#e3963e');
      base.set(cx + 9, gy - 2, '#9c324a'); // cocktail cherry
    };
    // Sleek black bar napkin caddy & coaster stack
    const drawNapkinCaddy = (nx: number) => {
      base.rect(nx, gy - 5, 9, 7, '#170f21');
      base.rect(nx + 1, gy - 4, 7, 5, '#2b2038');
      base.rect(nx + 2, gy - 4, 5, 2, '#ded4c3'); // tucked white napkins
      base.line(nx + 2, gy - 1, nx + 6, gy - 1, '#b58d52'); // brass trim bar
    };
    // Compact chalkboard specials tent sign
    const drawBarMenuCard = (mx: number) => {
      base.polygon(
        [
          { x: mx, y: gy + 1 },
          { x: mx + 2, y: gy - 7 },
          { x: mx + 9, y: gy - 7 },
          { x: mx + 11, y: gy + 1 },
        ],
        '#170f21',
      );
      base.rect(mx + 2, gy - 6, 7, 6, '#232933');
      base.line(mx + 3, gy - 5, mx + 7, gy - 5, '#e8d8ff');
      base.line(mx + 3, gy - 3, mx + 6, gy - 3, '#d4a657');
      base.line(mx + 3, gy - 1, mx + 8, gy - 1, '#9fb0c7');
    };
    // Classic brass draft beer tap tower (tucked on outer wings so never blocks characters!)
    const drawBeerTap = (bx: number) => {
      // Drip tray
      base.rect(bx - 5, gy, 13, 2, '#170f21');
      base.line(bx - 4, gy, bx + 6, gy, '#8a96ad');
      // Curved brass column
      base.rect(bx, gy - 15, 5, 16, '#170f21');
      base.rect(bx + 1, gy - 14, 3, 14, '#a67f3d');
      base.line(bx + 1, gy - 14, bx + 1, gy - 1, '#e8c87d');
      // Top T-handle + tap handle knob
      base.rect(bx - 2, gy - 16, 9, 2, '#170f21');
      base.line(bx - 1, gy - 15, bx + 5, gy - 15, '#d4a657');
      base.rect(bx + 2, gy - 20, 2, 4, '#6e233b'); // dark burgundy tap knob
      base.set(bx + 2, gy - 20, '#b54d6e');
      // Spigot spout pointing slightly down-left toward drip tray
      base.line(bx - 2, gy - 10, bx, gy - 10, '#c4cad9');
      base.set(bx - 2, gy - 9, '#8a96ad');
    };

    // Place curated authentic bar vignettes along the LEFT wing
    const leftProps = [
      (x: number) => drawCocktailShaker(x - 6),
      (x: number) => drawGarnishTray(x - 6),
      (x: number) => drawBeerTap(x),
      (x: number) => drawBarMenuCard(x - 5),
    ];
    let lIdx = 0;
    for (let wx = offX - 24; wx > 12; wx -= 42) {
      leftProps[lIdx % leftProps.length](wx);
      if (wx - 18 > 8 && lIdx % 2 === 0) drawTealight(wx - 18);
      else if (wx - 18 > 8) drawWhiskeyRocks(wx - 20);
      lIdx++;
    }

    // Place curated authentic bar vignettes along the RIGHT wing
    const rightProps = [
      (x: number) => drawNapkinCaddy(x - 4),
      (x: number) => drawBarMenuCard(x - 5),
      (x: number) => drawBeerTap(x),
      (x: number) => drawCocktailShaker(x - 6),
    ];
    let rIdx = 0;
    for (let wx = offX + 144; wx < baseW - 12; wx += 42) {
      rightProps[rIdx % rightProps.length](wx);
      if (wx + 17 < baseW - 8 && rIdx % 2 === 0) drawWhiskeyRocks(wx + 16);
      else if (wx + 17 < baseW - 8) drawTealight(wx + 17);
      if (wx + 27 < baseW - 8 && rIdx % 3 === 1) drawWingCoupe(wx + 26);
      rIdx++;
    }

    // 4. Velvet-plum swivel stools: core Kuro #0 at offX+41, accent #1 at offX+112, plus wing stools!
    const stoolPositions: { x: number; isCore: boolean; coreIdx: number }[] = [
      { x: offX + 41, isCore: true, coreIdx: 0 },
      { x: offX + 112, isCore: true, coreIdx: 1 },
    ];
    for (let lx = offX - 3; lx > 10; lx -= 44) {
      stoolPositions.push({ x: lx, isCore: false, coreIdx: -1 });
    }
    for (let rx = offX + 156; rx < baseW - 10; rx += 44) {
      stoolPositions.push({ x: rx, isCore: false, coreIdx: -1 });
    }

    const targetIdx = stoolState?.index ?? 0;
    stoolPositions.forEach((sp, i) => {
      const sy = bodyY + 3;
      if (sp.isCore && sp.coreIdx === targetIdx && stoolState) {
        drawBarstool(base, sp.x, sy, 128, stoolState, 'base');
      } else {
        drawBarstool(base, sp.x, sy, 128, { showBackrest: true, spinAngle: (i % 2 === 0 ? -0.25 : 0.2) }, 'full');
      }
    });

    // Upscale cleanly via EPX to native width×256!
    const up = base.upscale2x();
    const hd = up.width === width ? up : new PixelBuffer(width, 256);
    if (up.width !== width) {
      hd.blit(up, 0, 0);
    }

    // ---- NATIVE 256px HD COUNTER DETAILS ----
    const hdOff = offX * 2;
    for (let x = 8; x < width - 8; x += 26) {
      hd.line(x, 180, Math.min(width - 2, x + 14), 180, '#a389bf55');
    }
    hd.line(0, 190, width - 1, 190, '#c4b0d966');

    // Continuous glowing pulse along under-bar LED strip
    const ledPulse = 0.65 + Math.sin(time * 1.9) * 0.35;
    const ledA = Math.round(95 * ledPulse).toString(16).padStart(2, '0');
    hd.line(0, 200, width - 1, 200, `#d9b5f2${ledA}`);
    hd.line(0, 202, width - 1, 202, `#a374c7${Math.round(50 * ledPulse).toString(16).padStart(2, '0')}`);

    // Continuous warm antique-brass footrail running end-to-end across the bar front
    hd.rect(0, 240, width, 3, '#120a1a');
    hd.line(0, 240, width - 1, 240, '#d4a657aa');
    hd.line(0, 241, width - 1, 241, '#8c6a32');
    const sheenX = Math.floor(((time * 28) % Math.max(20, width - 14)));
    hd.line(sheenX, 240, sheenX + 12, 240, '#fff0bd');

    // Crisp cocktail glass twinkle right beside the rat bartender
    if (Math.sin(time * 2.8) > 0.25) {
      const twX = hdOff + 217;
      hd.set(twX, 165, '#ffffff');
      hd.set(twX - 1, 165, '#e8d8ff88');
      hd.set(twX + 1, 165, '#e8d8ff88');
      hd.set(twX, 164, '#e8d8ff88');
      hd.set(twX, 166, '#e8d8ff88');
    }

    return hd;
  }

  const buf = new PixelBuffer(width, height);
  const counterTopY = 90;
  const isWide = width >= 180;

  // 1. Sleek smoked-plum bar counter top
  buf.rect(0, counterTopY, width, 3, '#21152e');
  buf.line(0, counterTopY, width, counterTopY, '#4d3566');
  buf.line(0, counterTopY + 1, width, counterTopY + 1, '#2f1f40');

  // Front overhang bar lip (7px tall balanced rim with soft muted lilac-silver sheen)
  buf.rect(0, counterTopY + 3, width, 7, '#271b33');
  buf.line(0, counterTopY + 3, width, counterTopY + 3, '#4f3b61');
  buf.line(0, counterTopY + 4, width, counterTopY + 4, '#6d5780');
  buf.line(0, counterTopY + 5, width, counterTopY + 5, '#806994');
  buf.line(0, counterTopY + 6, width, counterTopY + 6, '#634f75');
  buf.line(0, counterTopY + 7, width, counterTopY + 7, '#463657');
  buf.line(0, counterTopY + 8, width, counterTopY + 8, '#2f213d');
  buf.line(0, counterTopY + 9, width, counterTopY + 9, '#150c1f');

  // 2. Deep velvet-grape bar front paneling with gentle muted lilac under-bar LED strip
  const bodyY = counterTopY + 10;
  buf.rect(0, bodyY, width, height - bodyY, '#180f24');
  buf.line(0, bodyY, width, bodyY, '#856199');
  buf.line(0, bodyY + 1, width, bodyY + 1, '#4f3261');
  buf.line(0, bodyY + 2, width, bodyY + 2, '#2d1b3b');
  buf.line(0, bodyY + 3, width, bodyY + 3, '#20132b');

  for (let px = 14; px < width; px += 22) {
    buf.line(px, bodyY + 4, px, height - 1, '#10091a');
    buf.line(px + 1, bodyY + 4, px + 1, height - 1, '#241733');
  }

  // 3. Counter-top props resting solidly on y = counterTopY (flanking Kuro cleanly!)
  if (isWide) {
    // Left counter: Smoked plum-pewter chilled ice bowl holding 3 tilted wine/champagne bottles
    const ix = 16;
    const iy = counterTopY + 1;
    buf.capsule(ix + 10, iy - 3, ix + 3, iy - 11, 2.3, 1.8, '#170f21');
    buf.capsule(ix + 10, iy - 3, ix + 3, iy - 11, 1.5, 1.1, '#523440');
    buf.line(ix + 8, iy - 5, ix + 2, iy - 11, '#a88fa8');
    buf.capsule(ix + 16, iy - 3, ix + 15, iy - 12, 2.5, 1.6, '#142624');
    buf.capsule(ix + 16, iy - 3, ix + 15, iy - 12, 1.7, 1.0, '#244d43');
    buf.line(ix + 15, iy - 6, ix + 15, iy - 12, '#9c8656');
    buf.capsule(ix + 21, iy - 3, ix + 28, iy - 11, 2.3, 1.8, '#1a0f21');
    buf.capsule(ix + 21, iy - 3, ix + 28, iy - 11, 1.5, 1.1, '#5e213e');
    buf.line(ix + 22, iy - 5, ix + 27, iy - 11, '#ab6c8b');
    buf.polygon(
      [
        { x: ix, y: iy - 4 },
        { x: ix + 31, y: iy - 4 },
        { x: ix + 26, y: iy + 3 },
        { x: ix + 5, y: iy + 3 },
      ],
      '#1e1429',
    );
    buf.polygon(
      [
        { x: ix + 2, y: iy - 3 },
        { x: ix + 29, y: iy - 3 },
        { x: ix + 25, y: iy + 2 },
        { x: ix + 6, y: iy + 2 },
      ],
      '#403252',
    );
    buf.line(ix + 1, iy - 4, ix + 30, iy - 4, '#837099');
    buf.line(ix + 5, iy - 2, ix + 12, iy - 2, '#aea0bd');

    buf.rect(ix + 35, iy, 9, 2, '#1a1026');
    buf.line(ix + 35, iy, ix + 43, iy, '#47335c');

    // Right counter: Delicate coupe cocktail glass catching soft lilac highlight + tiny decanter
    const gx = width - 40;
    const gy = counterTopY + 1;
    buf.rect(gx - 2, gy + 1, 9, 1, '#180f24');
    buf.line(gx, gy, gx + 4, gy, '#9486a3');
    buf.line(gx + 2, gy, gx + 2, gy - 6, '#aba0b8');
    buf.rect(gx - 1, gy - 10, 7, 4, '#321a3d');
    buf.rect(gx, gy - 9, 5, 3, '#baa8cc');
    buf.rect(gx, gy - 8, 5, 2, '#8f3056');
    buf.line(gx - 1, gy - 10, gx + 5, gy - 10, '#c4b3d4');
    if (Math.sin(time * 2.4) > 0.25) buf.set(gx, gy - 9, '#cfc0de');

    drawNeonBottle(buf, width - 26, gy + 1, 'round', 'bright', false);
  }

  // 4. Compact curved velvet-plum swivel barstools grounded along bottom foreground
  const stoolPositions = isWide ? [28, 70, width - 70, width - 28] : [20, width - 20];
  const targetIdx = stoolState?.index ?? 1;
  stoolPositions.forEach((sx, idx) => {
    const sy = bodyY + 3;
    if (idx === targetIdx && stoolState) {
      drawBarstool(buf, sx, sy, height, stoolState, 'base');
    } else {
      drawBarstool(buf, sx, sy, height, { showBackrest: true, spinAngle: 0 }, 'full');
    }
  });

  buf.rect(0, 0, 2, height, '#0c0712');
  buf.rect(width - 2, 0, 2, height, '#0c0712');

  return buf;
}
