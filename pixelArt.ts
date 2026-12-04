import Phaser from 'phaser';

export type PixelPalette = Record<string, string>;

export function makeCanvas(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for procedural pixel art');
  }
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

export function registerCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  canvas: HTMLCanvasElement,
): void {
  if (scene.textures.exists(key)) return;
  scene.textures.addCanvas(key, canvas);
}

/**
 * Compiles a string-grid pixel sprite onto an offscreen HTML5 Canvas.
 * '.' and ' ' are treated as transparent pixels.
 */
export function bakeGrid(
  scene: Phaser.Scene,
  key: string,
  grid: readonly string[],
  palette: PixelPalette,
  pixelScale = 2,
): void {
  if (scene.textures.exists(key)) return;
  const rows = grid.length;
  const cols = grid.reduce((max, row) => Math.max(max, row.length), 0);
  const { canvas, ctx } = makeCanvas(cols * pixelScale, rows * pixelScale);

  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
    }
  }

  registerCanvasTexture(scene, key, canvas);
}

/**
 * Helper for direct offscreen Canvas pixel painting at integer coordinates.
 */
export function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  w = 1,
  h = 1,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

export function drawGlowSprite(
  scene: Phaser.Scene,
  key: string,
  size: number,
  outerRgb: string,
  midRgb: string,
  coreHex: string,
  drawCore: (ctx: CanvasRenderingContext2D, cx: number, cy: number) => void,
): void {
  if (scene.textures.exists(key)) return;
  const { canvas, ctx } = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, size * 0.48);
  grad.addColorStop(0, coreHex);
  grad.addColorStop(0.35, midRgb);
  grad.addColorStop(0.75, outerRgb);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  drawCore(ctx, cx, cy);
  registerCanvasTexture(scene, key, canvas);
}
