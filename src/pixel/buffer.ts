/**
 * Pure integer pixel-art raster buffer using packed 32-bit RGBA colors.
 * Supports layered drawing with selective 4-connected outlines so overlapping
 * limbs, clothing, tail, and props separate cleanly like hand-crafted sprites.
 */

const hexCache = new Map<string, number>();

export function hexToU32(hex: string): number {
  const cached = hexCache.get(hex);
  if (cached !== undefined) return cached;

  let clean = hex.startsWith('#') ? hex.slice(1) : hex;
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  const r = parseInt(clean.slice(0, 2), 16) & 0xff;
  const g = parseInt(clean.slice(2, 4), 16) & 0xff;
  const b = parseInt(clean.slice(4, 6), 16) & 0xff;
  const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) & 0xff : 0xff;

  // Little-endian ABGR layout matching ImageData Uint32Array view
  const packed = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  hexCache.set(hex, packed);
  return packed;
}

export function u32ToRgba(u32: number): [number, number, number, number] {
  return [
    u32 & 0xff,
    (u32 >>> 8) & 0xff,
    (u32 >>> 16) & 0xff,
    (u32 >>> 24) & 0xff,
  ];
}

export function alphaHex(hex: string, alpha: number): string {
  const clean = hex.startsWith('#') ? hex.slice(1, 7) : hex.slice(0, 6);
  const a = Math.max(0, Math.min(255, Math.round(alpha * 255)))
    .toString(16)
    .padStart(2, '0');
  return `#${clean}${a}`;
}

export interface Point {
  x: number;
  y: number;
}

export class PixelBuffer {
  readonly width: number;
  readonly height: number;
  readonly data: Uint32Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Uint32Array(width * height);
  }

  clear(fill?: string | number): void {
    if (fill === undefined) {
      this.data.fill(0);
      return;
    }
    const c = typeof fill === 'string' ? hexToU32(fill) : fill >>> 0;
    this.data.fill(c);
  }

  clone(): PixelBuffer {
    const copy = new PixelBuffer(this.width, this.height);
    copy.data.set(this.data);
    return copy;
  }

  private resolve(color: string | number): number {
    return typeof color === 'string' ? hexToU32(color) : color >>> 0;
  }

  inBounds(x: number, y: number): boolean {
    const xi = Math.round(x);
    const yi = Math.round(y);
    return xi >= 0 && yi >= 0 && xi < this.width && yi < this.height;
  }

  set(x: number, y: number, color: string | number): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.width || yi >= this.height) return;
    const c = this.resolve(color);
    const a = (c >>> 24) & 0xff;
    if (a === 0) return;
    const idx = yi * this.width + xi;
    if (a === 255 || this.data[idx] === 0) {
      this.data[idx] = c;
      return;
    }
    // Simple crisp alpha composite over existing pixel
    const dst = this.data[idx];
    const sr = c & 0xff;
    const sg = (c >>> 8) & 0xff;
    const sb = (c >>> 16) & 0xff;
    const dr = dst & 0xff;
    const dg = (dst >>> 8) & 0xff;
    const db = (dst >>> 16) & 0xff;
    const da = (dst >>> 24) & 0xff;
    const sa = a / 255;
    const inv = 1 - sa;
    const oa = Math.min(255, Math.round(a + da * inv));
    const or = Math.round(sr * sa + dr * inv);
    const og = Math.round(sg * sa + dg * inv);
    const ob = Math.round(sb * sa + db * inv);
    this.data[idx] = ((oa << 24) | (ob << 16) | (og << 8) | or) >>> 0;
  }

  get(x: number, y: number): number {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.width || yi >= this.height) return 0;
    return this.data[yi * this.width + xi];
  }

  erase(x: number, y: number): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.width || yi >= this.height) return;
    this.data[yi * this.width + xi] = 0;
  }

  rect(x: number, y: number, w: number, h: number, color: string | number): void {
    const c = this.resolve(color);
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = x0 + Math.round(w);
    const y1 = y0 + Math.round(h);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.set(px, py, c);
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string | number): void {
    const c = this.resolve(color);
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;

    while (true) {
      this.set(ix0, iy0, c);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  disc(cx: number, cy: number, r: number, color: string | number): void {
    const c = this.resolve(color);
    const ri = Math.max(0, Math.round(r));
    if (ri === 0) {
      this.set(cx, cy, c);
      return;
    }
    const rSq = r * r + r * 0.25;
    const x0 = Math.floor(cx - r - 1);
    const x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1);
    const y1 = Math.ceil(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= rSq) {
          this.set(x, y, c);
        }
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: string | number): void {
    if (rx <= 0 || ry <= 0) return;
    const c = this.resolve(color);
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          this.set(x, y, c);
        }
      }
    }
  }

  capsule(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    r0: number,
    r1: number,
    color: string | number,
  ): void {
    const c = this.resolve(color);
    const minX = Math.floor(Math.min(x0 - r0, x1 - r1) - 1);
    const maxX = Math.ceil(Math.max(x0 + r0, x1 + r1) + 1);
    const minY = Math.floor(Math.min(y0 - r0, y1 - r1) - 1);
    const maxY = Math.ceil(Math.max(y0 + r0, y1 + r1) + 1);

    const dx = x1 - x0;
    const dy = y1 - y0;
    const lenSq = dx * dx + dy * dy;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = 0;
        if (lenSq > 0.0001) {
          t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / lenSq));
        }
        const px = x0 + t * dx;
        const py = y0 + t * dy;
        const r = r0 + (r1 - r0) * t;
        const ddx = x - px;
        const ddy = y - py;
        if (ddx * ddx + ddy * ddy <= r * r + 0.05) {
          this.set(x, y, c);
        }
      }
    }
  }

  quadBezier(
    p0: Point,
    p1: Point,
    p2: Point,
    r0: number,
    r1: number,
    color: string | number,
    steps = 20,
  ): void {
    const c = this.resolve(color);
    let prevX = p0.x;
    let prevY = p0.y;
    let prevR = r0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
      const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
      const r = r0 + (r1 - r0) * t;
      this.capsule(prevX, prevY, x, y, prevR, r, c);
      prevX = x;
      prevY = y;
      prevR = r;
    }
  }

  cubicBezier(
    p0: Point,
    p1: Point,
    p2: Point,
    p3: Point,
    r0: number,
    r1: number,
    color: string | number,
    steps = 24,
  ): void {
    const c = this.resolve(color);
    let prevX = p0.x;
    let prevY = p0.y;
    let prevR = r0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x =
        mt * mt * mt * p0.x +
        3 * mt * mt * t * p1.x +
        3 * mt * t * t * p2.x +
        t * t * t * p3.x;
      const y =
        mt * mt * mt * p0.y +
        3 * mt * mt * t * p1.y +
        3 * mt * t * t * p2.y +
        t * t * t * p3.y;
      const r = r0 + (r1 - r0) * t;
      this.capsule(prevX, prevY, x, y, prevR, r, c);
      prevX = x;
      prevY = y;
      prevR = r;
    }
  }

  polygon(points: Point[], color: string | number): void {
    if (points.length < 3) return;
    const c = this.resolve(color);
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of points) {
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const yStart = Math.floor(minY);
    const yEnd = Math.ceil(maxY);

    for (let y = yStart; y <= yEnd; y++) {
      const scanY = y + 0.001;
      const nodes: number[] = [];
      let j = points.length - 1;
      for (let i = 0; i < points.length; i++) {
        const pi = points[i];
        const pj = points[j];
        if ((pi.y < scanY && pj.y >= scanY) || (pj.y < scanY && pi.y >= scanY)) {
          nodes.push(pi.x + ((scanY - pi.y) / (pj.y - pi.y)) * (pj.x - pi.x));
        }
        j = i;
      }
      nodes.sort((a, b) => a - b);
      for (let i = 0; i < nodes.length; i += 2) {
        if (i + 1 >= nodes.length) break;
        const x0 = Math.round(nodes[i]);
        const x1 = Math.round(nodes[i + 1]);
        for (let x = x0; x <= x1; x++) {
          this.set(x, y, c);
        }
      }
    }
  }

  /**
   * Stamps a tiny hand-pixelled ASCII pattern onto the buffer.
   */
  stamp(
    ox: number,
    oy: number,
    rows: string[],
    palette: Record<string, string | number>,
    flipX = false,
  ): void {
    const startX = Math.round(ox);
    const startY = Math.round(oy);
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      const len = row.length;
      for (let c = 0; c < len; c++) {
        const ch = row[flipX ? len - 1 - c : c];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (col !== undefined) {
          this.set(startX + c, startY + r, col);
        }
      }
    }
  }

  /**
   * Adds a crisp 4-neighbor cardinal pixel outline around every opaque pixel.
   */
  outline(color: string | number): void {
    const c = this.resolve(color);
    const snap = new Uint32Array(this.data);
    const w = this.width;
    const h = this.height;

    for (let y = 0; y < h; y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        if (snap[rowOff + x] !== 0) continue;
        const hasLeft = x > 0 && snap[rowOff + x - 1] !== 0;
        const hasRight = x < w - 1 && snap[rowOff + x + 1] !== 0;
        const hasUp = y > 0 && snap[rowOff - w + x] !== 0;
        const hasDown = y < h - 1 && snap[rowOff + w + x] !== 0;
        if (hasLeft || hasRight || hasUp || hasDown) {
          this.data[rowOff + x] = c;
        }
      }
    }
  }

  /**
   * Recolors pixels along the top/left exposed edge (matching a key color)
   * for crisp anime/indie-game rim lighting.
   */
  rimShade(matchColor: string | number, highlightColor: string | number, dirX = -1, dirY = -1): void {
    const match = this.resolve(matchColor);
    const hi = this.resolve(highlightColor);
    const snap = new Uint32Array(this.data);
    const w = this.width;
    const h = this.height;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (snap[y * w + x] !== match) continue;
        const nx = x + dirX;
        const ny = y + dirY;
        const nxEmpty = nx < 0 || nx >= w || ny < 0 || ny >= h || snap[ny * w + nx] === 0;
        const upEmpty = y + dirY < 0 || y + dirY >= h || snap[(y + dirY) * w + x] === 0;
        const leftEmpty = x + dirX < 0 || x + dirX >= w || snap[y * w + (x + dirX)] === 0;
        if (nxEmpty && (upEmpty || leftEmpty)) {
          this.data[y * w + x] = hi;
        }
      }
    }
  }

  /**
   * Shades pixels along the bottom/right edge for crisp two-tone pixel cel shading.
   */
  shadowEdge(matchColor: string | number, shadowColor: string | number, dirX = 1, dirY = 1): void {
    const match = this.resolve(matchColor);
    const sh = this.resolve(shadowColor);
    const snap = new Uint32Array(this.data);
    const w = this.width;
    const h = this.height;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (snap[y * w + x] !== match) continue;
        const rx = x + dirX;
        const ry = y + dirY;
        const outX = rx < 0 || rx >= w || snap[y * w + rx] === 0;
        const outY = ry < 0 || ry >= h || snap[ry * w + x] === 0;
        if (outX || outY) {
          this.data[y * w + x] = sh;
        }
      }
    }
  }

  blit(src: PixelBuffer, dx = 0, dy = 0): void {
    const ox = Math.round(dx);
    const oy = Math.round(dy);
    for (let y = 0; y < src.height; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= this.height) continue;
      for (let x = 0; x < src.width; x++) {
        const c = src.data[y * src.width + x];
        if (c === 0) continue;
        const tx = x + ox;
        if (tx < 0 || tx >= this.width) continue;
        const a = (c >>> 24) & 0xff;
        if (a === 255) {
          this.data[ty * this.width + tx] = c;
        } else {
          this.set(tx, ty, c);
        }
      }
    }
  }

  flipHorizontal(): PixelBuffer {
    const out = new PixelBuffer(this.width, this.height);
    for (let y = 0; y < this.height; y++) {
      const rowOff = y * this.width;
      for (let x = 0; x < this.width; x++) {
        out.data[rowOff + (this.width - 1 - x)] = this.data[rowOff + x];
      }
    }
    return out;
  }

  /**
   * Crisp Scale2x (EPX) pixel-art 2× upscaler: doubles width & height while
   * smoothing 45° diagonals and keeping outlines razor-sharp (zero blur).
   */
  upscale2x(): PixelBuffer {
    const w = this.width;
    const h = this.height;
    const out = new PixelBuffer(w * 2, h * 2);
    const src = this.data;
    const dst = out.data;
    const ow = w * 2;

    for (let y = 0; y < h; y++) {
      const ym = y > 0 ? y - 1 : 0;
      const yp = y < h - 1 ? y + 1 : h - 1;
      for (let x = 0; x < w; x++) {
        const xm = x > 0 ? x - 1 : 0;
        const xp = x < w - 1 ? x + 1 : w - 1;
        const p = src[y * w + x];
        const a = src[ym * w + x];
        const b = src[y * w + xp];
        const c = src[y * w + xm];
        const d = src[yp * w + x];

        let p0 = p;
        let p1 = p;
        let p2 = p;
        let p3 = p;

        if (a !== d && c !== b) {
          if (c === a) p0 = a;
          if (a === b) p1 = b;
          if (c === d) p2 = c;
          if (d === b) p3 = d;
        }

        const ox = x * 2;
        const oy = y * 2;
        dst[oy * ow + ox] = p0;
        dst[oy * ow + ox + 1] = p1;
        dst[(oy + 1) * ow + ox] = p2;
        dst[(oy + 1) * ow + ox + 1] = p3;
      }
    }
    return out;
  }

  /**
   * Renders the buffer into an offscreen HTMLCanvasElement at 1:1 native pixels.
   */
  toImageData(): ImageData {
    const out = new Uint8ClampedArray(this.data.byteLength);
    out.set(new Uint8Array(this.data.buffer, this.data.byteOffset, this.data.byteLength));
    return new ImageData(out, this.width, this.height);
  }

  drawToCanvas(ctx: CanvasRenderingContext2D, dx = 0, dy = 0, scale = 1): void {
    ctx.imageSmoothingEnabled = false;
    if (scale === 1) {
      ctx.putImageData(this.toImageData(), dx, dy);
      return;
    }
    const off = document.createElement('canvas');
    off.width = this.width;
    off.height = this.height;
    const octx = off.getContext('2d');
    if (!octx) return;
    octx.putImageData(this.toImageData(), 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, dx, dy, this.width * scale, this.height * scale);
  }
}

export function triggerDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
