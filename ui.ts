import Phaser from 'phaser';

export const FONT_MY = '"Noto Sans Myanmar", "Pyidaungsu", "Myanmar Text", sans-serif';

/**
 * Touch / mobile detection. Computed once and cached because both the scene
 * layout and every instruction label depend on it. We require BOTH a coarse
 * pointer and real touch points (or a mobile user agent) so hybrid laptops with
 * touchscreens keep their keyboard hints unless they are actually mobile.
 */
let cachedTouch: boolean | null = null;
export function isTouchDevice(): boolean {
  if (cachedTouch !== null) return cachedTouch;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    cachedTouch = false;
    return cachedTouch;
  }
  // QA override: open the game with ?touch=1 to preview the mobile layout on a
  // desktop browser (or ?touch=0 to force desktop hints on a tablet).
  const forced = new URLSearchParams(window.location.search).get('touch');
  if (forced === '1') {
    cachedTouch = true;
    return cachedTouch;
  }
  if (forced === '0') {
    cachedTouch = false;
    return cachedTouch;
  }
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const touchPoints = (navigator.maxTouchPoints ?? 0) > 0;
  const mobileUA = /Android|iPhone|iPad|iPod|Mobile|Windows Phone|Silk/i.test(navigator.userAgent);
  cachedTouch = (coarse && touchPoints) || mobileUA;
  return cachedTouch;
}

/** Pick desktop or touch copy without sprinkling conditionals through scenes. */
export function platformText(desktop: string, touch: string): string {
  return isTouchDevice() ? touch : desktop;
}

function shade(color: number, amount: number): number {
  const r = Phaser.Math.Clamp(((color >> 16) & 0xff) + amount, 0, 255);
  const g = Phaser.Math.Clamp(((color >> 8) & 0xff) + amount, 0, 255);
  const b = Phaser.Math.Clamp((color & 0xff) + amount, 0, 255);
  return (r << 16) | (g << 8) | b;
}

export const PALETTE = {
  bgDeep: 0x0f0914,
  panelBg: 0x1b1124,
  panelDark: 0x130b1a,
  borderGold: 0xe6b64c,
  borderMuted: 0x5c426e,
  hpRed: 0xe84855,
  armorBlue: 0x57a6ff,
  energyCyan: 0x3be0d0,
  gold: 0xffd54f,
  textLight: '#f8f2e8',
  textGold: '#ffd54f',
  textMuted: '#bfb2cc',
};

export interface MyTextOptions {
  size?: number;
  bold?: boolean;
  color?: string;
  align?: 'left' | 'center' | 'right';
  wrapWidth?: number;
  lineSpacing?: number;
  strokeColor?: string;
  strokeThickness?: number;
}

/**
 * Creates a Phaser Text object configured with Noto Sans Myanmar and generous
 * vertical padding + line spacing so Burmese stacked vowels/medials never clip.
 */
export function myText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  opts: MyTextOptions = {},
): Phaser.GameObjects.Text {
  const size = opts.size ?? 16;
  const style: Phaser.Types.GameObjects.Text.TextStyle = {
    fontFamily: FONT_MY,
    fontSize: `${size}px`,
    fontStyle: opts.bold ? 'bold' : 'normal',
    color: opts.color ?? PALETTE.textLight,
    align: opts.align ?? 'left',
    lineSpacing: opts.lineSpacing ?? Math.round(size * 0.45),
    padding: { top: 8, bottom: 10, left: 6, right: 6 },
  };

  if (opts.wrapWidth) {
    style.wordWrap = { width: opts.wrapWidth, useAdvancedWrap: false };
  }

  const obj = scene.add.text(x, y, text, style);
  if (opts.strokeColor) {
    obj.setStroke(opts.strokeColor, opts.strokeThickness ?? 4);
  }
  return obj;
}

export function myTextCentered(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  opts: MyTextOptions = {},
): Phaser.GameObjects.Text {
  return myText(scene, x, y, text, { align: 'center', ...opts }).setOrigin(0.5);
}

export interface StackItem {
  text: string;
  opts?: MyTextOptions;
  /** Extra vertical gap added after this item (defaults to 6). */
  gapAfter?: number;
}

/**
 * Lays out a vertical stack of centered text blocks using their measured
 * heights, so stacked Burmese lines can never overlap the next element.
 */
export function myTextStack(
  scene: Phaser.Scene,
  centerX: number,
  startY: number,
  items: StackItem[],
): { texts: Phaser.GameObjects.Text[]; bottom: number; width: number } {
  const texts: Phaser.GameObjects.Text[] = [];
  let cursor = startY;
  let width = 0;

  items.forEach((item, index) => {
    const txt = myTextCentered(scene, centerX, cursor, item.text, item.opts).setOrigin(0.5, 0);
    texts.push(txt);
    width = Math.max(width, txt.displayWidth);
    cursor += txt.displayHeight;
    if (index < items.length - 1) cursor += item.gapAfter ?? 6;
  });

  return { texts, bottom: cursor, width };
}

/**
 * Shrinks a text object until it fits inside a strict box. Used for hero
 * biographies, weapon descriptions and modal copy where content length varies.
 */
export function fitTextToBox(
  txt: Phaser.GameObjects.Text,
  maxWidth: number,
  maxHeight: number,
  minSize = 8,
): void {
  txt.setWordWrapWidth(maxWidth, false);
  let size = parseFloat(String(txt.style.fontSize ?? '12'));
  if (!Number.isFinite(size)) size = 12;
  let guard = 0;
  while (
    (txt.displayHeight > maxHeight || txt.displayWidth > maxWidth + 0.5) &&
    size > minSize &&
    guard < 100
  ) {
    size = Math.max(minSize, size - 0.5);
    txt.setFontSize(size);
    guard += 1;
  }
}

export interface PanelOptions {
  fill?: number;
  fillAlpha?: number;
  borderColor?: number;
  borderAlpha?: number;
  borderWidth?: number;
  radius?: number;
  shadow?: boolean;
  highlight?: boolean;
}

/**
 * Soft rounded panel used by menus, cards, modals and dialogue boxes. Drawn as
 * a Graphics object so corners are genuinely rounded instead of masked squares.
 */
export function makePanel(
  scene: Phaser.Scene,
  cx: number,
  cy: number,
  w: number,
  h: number,
  opts: PanelOptions = {},
): Phaser.GameObjects.Graphics {
  const radius = Math.min(opts.radius ?? 18, Math.min(w, h) / 2);
  const fill = opts.fill ?? PALETTE.panelBg;
  const border = opts.borderColor ?? PALETTE.borderGold;
  const g = scene.add.graphics();

  if (opts.shadow !== false) {
    g.fillStyle(0x000000, 0.32);
    g.fillRoundedRect(cx - w / 2, cy - h / 2 + 4, w, h, radius);
  }

  g.fillGradientStyle(shade(fill, 10), shade(fill, 4), shade(fill, -12), shade(fill, -6), opts.fillAlpha ?? 0.96);
  g.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, radius);
  g.lineStyle(opts.borderWidth ?? 2, border, opts.borderAlpha ?? 0.95);
  g.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, radius);

  if (opts.highlight !== false) {
    g.lineStyle(1, 0xffffff, 0.12);
    g.strokeRoundedRect(cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8, Math.max(3, radius - 4));
    g.fillStyle(border, 0.85);
    g.fillRoundedRect(cx - w / 2 + radius, cy + h / 2 - 4, w - radius * 2, 2, 1);
  }

  return g;
}

export interface ButtonOptions {
  width?: number;
  height?: number;
  fontSize?: number;
  fill?: number;
  hoverFill?: number;
  pressFill?: number;
  borderColor?: number;
  radius?: number;
  subText?: string;
  onClick: () => void;
}

/**
 * Modern rounded menu button with a soft shadow, gradient face, top highlight
 * and an accent underline. Burmese labels are measured (not hard-positioned) so
 * the optional sub-label can never overlap the main label.
 */
export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  opts: ButtonOptions,
): Phaser.GameObjects.Container {
  const w = opts.width ?? 230;
  const h = opts.height ?? 56;
  const fill = opts.fill ?? 0x3b224a;
  const hoverFill = opts.hoverFill ?? 0x56326b;
  const pressFill = opts.pressFill ?? shade(fill, -16);
  const border = opts.borderColor ?? PALETTE.borderGold;
  const radius = Math.min(opts.radius ?? 20, h / 2 - 1);

  const container = scene.add.container(x, y);
  const shadow = scene.add.graphics();
  const surface = scene.add.graphics();
  const hit = scene.add.zone(0, 0, w, h).setOrigin(0.5).setInteractive({ useHandCursor: true });

  const draw = (state: 'normal' | 'hover' | 'press') => {
    const face = state === 'hover' ? hoverFill : state === 'press' ? pressFill : fill;
    shadow.clear();
    surface.clear();

    shadow.fillStyle(0x000000, state === 'press' ? 0.24 : 0.34);
    shadow.fillRoundedRect(-w / 2, -h / 2 + (state === 'press' ? 2 : 4), w, h, radius);

    surface.fillGradientStyle(shade(face, 14), shade(face, 8), shade(face, -12), shade(face, -5), 1);
    surface.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    surface.lineStyle(2, state === 'hover' ? shade(border, 20) : border, 0.95);
    surface.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);

    // Inner rim + top glint for a crisp, modern bevel.
    surface.lineStyle(1, 0xffffff, state === 'press' ? 0.08 : 0.2);
    surface.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, Math.max(3, radius - 4));
    surface.fillStyle(0xffffff, state === 'hover' ? 0.12 : 0.07);
    surface.fillRoundedRect(-w / 2 + radius, -h / 2 + 3, w - radius * 2, Math.max(2, h * 0.16), 2);

    // Gold accent underline.
    surface.fillStyle(border, state === 'press' ? 0.65 : 0.95);
    surface.fillRoundedRect(-w / 2 + 14, h / 2 - 5, w - 28, 2, 1);
  };

  const mainTxt = myTextCentered(scene, 0, 0, label, {
    size: opts.fontSize ?? 20,
    bold: true,
    color: '#fff6db',
    strokeColor: '#160c1c',
    strokeThickness: 3,
  });
  mainTxt.setWordWrapWidth(w - 30, false);
  fitTextToBox(mainTxt, w - 30, opts.subText ? h - 24 : h - 12, 9);

  container.add([shadow, surface, mainTxt]);

  if (opts.subText) {
    const sub = myTextCentered(scene, 0, 0, opts.subText, {
      size: 11.5,
      color: '#d8c8eb',
    });
    sub.setWordWrapWidth(w - 24, false);
    fitTextToBox(sub, w - 24, 26, 8);
    // Measured stack keeps Burmese glyph boxes from touching the sub-label.
    const gap = 1;
    const total = mainTxt.displayHeight + sub.displayHeight + gap;
    mainTxt.setY(-total / 2 + mainTxt.displayHeight / 2);
    sub.setY(mainTxt.y + mainTxt.displayHeight / 2 + gap + sub.displayHeight / 2);
    container.add(sub);
  }

  container.add(hit);
  draw('normal');

  let pressed = false;
  hit.on('pointerover', () => {
    container.setScale(1.025);
    draw('hover');
  });
  hit.on('pointerout', () => {
    pressed = false;
    container.setScale(1);
    draw('normal');
  });
  hit.on('pointerdown', () => {
    pressed = true;
    container.setScale(0.968);
    draw('press');
  });
  hit.on('pointerup', () => {
    if (!pressed) return;
    pressed = false;
    container.setScale(1.025);
    draw('hover');
    opts.onClick();
  });

  return container;
}

export interface RoundButtonHandle {
  container: Phaser.GameObjects.Container;
  setLabel: (text: string) => void;
  setPressed: (pressed: boolean) => void;
}

export interface RoundButtonOptions {
  radius?: number;
  label: string;
  fontSize?: number;
  fill?: number;
  borderColor?: number;
  textColor?: string;
  holdable?: boolean;
  onDown?: () => void;
  onUp?: () => void;
}

/**
 * Circular touch action button used by the mobile dungeon HUD. Buttons are
 * bigger than the minimum touch target and use a filled ring so they stay
 * readable over busy Bagan floor art.
 */
export function makeRoundButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  opts: RoundButtonOptions,
): RoundButtonHandle {
  const radius = opts.radius ?? 34;
  const fill = opts.fill ?? 0x45275c;
  const border = opts.borderColor ?? PALETTE.borderGold;
  const container = scene.add.container(x, y);
  const shadow = scene.add.circle(0, 4, radius, 0x000000, 0.36);
  const face = scene.add.circle(0, 0, radius, fill, 0.95).setStrokeStyle(2, border, 0.95);
  const ring = scene.add.circle(0, 0, radius - 5, 0x000000, 0).setStrokeStyle(1, 0xffffff, 0.2);
  const glint = scene.add.ellipse(0, -radius * 0.38, radius * 1.1, radius * 0.5, 0xffffff, 0.09);
  const txt = myTextCentered(scene, 0, 0, opts.label, {
    size: opts.fontSize ?? 13,
    bold: true,
    color: opts.textColor ?? '#fff6db',
    strokeColor: '#160c1c',
    strokeThickness: 3,
    align: 'center',
  });
  txt.setWordWrapWidth(radius * 1.65, false);
  fitTextToBox(txt, radius * 1.65, radius * 1.5, 8);

  const hit = scene.add.zone(0, 0, radius * 2, radius * 2).setOrigin(0.5).setInteractive({ useHandCursor: true });
  container.add([shadow, face, ring, glint, txt, hit]);
  // Controls live in screen space: the dungeon camera scrolls and zooms, so
  // without this the touch cluster would drift off the bottom-right corner.
  container.setScrollFactor(0);
  container.setDepth(180);

  const setPressed = (pressed: boolean) => {
    face.setFillStyle(pressed ? shade(fill, 22) : fill, pressed ? 1 : 0.95);
    face.setStrokeStyle(pressed ? 3 : 2, pressed ? 0xfff0c0 : border, 0.95);
    container.setScale(pressed ? 0.94 : 1);
  };

  if (opts.holdable) {
    let held = false;
    hit.on('pointerdown', () => {
      held = true;
      setPressed(true);
      opts.onDown?.();
    });
    const release = () => {
      if (!held) return;
      held = false;
      setPressed(false);
      opts.onUp?.();
    };
    hit.on('pointerup', release);
    hit.on('pointerout', release);
  } else {
    hit.on('pointerdown', () => {
      setPressed(true);
      opts.onDown?.();
      opts.onUp?.();
    });
    hit.on('pointerup', () => setPressed(false));
    hit.on('pointerout', () => setPressed(false));
  }

  return {
    container,
    setLabel: (text: string) => txt.setText(text),
    setPressed,
  };
}

export function drawHudBar(
  gfx: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  ratio: number,
  fillColor: number,
  bgColor = 0x160e1f,
): void {
  const clamped = Math.max(0, Math.min(1, ratio));
  const radius = Math.min(6, h / 2);
  gfx.fillStyle(bgColor, 0.95);
  gfx.fillRoundedRect(x, y, w, h, radius);
  gfx.lineStyle(1.5, 0x735b8a, 0.85);
  gfx.strokeRoundedRect(x, y, w, h, radius);
  if (clamped > 0) {
    gfx.fillStyle(shade(fillColor, -18), 1);
    gfx.fillRoundedRect(x + 2, y + 2, Math.max(3, (w - 4) * clamped), h - 4, Math.max(2, radius - 1));
    gfx.fillStyle(fillColor, 1);
    gfx.fillRoundedRect(x + 2, y + 2, Math.max(3, (w - 4) * clamped), Math.max(2, h - 7), Math.max(2, radius - 1));
    gfx.fillStyle(0xffffff, 0.24);
    gfx.fillRoundedRect(x + 4, y + 3, Math.max(2, (w - 8) * clamped), 2, 1);
  }
}

export function spawnFloatingText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  msg: string,
  color = '#ffffff',
  size = 15,
  holdMs = 720,
): void {
  const txt = myTextCentered(scene, x, y, msg, {
    size,
    bold: true,
    color,
    strokeColor: '#120816',
    strokeThickness: 4,
  }).setDepth(90);

  scene.tweens.add({
    targets: txt,
    y: y - 20,
    alpha: 0,
    delay: Math.max(0, holdMs - 720),
    duration: 720,
    ease: 'Cubic.Out',
    onComplete: () => txt.destroy(),
  });
}
