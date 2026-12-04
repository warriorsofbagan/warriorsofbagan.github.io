import Phaser from 'phaser';
import { bakeGrid, makeCanvas, px, registerCanvasTexture } from './pixelArt.ts';

const O = '#180f18';

function bakeBlade(scene: Phaser.Scene, key: string, bladeHex: string, edgeHex: string, hiltHex: string, curved = true): void {
  bakeGrid(
    scene,
    key,
    curved
      ? [
          '...........OOOO.',
          '.........OOEEEEO',
          '.......OOBBEEEEO',
          '..OOOOOBBBBEEEO.',
          '.OHHHHBBBBEEEO..',
          '.OGGGGOOOOOOO...',
          '..OOOO..........',
        ]
      : [
          '............OOO.',
          '..OOOOOOOOOEEEEO',
          '.OHHHHHHHBBBBEEO',
          '..OOOOOOOOOEEEEO',
          '............OOO.',
        ],
    { O, E: edgeHex, B: bladeHex, H: hiltHex, G: '#ffd54f' },
    2,
  );
}

function bakeSpear(scene: Phaser.Scene, key: string, shaftHex: string, tipHex: string, accentHex: string): void {
  bakeGrid(
    scene,
    key,
    [
      '..........OOOO..',
      '.OOOOOOOOOAAATO.',
      'OSSSSSSSSSSSTTWO',
      '.OOOOOOOOOAAATO.',
      '..........OOOO..',
    ],
    { O, S: shaftHex, T: tipHex, A: accentHex, W: '#ffffff' },
    2,
  );
}

function bakeHammer(scene: Phaser.Scene, key: string, shaftHex: string, headHex: string, glowHex: string): void {
  bakeGrid(
    scene,
    key,
    [
      '........OOOOOO..',
      '.......OHHHHHHO.',
      '.OOOOOOOHGGGGHO.',
      'OSSSSSSSSHHHHHO.',
      '.OOOOOOOHGGGGHO.',
      '........OOOOOO..',
    ],
    { O, S: shaftHex, H: headHex, G: glowHex },
    2,
  );
}

function bakeBow(scene: Phaser.Scene, key: string, limbHex: string, accentHex: string): void {
  bakeGrid(
    scene,
    key,
    [
      '..OOO.......',
      '.OAAAO......',
      '..OLLLO.....',
      '...OLLLO....',
      '....OLLAO...',
      '....OLLLO...',
      '....OLLAO...',
      '...OLLLO....',
      '..OLLLO.....',
      '.OAAAO......',
      '..OOO.......',
    ],
    { O, L: limbHex, A: accentHex },
    2,
  );
}

function bakeCrossbow(scene: Phaser.Scene, key: string, bodyHex: string, limbHex: string, boltHex: string): void {
  bakeGrid(
    scene,
    key,
    [
      '.......OOO......',
      '......OLLO......',
      '.OOOOOOLLO......',
      'OBBBBBBBBBBBBBWO',
      '.OOOOOOLLO......',
      '......OLLO......',
      '.......OOO......',
    ],
    { O, B: bodyHex, L: limbHex, W: boltHex },
    2,
  );
}

function bakeStaff(scene: Phaser.Scene, key: string, shaftHex: string, orbHex: string, rimHex: string): void {
  bakeGrid(
    scene,
    key,
    [
      '...........OOOO.',
      '..........ORCCRO',
      '..OOOOOOOOOCWCRO',
      '.OSSSSSSSSSRCCRO',
      '..OOOOOOOOOOOOO.',
    ],
    { O, S: shaftHex, C: orbHex, R: rimHex, W: '#ffffff' },
    2,
  );
}

function bakeChakram(scene: Phaser.Scene, key: string, ringHex: string, gemHex: string): void {
  bakeGrid(
    scene,
    key,
    [
      '..OOOOOO..',
      '.OGRRRRGO.',
      'ORROOOORRO',
      'ORO....ORO',
      'ORO....ORO',
      'ORROOOORRO',
      '.OGRRRRGO.',
      '..OOOOOO..',
    ],
    { O, R: ringHex, G: gemHex },
    2,
  );
}

export function generateAllWeaponsAndHazards(scene: Phaser.Scene): void {
  // Original 8 weapons
  bakeBlade(scene, 'wpn-shwe-dah', '#e0a42b', '#ffe57f', '#8c2832', true);
  bakeBow(scene, 'wpn-pan-si-lay', '#6fc276', '#ff85ba');
  bakeHammer(scene, 'wpn-than-tu-ma', '#874c2b', '#545b6b', '#ff9642');
  bakeStaff(scene, 'wpn-mandaing-staff', '#94522e', '#62e6c5', '#ffd24c');
  bakeSpear(scene, 'wpn-myan-hnun-hlan', '#3477c9', '#b8e8ff', '#ff5269');
  bakeChakram(scene, 'wpn-bagan-chakram', '#ffdc5e', '#fff6bd');
  bakeStaff(scene, 'wpn-popa-ember-rod', '#4a2e2b', '#ff5c33', '#ffd54f');
  bakeSpear(scene, 'wpn-irrawaddy-trident', '#1d6b80', '#6be5f5', '#ffffff');

  // 7 New Hero Signatures
  bakeSpear(scene, 'wpn-arindama-spear', '#c78920', '#ffe97d', '#ff5c6a');
  bakeCrossbow(scene, 'wpn-toddy-daggers', '#5e4326', '#9ef078', '#e6ffdb');
  bakeHammer(scene, 'wpn-plough-mace', '#704422', '#8f6b47', '#ffd166');
  bakeBow(scene, 'wpn-wave-bow', '#2a7ba8', '#8af0ff');
  bakeStaff(scene, 'wpn-dhamma-staff', '#b8762c', '#ffe47a', '#fff4cc');
  bakeChakram(scene, 'wpn-champak-chakram', '#ff8ec7', '#ffe875');
  bakeBlade(scene, 'wpn-white-steed-sabre', '#c8c8eb', '#ffffff', '#63529c', true);

  // 20 Additional Pool Weapons
  bakeBlade(scene, 'wpn-kyauk-sa-blade', '#8b99ab', '#e2ebf5', '#5c4b44', false);
  bakeSpear(scene, 'wpn-bagan-halberd', '#875029', '#e6a145', '#ffd166');
  bakeCrossbow(scene, 'wpn-ruby-kris', '#5c1824', '#ff4d6d', '#ffe0e8');
  bakeHammer(scene, 'wpn-popa-basalt-maul', '#3d3640', '#59505e', '#ff6b35');
  bakeBlade(scene, 'wpn-anawrahta-royal-dha', '#e8aa25', '#fff4a3', '#a61c2e', true);
  bakeSpear(scene, 'wpn-naga-fang-spear', '#1e5c45', '#5be39b', '#ffe066');
  bakeHammer(scene, 'wpn-sun-bronze-axe', '#7d4421', '#d48142', '#ffd166');

  bakeCrossbow(scene, 'wpn-bamboo-crossbow', '#7aa352', '#99d98c', '#fff3c4');
  bakeCrossbow(scene, 'wpn-thanakha-darts', '#b88f56', '#f7e1a0', '#ffffff');
  bakeBow(scene, 'wpn-peacock-bow', '#2b938f', '#ffd166');
  bakeCrossbow(scene, 'wpn-tamarind-repeater', '#694025', '#d4a373', '#ffe6b8');
  bakeBow(scene, 'wpn-moonlight-bow', '#5b7db8', '#e0f4ff');
  bakeChakram(scene, 'wpn-lotus-boomerang', '#ff9ebb', '#62e6c5');
  bakeBow(scene, 'wpn-starfall-sling', '#6e45a8', '#ffe47a');

  bakeStaff(scene, 'wpn-monk-bead-charm', '#8c5327', '#f9c74f', '#d97724');
  bakeStaff(scene, 'wpn-incense-censer', '#6e473b', '#ff9f68', '#ffd166');
  bakeChakram(scene, 'wpn-nat-spirit-fan', '#80ffdb', '#ff85ba');
  bakeStaff(scene, 'wpn-bagan-bell-chime', '#8f5f24', '#ffd166', '#ffffff');
  bakeStaff(scene, 'wpn-nine-gems-scepter', '#57367a', '#d19cff', '#ffd54f');
  bakeStaff(scene, 'wpn-golden-rain-relic', '#b8841c', '#ffe47a', '#ffffff');

  // Floor Hazard Rune Sprite (40x40)
  if (!scene.textures.exists('prop-hazard')) {
    const { canvas, ctx } = makeCanvas(40, 40);
    const cx = 20;
    const cy = 20;
    ctx.strokeStyle = 'rgba(255, 64, 96, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 168, 76, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.stroke();

    px(ctx, cx - 2, cy - 2, '#ff4d6d', 4, 4);
    px(ctx, cx - 1, cy - 1, '#fff0cc', 2, 2);
    registerCanvasTexture(scene, 'prop-hazard', canvas);
  }
}
