import Phaser from 'phaser';
import { BACKDROP_ORDER, BACKDROPS } from './backdrops.ts';
import { bakeGrid, makeCanvas, px, registerCanvasTexture } from './pixelArt.ts';
import { Rng } from './rng.ts';
import type { BackdropDef } from './types.ts';

function generateFloorTile(scene: Phaser.Scene, bd: BackdropDef): void {
  const key = `tile-${bd.id}`;
  if (scene.textures.exists(key)) return;

  const { canvas, ctx } = makeCanvas(32, 32);
  const rng = new Rng(bd.id.length * 9173 + bd.floorBase.charCodeAt(1) * 31);

  px(ctx, 0, 0, bd.floorBase, 32, 32);

  if (bd.id === 'city-walls' || bd.id === 'pagoda-plains') {
    // Terracotta bricks / ancient courtyard slabs
    for (let y = 0; y < 32; y += 8) {
      px(ctx, 0, y, bd.floorDark, 32, 1);
      const offset = (y / 8) % 2 === 0 ? 0 : 8;
      for (let x = offset; x < 32; x += 16) {
        px(ctx, x, y, bd.floorDark, 1, 8);
        px(ctx, x + 1, y + 1, bd.floorHi, 13, 1);
        if (rng.chance(0.5)) {
          px(ctx, x + 3, y + 3, bd.floorMid, 8, 3);
        }
      }
    }
  } else if (bd.id === 'mount-popa' || bd.id === 'dark-forest') {
    // Earth & moss stone patches
    for (let i = 0; i < 24; i++) {
      const x = rng.int(0, 29);
      const y = rng.int(0, 29);
      px(ctx, x, y, rng.chance(0.5) ? bd.floorMid : bd.floorDark, rng.int(2, 4), rng.int(2, 3));
    }
    for (let i = 0; i < 10; i++) {
      const x = rng.int(1, 29);
      const y = rng.int(1, 29);
      px(ctx, x, y, bd.floorHi, 2, 1);
      px(ctx, x + 1, y - 1, bd.floorHi, 1, 1);
    }
  } else if (bd.id === 'ayeyarwady') {
    // Sandstone & smooth river pebbles
    for (let i = 0; i < 18; i++) {
      const x = rng.int(1, 28);
      const y = rng.int(1, 28);
      px(ctx, x, y, bd.floorDark, 3, 2);
      px(ctx, x, y, bd.floorHi, 2, 1);
    }
    for (let y = 4; y < 32; y += 16) {
      px(ctx, 2, y, bd.floorMid, 12, 1);
      px(ctx, 18, y + 8, bd.floorMid, 10, 1);
    }
  } else {
    // Dark Sanctuary obsidian flagstones + faint arcane diamond runes
    px(ctx, 0, 0, bd.floorDark, 32, 1);
    px(ctx, 0, 16, bd.floorDark, 32, 1);
    px(ctx, 0, 0, bd.floorDark, 1, 32);
    px(ctx, 16, 0, bd.floorDark, 1, 32);
    px(ctx, 1, 1, bd.floorHi, 14, 1);
    px(ctx, 17, 17, bd.floorHi, 14, 1);
    // Subtle corner rune
    px(ctx, 7, 7, bd.floorMid, 3, 3);
    px(ctx, 8, 8, bd.accentHex, 1, 1);
    px(ctx, 23, 23, bd.floorMid, 3, 3);
    px(ctx, 24, 24, bd.accentHex, 1, 1);
  }

  // Subtle surface grit for tactile 16-bit pixel texture
  for (let i = 0; i < 12; i++) {
    px(ctx, rng.int(0, 31), rng.int(0, 31), rng.chance(0.5) ? bd.floorMid : bd.floorDark, 1, 1);
  }

  registerCanvasTexture(scene, key, canvas);
}

function generateWallTile(scene: Phaser.Scene, bd: BackdropDef): void {
  const key = `wall-${bd.id}`;
  if (scene.textures.exists(key)) return;

  const { canvas, ctx } = makeCanvas(32, 32);

  // Wall base body
  px(ctx, 0, 0, bd.wallBase, 32, 32);
  // Top highlight & crenelated Bagan frieze
  px(ctx, 0, 0, bd.wallDark, 32, 2);
  px(ctx, 0, 2, bd.wallHi, 32, 3);
  px(ctx, 0, 5, bd.wallTrim, 32, 2);

  // Brick/stone courses
  for (let y = 9; y < 26; y += 8) {
    px(ctx, 0, y, bd.wallDark, 32, 1);
    const offset = ((y - 9) / 8) % 2 === 0 ? 0 : 8;
    for (let x = offset; x < 32; x += 16) {
      px(ctx, x, y, bd.wallDark, 1, 8);
      px(ctx, x + 2, y + 2, bd.wallHi, 10, 1);
    }
  }

  // Carved Bagan lotus/diamond relief motif in center
  px(ctx, 13, 13, bd.wallDark, 6, 6);
  px(ctx, 14, 14, bd.wallTrim, 4, 4);
  px(ctx, 15, 15, bd.wallHi, 2, 2);

  // Bottom shadow bevel
  px(ctx, 0, 27, bd.wallDark, 32, 5);
  px(ctx, 0, 26, bd.wallTrim, 32, 1);

  registerCanvasTexture(scene, key, canvas);
}

function generateBaganProps(scene: Phaser.Scene): void {
  const O = '#180f18';

  // Terraced Bagan Stupa (16x22 @ 2x = 32x44)
  bakeGrid(
    scene,
    'prop-stupa',
    [
      '.......OO.......',
      '.......YY.......',
      '......OYYO......',
      '......OGGO......',
      '.....OYYYYO.....',
      '.....OGGGGO.....',
      '....OOGGGGOO....',
      '....OGGGGGGO....',
      '...OOBBBBBBOO...',
      '...OBBYYYYBBO...',
      '..OOBBBBBBBBOO..',
      '..OBBBBBBBBBBO..',
      '..OBBDDDDDDBBO..',
      '.OOBBBBBBBBBBOO.',
      '.OBBYYYYYYYYBBO.',
      '.OBBBBBBBBBBBBO.',
      'OOBBDDDDDDDDBBOO',
      'OBBBBBBBBBBBBBBO',
      'OBBDDDDDDDDDDBBO',
      'OOOOOOOOOOOOOOOO',
    ],
    {
      O,
      Y: '#ffe066',
      G: '#d69c29',
      B: '#a84b31',
      D: '#6e2c1b',
    },
    2,
  );

  // Carved Bagan Pillar (14x18 @ 2x = 28x36)
  bakeGrid(
    scene,
    'prop-pillar',
    [
      '..OOOOOOOOOO..',
      '.OYYYYYYYYYYO.',
      '.OBBBBBBBBBBO.',
      '..OOBBBBBBOO..',
      '...OBBYYBBO...',
      '...OBBBBBBO...',
      '...OBBDDBBO...',
      '...OBBBBBBO...',
      '...OBBYYBBO...',
      '...OBBBBBBO...',
      '...OBBDDBBO...',
      '...OBBBBBBO...',
      '..OOBBBBBBOO..',
      '.OBBYYYYYYBBO.',
      '.OBBDDDDDDBBO.',
      '.OOOOOOOOOOOO.',
    ],
    {
      O,
      Y: '#ecc059',
      B: '#9e4c36',
      D: '#61291b',
    },
    2,
  );

  // Ancient Bagan Tree (18x20 @ 2x = 36x40)
  bakeGrid(
    scene,
    'prop-tree',
    [
      '.....OOOOOOOO.....',
      '...OOLLLLLLLLOO...',
      '..OLLLLGGGGGGLLO..',
      '.OLLLLGGGGGGGGLLO.',
      'OLLLGGGGDDDDGGGLLO',
      'OLLGGGGDDDDDDGGLLO',
      'OOGGGDDDDDDDDDDGOO',
      '.OOGGDDDDDDDDDGOO.',
      '..OOOGGGGGGGGOOO..',
      '.....OOTTTTOO.....',
      '......OTTTTO......',
      '......OTDDTO......',
      '......OTTTTO......',
      '.....OOTDDTOO.....',
      '....OTTTTTTTTO....',
      '....OOOOOOOOOO....',
    ],
    {
      O,
      L: '#78c858',
      G: '#448c3d',
      D: '#285928',
      T: '#73482c',
    },
    2,
  );

  // Temple Brazier (12x15 @ 2x = 24x30)
  bakeGrid(
    scene,
    'prop-brazier',
    [
      '.....OO.....',
      '....OYYO....',
      '...OYFFYO...',
      '...OFFFFO...',
      '..OORFFROO..',
      '..OGGGGGGO..',
      '...OGDDGO...',
      '....OGGO....',
      '....OGGO....',
      '...OGDDGO...',
      '..OGGGGGGO..',
      '..OOOOOOOO..',
    ],
    {
      O,
      Y: '#fff199',
      F: '#ff7b29',
      R: '#d93829',
      G: '#7d6c64',
      D: '#4a3f3a',
    },
    2,
  );

  // Dark Sorcerer Obelisk (12x18 @ 2x = 24x36)
  bakeGrid(
    scene,
    'prop-obelisk',
    [
      '.....OO.....',
      '....ODDO....',
      '...ODRRDO...',
      '...ODDDDO...',
      '...ODRRDO...',
      '...ODDDDO...',
      '...ODRRDO...',
      '...ODDDDO...',
      '...ODDDDO...',
      '..OODDDDOO..',
      '..ODRRRRDO..',
      '..ODDDDDDO..',
      '.OODDDDDDOO.',
      '.OOOOOOOOOO.',
    ],
    {
      O,
      D: '#39284a',
      R: '#e35699',
    },
    2,
  );

  // Destructible Bagan Terracotta Urn (12x13 @ 2x = 24x26)
  bakeGrid(
    scene,
    'prop-urn',
    [
      '...OOOOOO...',
      '..OGGGGGGO..',
      '...OCCCCO...',
      '..OBBBBBBO..',
      '.OBBYYYYBBO.',
      '.OBBBBBBBBO.',
      '.OBBDDDDBBO.',
      '.OBBDDDDBBO.',
      '..OBBBBBBO..',
      '...OCCCCO...',
      '...OOOOOO...',
    ],
    {
      O,
      G: '#d69c36',
      C: '#803421',
      B: '#b85a3a',
      Y: '#f0b84f',
      D: '#8f3f26',
    },
    2,
  );

  // Treasure Chest Closed & Open (16x13 @ 2x = 32x26)
  bakeGrid(
    scene,
    'prop-chest-closed',
    [
      '..OOOOOOOOOOOO..',
      '.ORRRRRRRRRRRRO.',
      'ORYYYYYYYYYYYYRO',
      'ORRRRRRRRRRRRRRO',
      'OYYYYYYWWYYYYYYO',
      'OYYYYYYGGYYYYYYO',
      'ORRRRRRRRRRRRRRO',
      'ORRRDDDDDDDDRRRO',
      'OYYYYYYYYYYYYYYO',
      '.OOOOOOOOOOOOOO.',
    ],
    {
      O,
      R: '#9c2c2c',
      Y: '#f5c242',
      W: '#fff4bd',
      G: '#bf851d',
      D: '#631919',
    },
    2,
  );

  bakeGrid(
    scene,
    'prop-chest-open',
    [
      '..OOOOOOOOOOOO..',
      '.OYYYYYYYYYYYYO.',
      '.ODDDDDDDDDDDDO.',
      'OYYYYYYWWYYYYYYO',
      'ORRRYYYYYYYYRRRO',
      'OYYYYYYYYYYYYYYO',
      'ORRRRRRRRRRRRRRO',
      'ORRRDDDDDDDDRRRO',
      'OYYYYYYYYYYYYYYO',
      '.OOOOOOOOOOOOOO.',
    ],
    {
      O,
      Y: '#f5c242',
      W: '#ffffff',
      R: '#9c2c2c',
      D: '#241414',
    },
    2,
  );

  // Healing Lotus Shrine (16x18 @ 2x = 32x36)
  bakeGrid(
    scene,
    'prop-shrine',
    [
      '......OOOO......',
      '.....OPPPPO.....',
      '....OPWPPWPO....',
      '.....OPPPPO.....',
      '...OOCCCCCCOO...',
      '..OCWWWWWWWWCO..',
      '..OCCCCCCCCCCO..',
      '...OOGGGGGGOO...',
      '....OGGGGGGO....',
      '....OGGYYGGO....',
      '...OOGGGGGGOO...',
      '..OGGDDDDDDGGO..',
      '..OOOOOOOOOOOO..',
    ],
    {
      O,
      P: '#ff85ba',
      W: '#ffffff',
      C: '#62e6c5',
      G: '#8f847c',
      Y: '#ffd54f',
      D: '#544b45',
    },
    2,
  );

  // Cursed sanctuary totem (14x20 @ 2x = 28x40)
  bakeGrid(
    scene,
    'prop-totem',
    [
      '.....OOOO.....',
      '....ODDDDO....',
      '...ODRRRRDO...',
      '...ODRYYRDO...',
      '...ODRRRRDO...',
      '....ODDDDO....',
      '....ODDDDO....',
      '...OODDDDOO...',
      '...ODRRRRDO...',
      '...ODRYYRDO...',
      '...ODRRRRDO...',
      '...ODDDDDDO...',
      '..OODDDDDDOO..',
      '..ODDDRRDDDO..',
      '..ODDDDDDDDO..',
      '.OODDDDDDDDOO.',
      '.OOOOOOOOOOOO.',
    ],
    {
      O: O,
      D: '#3a2648',
      R: '#d1498f',
      Y: '#ffd1e8',
    },
    2,
  );

  // Doors (Locked & Open, 26x20 @ 2x = 52x40)
  bakeGrid(
    scene,
    'door-locked',
    [
      '....OOOOOOOOOOOOOOOOOO....',
      '..OOBBBBBBBBBBBBBBBBBBOO..',
      '.OBBYYYYYYYYYYYYYYYYYYBBO.',
      '.OBBDDDDDDDDDDDDDDDDDDBBO.',
      '.OBBDSSDDSSDDSSDDSSDDSBBO.',
      '.OBBDDDDDDDDDDDDDDDDDDBBO.',
      '.OBBDDDDDRRRRRRRRDDDDDBBO.',
      '.OBBDDDDDRYYYYYYRDDDDDBBO.',
      '.OBBDDDDDRRRRRRRRDDDDDBBO.',
      '.OBBDDDDDDDDDDDDDDDDDDBBO.',
      '.OBBDSSDDSSDDSSDDSSDDSBBO.',
      '.OBBDDDDDDDDDDDDDDDDDDBBO.',
      '.OOOOOOOOOOOOOOOOOOOOOOOO.',
    ],
    {
      O,
      B: '#9e472d',
      Y: '#e0a43b',
      D: '#382529',
      S: '#573c42',
      R: '#d93644',
    },
    2,
  );

  bakeGrid(
    scene,
    'door-open',
    [
      '....OOOOOOOOOOOOOOOOOO....',
      '..OOBBBBBBBBBBBBBBBBBBOO..',
      '.OBBYYYYYYYYYYYYYYYYYYBBO.',
      '.OBBCCCCCCCCCCCCCCCCCCBBO.',
      '.OBBCWWWWWWWWWWWWWWWWCBBO.',
      '.OBBCWWYYYYYYYYYYYYWWCBBO.',
      '.OBBCWWYWWWWWWWWWWYWWCBBO.',
      '.OBBCWWYWWWWWWWWWWYWWCBBO.',
      '.OBBCWWYYYYYYYYYYYYWWCBBO.',
      '.OBBCWWWWWWWWWWWWWWWWCBBO.',
      '.OBBCCCCCCCCCCCCCCCCCCBBO.',
      '.OBBYYYYYYYYYYYYYYYYYYBBO.',
      '.OOOOOOOOOOOOOOOOOOOOOOOO.',
    ],
    {
      O,
      B: '#9e472d',
      Y: '#ffe066',
      C: '#6be5f5',
      W: '#fff9e0',
    },
    2,
  );

  // Victory Ending Pagoda & Golden Buddha Statue
  bakeGrid(
    scene,
    'victory-pagoda',
    [
      '.........OO.........',
      '.........YY.........',
      '........OYYO........',
      '........OYYO........',
      '.......OYYYYO.......',
      '.......OGGGGO.......',
      '......OYYYYYYO......',
      '......OGGGGGGO......',
      '.....OYYYYYYYYO.....',
      '.....OGGGGGGGGO.....',
      '....OOYYYYYYYYOO....',
      '....OGGGGGGGGGGO....',
      '...OOGGGGYYGGGGOO...',
      '...OGGGGGGGGGGGGO...',
      '..OOGGGDDDDDDGGGOO..',
      '..OYYYYYYYYYYYYYYO..',
      '..OGGGGGGGGGGGGGGO..',
      '.OOGGGDDDDDDDDGGGOO.',
      '.OYYYYYYYYYYYYYYYYO.',
      '.OGGGGGGGGGGGGGGGGO.',
      'OOGGGDDDDDDDDDDGGGOO',
      'OOOOOOOOOOOOOOOOOOOO',
    ],
    {
      O: '#36210c',
      Y: '#fff08a',
      G: '#e0a224',
      D: '#a86b14',
    },
    3,
  );

  bakeGrid(
    scene,
    'victory-buddha',
    [
      '.......OOOO.......',
      '......OYYYYO......',
      '.....OGYYYYGO.....',
      '.....OGGYYGGO.....',
      '.....OGGGGGGO.....',
      '......OGGGGO......',
      '....OOGYYYYGOO....',
      '...OGGYYYYYYGGO...',
      '...OGGGGGGGGGGO...',
      '..OOGGYYYYYYGGOO..',
      '..OGGGYYYYYYGGGO..',
      '..OGGGGGGGGGGGGO..',
      '.OOGGGYYYYYYGGGOO.',
      '.OGGGGGGGGGGGGGGO.',
      '.OOPPPPPPPPPPPPOO.',
      '..OPPWPPPPPPWPPO..',
      '..OOOOOOOOOOOOOO..',
    ],
    {
      O: '#36210c',
      Y: '#fff199',
      G: '#dfa026',
      P: '#ff96c5',
      W: '#fff0f7',
    },
    3,
  );
}

export function generateTileArt(scene: Phaser.Scene): void {
  for (const id of BACKDROP_ORDER) {
    const bd = BACKDROPS[id];
    generateFloorTile(scene, bd);
    generateWallTile(scene, bd);
  }
  generateBaganProps(scene);
}
