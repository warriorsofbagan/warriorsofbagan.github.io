import Phaser from 'phaser';
import { bakeGrid, drawGlowSprite, px, makeCanvas, registerCanvasTexture, type PixelPalette } from './pixelArt.ts';

const O = '#180f18'; // crisp 16-bit dark outline

function bakeTwoFrame(
  scene: Phaser.Scene,
  prefix: string,
  frame0: readonly string[],
  frame1: readonly string[],
  palette: PixelPalette,
  scale = 2,
): void {
  bakeGrid(scene, `${prefix}-0`, frame0, palette, scale);
  bakeGrid(scene, `${prefix}-1`, frame1, palette, scale);
}

function generateHeroes(scene: Phaser.Scene): void {
  // 1. Shwe Nandar (ရွှေနံ့သာ) - Royal Princess Warrior
  bakeTwoFrame(
    scene,
    'hero-shwe-nandar',
    [
      '.......OOOO.......',
      '......OGGGGO......',
      '.....OGYYYYGO.....',
      '.....OHHHHPHO.....',
      '....OHHHHHHHHO....',
      '....OHSSSSSSHO....',
      '....OHSEWWESHO....',
      '....OHSSSSSSHO....',
      '.....OSSSSSSO.....',
      '....OORGGGGROO....',
      '...ORRRYYYYRRRO...',
      '...ORRRRRRRRRRO...',
      '..OSORRRYYRRRROSO.',
      '..OOORRRRRRRRROOO.',
      '....OORRRRRROO....',
      '....ORRRRRRRRO....',
      '....ORRY..YRRO....',
      '....ORRO..ORRO....',
      '....OGGO..OGGO....',
      '....OOOO..OOOO....',
    ],
    [
      '.......OOOO.......',
      '......OGGGGO......',
      '.....OGYYYYGO.....',
      '.....OHHHHPHO.....',
      '....OHHHHHHHHO....',
      '....OHSSSSSSHO....',
      '....OHSEWWESHO....',
      '....OHSSSSSSHO....',
      '.....OSSSSSSO.....',
      '....OORGGGGROO....',
      '...ORRRYYYYRRRO...',
      '...ORRRRRRRRRRO...',
      '..OSORRRYYRRRROSO.',
      '..OOORRRRRRRRROOO.',
      '....OORRRRRROO....',
      '....ORRRRRRRRO....',
      '...ORRYO..ORRO....',
      '...OGGO....ORRO...',
      '...OOOO....OGGO...',
      '...........OOOO...',
    ],
    {
      O,
      G: '#d99b26',
      Y: '#ffe066',
      H: '#241824',
      P: '#ff7eb6',
      S: '#f2c6a0',
      E: '#1e1420',
      W: '#ffffff',
      R: '#b8293d',
    },
  );

  // 2. Thone Pan Hla (သုံးပန်လှ) - Three-Floral Spirit Archer
  bakeTwoFrame(
    scene,
    'hero-thone-pan-hla',
    [
      '.....OPO..OPO.....',
      '....OPPPOPPPPO....',
      '.....OOHHHHOO.....',
      '....OHHHHHHHHO....',
      '....OHSSSSSSHO....',
      '....OHSEWWESHO....',
      '....OHSSSSSSHO....',
      '.....OSSSSSSO.....',
      '....OOEMMMMEOO....',
      '...OEEPPPPPPPEO...',
      '...OEEEEEEEEEEO...',
      '..OSOEEEPPPEEOSO..',
      '..OOOEEEEEEEEOOO..',
      '....OOEEEEEEOO....',
      '....OPPPPPPPPO....',
      '....OPPP..PPPO....',
      '....OPPO..OPPO....',
      '....OEEO..OEEO....',
      '....OOOO..OOOO....',
    ],
    [
      '.....OPO..OPO.....',
      '....OPPPOPPPPO....',
      '.....OOHHHHOO.....',
      '....OHHHHHHHHO....',
      '....OHSSSSSSHO....',
      '....OHSEWWESHO....',
      '....OHSSSSSSHO....',
      '.....OSSSSSSO.....',
      '....OOEMMMMEOO....',
      '...OEEPPPPPPPEO...',
      '...OEEEEEEEEEEO...',
      '..OSOEEEPPPEEOSO..',
      '..OOOEEEEEEEEOOO..',
      '....OOEEEEEEOO....',
      '....OPPPPPPPPO....',
      '...OPPO....PPPO...',
      '...OEEO....OPPO...',
      '...OOOO....OEEO...',
      '...........OOOO...',
    ],
    {
      O,
      P: '#ff7eb6',
      H: '#281d2b',
      S: '#f4cbb0',
      E: '#228b6b',
      W: '#ffffff',
      M: '#ffd86b',
    },
  );

  // 3. Shin Kwa (ရှင်ကွ) - Wise Bagan Ascetic
  bakeTwoFrame(
    scene,
    'hero-shin-kwa',
    [
      '......OOOOOO......',
      '.....OHHHHHHO.....',
      '....OWWWWWWWWO....',
      '....OSSSSSSSSO....',
      '....OSSGYYGSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '....OOMMMMMMOO....',
      '...OMMAAAAAAAMO...',
      '...OMMMMMMMMMMO...',
      '..OSOMMAYYAAMMOSO.',
      '..OOOMMMMMMMMOOOO.',
      '....OOMMMMMMOO....',
      '....OAAAAAAAAO....',
      '....OAAA..AAAO....',
      '....OAAO..OAAO....',
      '....OSSO..OSSO....',
      '....OOOO..OOOO....',
    ],
    [
      '......OOOOOO......',
      '.....OHHHHHHO.....',
      '....OWWWWWWWWO....',
      '....OSSSSSSSSO....',
      '....OSSGYYGSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '....OOMMMMMMOO....',
      '...OMMAAAAAAAMO...',
      '...OMMMMMMMMMMO...',
      '..OSOMMAYYAAMMOSO.',
      '..OOOMMMMMMMMOOOO.',
      '....OOMMMMMMOO....',
      '....OAAAAAAAAO....',
      '...OAAAO..OAAO....',
      '...OSSO....OAAO...',
      '...OOOO....OSSO...',
      '...........OOOO...',
    ],
    {
      O,
      H: '#cfd8dc',
      W: '#f5f2e6',
      S: '#e0ad84',
      G: '#62e6c5',
      Y: '#ffe47a',
      E: '#1f1814',
      M: '#c97828',
      A: '#7a2c24',
    },
  );

  // 4. Min Mahagiri (မင်းမဟာဂီရိ) - Mighty Blacksmith Nat
  bakeTwoFrame(
    scene,
    'hero-min-mahagiri',
    [
      '.....OOOOOOOO.....',
      '....ORRRRRRRROO...',
      '...ORRYYYYYYRRRO..',
      '....OSSSSSSSSO....',
      '....OSEWSSWESO....',
      '....OSSMMMMSSO....',
      '.....OSSSSSSO.....',
      '..OOOBBBBBBBBOOO..',
      '.OSSOBBYYYYBBOSSO.',
      '.OSSOBBBBBBBBOSSO.',
      '.OOOOBBDDDDDBOOOO.',
      '...OODDDDDDDDOO...',
      '...OODDDDDDDDOO...',
      '...OOTTTTTTTTOO...',
      '...OOTT....TTOO...',
      '...OOTO....OTOO...',
      '...OBBO....OBBO...',
      '...OOOO....OOOO...',
    ],
    [
      '.....OOOOOOOO.....',
      '....ORRRRRRRROO...',
      '...ORRYYYYYYRRRO..',
      '....OSSSSSSSSO....',
      '....OSEWSSWESO....',
      '....OSSMMMMSSO....',
      '.....OSSSSSSO.....',
      '..OOOBBBBBBBBOOO..',
      '.OSSOBBYYYYBBOSSO.',
      '.OSSOBBBBBBBBOSSO.',
      '.OOOOBBDDDDDBOOOO.',
      '...OODDDDDDDDOO...',
      '...OODDDDDDDDOO...',
      '...OOTTTTTTTTOO...',
      '..OTTO......TTOO..',
      '..OBBO......OTOO..',
      '..OOOO......OBBO..',
      '............OOOO..',
    ],
    {
      O,
      R: '#c83434',
      Y: '#ffbf47',
      S: '#d99b6c',
      E: '#1a1210',
      W: '#ffffff',
      M: '#3b241c',
      B: '#7a5238',
      D: '#4a4a58',
      T: '#8a3926',
    },
  );

  // 5. Shwe Phyin Brothers (ရွှေဖျင်းညီနောင်) - Royal Twin Warriors
  bakeTwoFrame(
    scene,
    'hero-shwe-phyin',
    [
      '....OO....OO......',
      '...OYYO..OYYO.....',
      '....OGGGGGGO......',
      '....OGBBBBGO......',
      '....OSSSSSSO......',
      '....OSEWWESO......',
      '....OSSSSSSO......',
      '.....OSSSSO.......',
      '...OOBBYYBBOO.....',
      '..OBBBRRRRBBBO....',
      '..OBBBBBBBBBBO....',
      '.OSOBBYYYYBBOSO...',
      '.OOOBBBBBBBBOOO...',
      '....OORRRROO......',
      '....OBBBBBBO......',
      '....OBB..BBO......',
      '....OBO..OBO......',
      '....OGO..OGO......',
      '....OOO..OOO......',
    ],
    [
      '....OO....OO......',
      '...OYYO..OYYO.....',
      '....OGGGGGGO......',
      '....OGBBBBGO......',
      '....OSSSSSSO......',
      '....OSEWWESO......',
      '....OSSSSSSO......',
      '.....OSSSSO.......',
      '...OOBBYYBBOO.....',
      '..OBBBRRRRBBBO....',
      '..OBBBBBBBBBBO....',
      '.OSOBBYYYYBBOSO...',
      '.OOOBBBBBBBBOOO...',
      '....OORRRROO......',
      '....OBBBBBBO......',
      '...OBBO..OBBO.....',
      '...OGOO...OBO.....',
      '...OOO....OGO.....',
      '..........OOO.....',
    ],
    {
      O,
      Y: '#ffe066',
      G: '#d49a2a',
      B: '#2d6fb8',
      S: '#f0c099',
      E: '#1a1624',
      W: '#ffffff',
      R: '#d63e4a',
    },
  );

  // 6. Kyansittha (ကျန်စစ်သား) - Golden General
  bakeTwoFrame(
    scene,
    'hero-kyansittha',
    [
      '......OOOOOO......',
      '.....OYYYYYYO.....',
      '....OGGGGGGGGO....',
      '....OGSSSSSSGO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '...OOGGYYYYGGOO...',
      '..OGGGRRRRRRGGGO..',
      '..OGGGGGGGGGGGGO..',
      '.OSOGGYYYYYYGGOSO.',
      '.OOOGGGGGGGGGGOOO.',
      '....OORRRRRROO....',
      '....OGGGGGGGGO....',
      '....OGG....GGO....',
      '....OGO....OGO....',
      '....OYO....OYO....',
      '....OOO....OOO....',
    ],
    [
      '......OOOOOO......',
      '.....OYYYYYYO.....',
      '....OGGGGGGGGO....',
      '....OGSSSSSSGO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '...OOGGYYYYGGOO...',
      '..OGGGRRRRRRGGGO..',
      '..OGGGGGGGGGGGGO..',
      '.OSOGGYYYYYYGGOSO.',
      '.OOOGGGGGGGGGGOOO.',
      '....OORRRRRROO....',
      '....OGGGGGGGGO....',
      '...OGGO....OGGO...',
      '...OYOO.....OGO...',
      '...OOO......OYO...',
      '............OOO...',
    ],
    { O, Y: '#ffe066', G: '#d99a26', S: '#ebbc94', E: '#1e141a', W: '#ffffff', R: '#c92a3b' },
  );

  // 7. Nga Htwe Yu (ငထွေးရူး) - Agile Palm Climber
  bakeTwoFrame(
    scene,
    'hero-nga-htwe-yu',
    [
      '.....OOOOOOOO.....',
      '....OLLLLLLLLOO...',
      '....OLHHHHHLLLO...',
      '....OSSSSSSSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '...OOLGGGGGGGOO...',
      '..OLLGGGGGGGGLLO..',
      '..OGGGGGGGGGGGGO..',
      '.OSOGGLLLLLLGGOSO.',
      '.OOOGGGGGGGGGGOOO.',
      '....OOTTTTTTOO....',
      '....OTTTTTTTTO....',
      '....OTT....TTO....',
      '....OTO....OTO....',
      '....OGO....OGO....',
      '....OOO....OOO....',
    ],
    [
      '.....OOOOOOOO.....',
      '....OLLLLLLLLOO...',
      '....OLHHHHHLLLO...',
      '....OSSSSSSSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '...OOLGGGGGGGOO...',
      '..OLLGGGGGGGGLLO..',
      '..OGGGGGGGGGGGGO..',
      '.OSOGGLLLLLLGGOSO.',
      '.OOOGGGGGGGGGGOOO.',
      '....OOTTTTTTOO....',
      '....OTTTTTTTTO....',
      '...OTTO....OTTO...',
      '...OGOO.....OTO...',
      '...OOO......OGO...',
      '............OOO...',
    ],
    { O, L: '#9ef078', H: '#261a14', S: '#dea67c', E: '#1c1410', W: '#ffffff', G: '#3b8248', T: '#5c3c24' },
  );

  // 8. Nga Lon Letpe (ငလုံးလက်ဖယ်) - Mighty Plough Hero
  bakeTwoFrame(
    scene,
    'hero-nga-lon-letpe',
    [
      '.....OOOOOOOO.....',
      '....OTTTTTTTTOO...',
      '...OTYYYYYYYYTTO..',
      '....OSSSSSSSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '..OOOBBBBBBBBOOO..',
      '.OSSOBBTTTTBBOSSO.',
      '.OSSOBBBBBBBBOSSO.',
      '.OOOOBBDDDDDBOOOO.',
      '...OODDDDDDDDOO...',
      '...OOTTTTTTTTOO...',
      '...OOTT....TTOO...',
      '...OOTO....OTOO...',
      '...OBBO....OBBO...',
      '...OOOO....OOOO...',
    ],
    [
      '.....OOOOOOOO.....',
      '....OTTTTTTTTOO...',
      '...OTYYYYYYYYTTO..',
      '....OSSSSSSSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '..OOOBBBBBBBBOOO..',
      '.OSSOBBTTTTBBOSSO.',
      '.OSSOBBBBBBBBOSSO.',
      '.OOOOBBDDDDDBOOOO.',
      '...OODDDDDDDDOO...',
      '...OOTTTTTTTTOO...',
      '..OTTO......TTOO..',
      '..OBBO......OTOO..',
      '..OOOO......OBBO..',
      '............OOOO..',
    ],
    { O, T: '#d99b52', Y: '#ffd54f', S: '#d4956a', E: '#1c120e', W: '#ffffff', B: '#875836', D: '#54341e' },
  );

  // 9. Nyaung-U Hpi (ညောင်ဦးဖီး) - Irrawaddy River Swimmer
  bakeTwoFrame(
    scene,
    'hero-nyaung-u-hpi',
    [
      '.....OOOOOOOO.....',
      '....OCCCCCCCCOO...',
      '....OCHHHHHCCCO...',
      '....OSSSSSSSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '...OOBBCCCCBBOO...',
      '..OBBBWWWWWWBBBO..',
      '..OBBBBBBBBBBBBO..',
      '.OSOBBCCCCCCBBOSO.',
      '.OOOBBBBBBBBBBOOO.',
      '....OOBBBBBBOO....',
      '....OBBBBBBBBO....',
      '....OBB....BBO....',
      '....OBO....OBO....',
      '....OCO....OCO....',
      '....OOO....OOO....',
    ],
    [
      '.....OOOOOOOO.....',
      '....OCCCCCCCCOO...',
      '....OCHHHHHCCCO...',
      '....OSSSSSSSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '...OOBBCCCCBBOO...',
      '..OBBBWWWWWWBBBO..',
      '..OBBBBBBBBBBBBO..',
      '.OSOBBCCCCCCBBOSO.',
      '.OOOBBBBBBBBBBOOO.',
      '....OOBBBBBBOO....',
      '....OBBBBBBBBO....',
      '...OBBO....OBBO...',
      '...OCOO.....OBO...',
      '...OOO......OCO...',
      '............OOO...',
    ],
    { O, C: '#56d8f5', H: '#1f1c29', S: '#e3b088', E: '#181822', W: '#ffffff', B: '#20638c' },
  );

  // 10. Shin Arahan (ရှင်အရဟံ) - Radiant Dhamma Elder
  bakeTwoFrame(
    scene,
    'hero-shin-arahan',
    [
      '......OOOOOO......',
      '.....OSSSSSSO.....',
      '....OSSSSSSSSO....',
      '....OSSGYYGSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '....OOYYYYYYOO....',
      '...OYYMMMMMMMYY...',
      '...OMMMMMMMMMMO...',
      '..OSOMMYYYYMMMOSO.',
      '..OOOMMMMMMMMOOOO.',
      '....OOMMMMMMOO....',
      '....OMMMMMMMMO....',
      '....OMM....MMO....',
      '....OMO....OMO....',
      '....OYO....OYO....',
      '....OOO....OOO....',
    ],
    [
      '......OOOOOO......',
      '.....OSSSSSSO.....',
      '....OSSSSSSSSO....',
      '....OSSGYYGSSO....',
      '....OSEWSSWESO....',
      '....OSSSSSSSSO....',
      '.....OSSSSSSO.....',
      '....OOYYYYYYOO....',
      '...OYYMMMMMMMYY...',
      '...OMMMMMMMMMMO...',
      '..OSOMMYYYYMMMOSO.',
      '..OOOMMMMMMMMOOOO.',
      '....OOMMMMMMOO....',
      '....OMMMMMMMMO....',
      '...OMMO....OMMO...',
      '...OYOO.....OMO...',
      '...OOO......OYO...',
      '............OOO...',
    ],
    { O, S: '#ecc096', G: '#ffe07d', Y: '#ffd54f', E: '#241810', W: '#ffffff', M: '#c46b21' },
  );

  // 11. Popa Medaw (ပုပ္ပားမယ်တော်) - Champak Blossom Spirit
  bakeTwoFrame(
    scene,
    'hero-popa-medaw',
    [
      '.....OPO..OPO.....',
      '....OYYPOPPYYO....',
      '.....OOHHHHOO.....',
      '....OHHHHHHHHO....',
      '....OHSSSSSSHO....',
      '....OHSEWWESHO....',
      '....OHSSSSSSHO....',
      '.....OSSSSSSO.....',
      '....OOPYYYYPOO....',
      '...OPPPPPPPPPPO...',
      '...OPPRRRRRRPPO...',
      '..OSOPPPYYPPPOSO..',
      '..OOOPPPPPPPPOOO..',
      '....OORRRRRROO....',
      '....ORRRRRRRRO....',
      '....ORR....RRO....',
      '....ORO....ORO....',
      '....OYO....OYO....',
      '....OOO....OOO....',
    ],
    [
      '.....OPO..OPO.....',
      '....OYYPOPPYYO....',
      '.....OOHHHHOO.....',
      '....OHHHHHHHHO....',
      '....OHSSSSSSHO....',
      '....OHSEWWESHO....',
      '....OHSSSSSSHO....',
      '.....OSSSSSSO.....',
      '....OOPYYYYPOO....',
      '...OPPPPPPPPPPO...',
      '...OPPRRRRRRPPO...',
      '..OSOPPPYYPPPOSO..',
      '..OOOPPPPPPPPOOO..',
      '....OORRRRRROO....',
      '....ORRRRRRRRO....',
      '...ORRO....ORRO...',
      '...OYOO.....ORO...',
      '...OOO......OYO...',
      '............OOO...',
    ],
    { O, P: '#ff8ec7', Y: '#ffe875', H: '#241724', S: '#f2c7aa', E: '#1e141c', W: '#ffffff', R: '#a63268' },
  );

  // 12. Koe Myo Shin (ကိုးမြို့ရှင်) - White-Steed Nat General
  bakeTwoFrame(
    scene,
    'hero-koe-myo-shin',
    [
      '.......OOOO.......',
      '......OYYYYO......',
      '.....OWWWWWWO.....',
      '....OHHHHHHHHO....',
      '....OHSSSSSSHO....',
      '....OHSEWWESHO....',
      '....OHSSSSSSHO....',
      '.....OSSSSSSO.....',
      '...OOWWYYYYWWOO...',
      '..OWWWVVVVVVWWWO..',
      '..OWWWWWWWWWWWWO..',
      '.OSOWWYYYYYYWWOSO.',
      '.OOOWWWWWWWWWWO0O.'.replace('0', 'O'),
      '....OOVVVVVVOO....',
      '....OWWWWWWWWO....',
      '....OWW....WWO....',
      '....OWO....OWO....',
      '....OYO....OYO....',
      '....OOO....OOO....',
    ],
    [
      '.......OOOO.......',
      '......OYYYYO......',
      '.....OWWWWWWO.....',
      '....OHHHHHHHHO....',
      '....OHSSSSSSHO....',
      '....OHSEWWESHO....',
      '....OHSSSSSSHO....',
      '.....OSSSSSSO.....',
      '...OOWWYYYYWWOO...',
      '..OWWWVVVVVVWWWO..',
      '..OWWWWWWWWWWWWO..',
      '.OSOWWYYYYYYWWOSO.',
      '.OOOWWWWWWWWWWO0O.'.replace('0', 'O'),
      '....OOVVVVVVOO....',
      '....OWWWWWWWWO....',
      '...OWWO....OWWO...',
      '...OYOO.....OWO...',
      '...OOO......OYO...',
      '............OOO...',
    ],
    { O, Y: '#ffe066', W: '#e6e4f7', H: '#221d2e', S: '#f0c4a0', E: '#1a1524', V: '#63529c' },
  );
}

function generateEnemies(scene: Phaser.Scene): void {
  // 1. Bilu (ဘီလူး) - Horned Ogre
  bakeTwoFrame(
    scene,
    'enemy-bilu',
    [
      '...OO........OO...',
      '..OWWO......OWWO..',
      '..OGGGOOOOOOGGGO..',
      '..OGGGGGGGGGGGGO..',
      '..OGGAAAGGAAAGGO..',
      '..OGGWWGGGGWWGGO..',
      '..OGGGGGGGGGGGGO..',
      '..OGOWWGOGOWWGGO..',
      '.OYYGGGGGGGGGGYYO.',
      'OYYGGGGDDDDGGGGYYO',
      'OOOGGGDDDDDDGGGOOO',
      '..OGGGGGGGGGGGGO..',
      '..OGGDDDDDDDDGGO..',
      '..OGGGG....GGGGO..',
      '..ODDD......DDDO..',
      '..OOOO......OOOO..',
    ],
    [
      '...OO........OO...',
      '..OWWO......OWWO..',
      '..OGGGOOOOOOGGGO..',
      '..OGGGGGGGGGGGGO..',
      '..OGGAAAGGAAAGGO..',
      '..OGGWWGGGGWWGGO..',
      '..OGGGGGGGGGGGGO..',
      '..OGOWWGOGOWWGGO..',
      '.OYYGGGGGGGGGGYYO.',
      'OYYGGGGDDDDGGGGYYO',
      'OOOGGGDDDDDDGGGOOO',
      '..OGGGGGGGGGGGGO..',
      '..OGGDDDDDDDDGGO..',
      '.OGGGG......GGGGO.',
      '.ODDD........DDDO.',
      '.OOOO........OOOO.',
    ],
    {
      O,
      W: '#fff4d4',
      G: '#3c8c42',
      A: '#ff9d2e',
      Y: '#d4a337',
      D: '#244d28',
    },
  );

  // 2. Tathe (တစ္ဆေ) - Gaunt Hungry Ghost
  bakeTwoFrame(
    scene,
    'enemy-tathe',
    [
      '.....OOOOOOOO.....',
      '....OGGGGGGGGO....',
      '...OGGLLLLLLGGO...',
      '...OGOOOGGOOOGO...',
      '...OGOWOGGOWOGO...',
      '...OGGGGGGGGGGO...',
      '....OGGOOOOGGO....',
      '..OOOGGGGGGGGOOO..',
      '.OGGOGGDDDDGGOGGO.',
      '.OG.OGGDDDDGG.OG..',
      '....OGGGGGGGGO....',
      '....OGGDDDDGGO....',
      '....OG.OGG.OGO....',
      '....O...OO..O.....',
    ],
    [
      '.....OOOOOOOO.....',
      '....OGGGGGGGGO....',
      '...OGGLLLLLLGGO...',
      '...OGOOOGGOOOGO...',
      '...OGOWOGGOWOGO...',
      '...OGGGGGGGGGGO...',
      '....OGGOOOOGGO....',
      '.OOOOGGGGGGGGOOOO.',
      'OGG.OGGDDDDGG.OGGO',
      'OG..OGGDDDDGG..OG.',
      '....OGGGGGGGGO....',
      '...OGG.DDDD.GGO...',
      '...OG..OGGO..OG...',
      '.......OO.........',
    ],
    {
      O,
      G: '#53b87d',
      L: '#8cf0b2',
      W: '#d8ffe8',
      D: '#2a6144',
    },
  );

  // 3. Thaye (သရဲ) - Haunting Spectral Phantom
  bakeTwoFrame(
    scene,
    'enemy-thaye',
    [
      '.......OOOO.......',
      '......OCCCCO......',
      '....OOCCCCCCOO....',
      '...OCCLLLLLLCCO...',
      '...OCWWCCCCWWCO...',
      '...OCOOCCCCOOCO...',
      '...OCCCCCCCCCCO...',
      '..OOCCLLLLLLCCOO..',
      '..OCCCCCCCCCCCCO..',
      '...OCCDDDDDDCCO...',
      '...OCC.OCCO.CCO...',
      '....OC..OO..CO....',
      '.....O......O.....',
    ],
    [
      '......OOOO........',
      '.....OCCCCO.......',
      '....OOCCCCCCOO....',
      '...OCCLLLLLLCCO...',
      '...OCWWCCCCWWCO...',
      '...OCOOCCCCOOCO...',
      '...OCCCCCCCCCCO...',
      '..OOCCLLLLLLCCOO..',
      '..OCCCCCCCCCCCCO..',
      '...OCCDDDDDDCCO...',
      '....OCC.OO.CCO....',
      '.....OC....CO.....',
      '......O....O......',
    ],
    {
      O: '#142b3b',
      C: '#4bc6e8',
      L: '#aef2ff',
      W: '#ffffff',
      D: '#257091',
    },
  );

  // 4. Pritta (ပြိတ္တာ) - Tormented Ember Spirit
  bakeTwoFrame(
    scene,
    'enemy-pritta',
    [
      '.....OOOOOOOO.....',
      '....OPPPPPPPPO....',
      '...OPDDDDDDDDPO...',
      '...OPDEEOOEEDPO...',
      '...OPDDDDDDDDPO...',
      '....OPDDDDDDPO....',
      '..OOOPPPPPPPPOOO..',
      '.OPPOPPYYYYPPOPPO.',
      '.OP..PPYYYYPP..PO.',
      '.....PPPPPPPP.....',
      '.....PPDDDDPP.....',
      '....OPP....PPO....',
      '....OPO....OPO....',
    ],
    [
      '.....OOOOOOOO.....',
      '....OPPPPPPPPO....',
      '...OPDDDDDDDDPO...',
      '...OPDEEOOEEDPO...',
      '...OPDDDDDDDDPO...',
      '....OPDDDDDDPO....',
      '.OOOOPPPPPPPPOOOO.',
      'OPPO.PPYYYYPP.OPPO',
      'OP...PPYYYYPP...PO',
      '.....PPPPPPPP.....',
      '.....PPDDDDPP.....',
      '.....PPO..OPP.....',
      '.....OPO..OPO.....',
    ],
    {
      O,
      P: '#6b3b8c',
      D: '#381e4f',
      E: '#ff6699',
      Y: '#ff944d',
    },
  );

  // 5. Wizzar (ဝိဇ္ဇာ) - Dark Bagan Sorcerer
  bakeTwoFrame(
    scene,
    'enemy-wizzar',
    [
      '.......OOOO.......',
      '......ORRRRO......',
      '.....ORRRRRRO.....',
      '....OIIIIIIIIO....',
      '..OOIIIIIIIIIIOO..',
      '...OIIIIIIIIIIO...',
      '....OIRR..RRIO....',
      '....OIIIIIIIII....',
      '....OOMMMMMMOO....',
      '...OIIYYYYYYIIO...',
      '...OIIIIIIIIIIO..O',
      '..OIIIDDDDDDIIIOEO',
      '..OOIIDDDDDDIIIO.O',
      '....OIIIIIIIIO....',
      '....OIDDDDDDIO....',
      '....OIIO..OIIO....',
      '....OOOO..OOOO....',
    ],
    [
      '.......OOOO.......',
      '......ORRRRO......',
      '.....ORRRRRRO.....',
      '....OIIIIIIIIO....',
      '..OOIIIIIIIIIIOO..',
      '...OIIIIIIIIIIO...',
      '....OIRR..RRIO....',
      '....OIIIIIIIII....',
      '....OOMMMMMMOO....',
      '...OIIYYYYYYIIO...',
      '...OIIIIIIIIIIO.OO',
      '..OIIIDDDDDDIIIOEO',
      '..OOIIDDDDDDIIIOOO',
      '....OIIIIIIIIO....',
      '....OIDDDDDDIO....',
      '...OIIO....OIIO...',
      '...OOOO....OOOO...',
    ],
    {
      O,
      R: '#ff4d6d',
      I: '#342454',
      M: '#913b68',
      Y: '#ffd166',
      D: '#1d1233',
      E: '#ff66aa',
    },
  );
}

function generateBosses(scene: Phaser.Scene): void {
  // 1. Mana (မာန) - Golden Crowned Colossus of Pride (24x26 at scale 2.5 -> 60x65)
  bakeTwoFrame(
    scene,
    'boss-mana',
    [
      '..........OOOO..........',
      '.........OYYYYO.........',
      '.......OOGYYYYGOO.......',
      '......OGGGYYYYGGGO......',
      '....OOGGGYYYYYYGGGOO....',
      '....OGGGGGGGGGGGGGGO....',
      '.....ODDDDDDDDDDDDO.....',
      '.....ODDRRDDDDDRRDO.....',
      '.....ODDDDDDDDDDDDO.....',
      '......ODDDGGGGDDDO......',
      '..OOOOGGGGGGGGGGGGOOOO..',
      '.OYYYYGRRRRRRRRRRGYYYYO.',
      '.OGGGGGGGGGGGGGGGGGGGGO.',
      '.OGGDDDGGYYYYYYGGDDDGG0.'.replace('0', 'O'),
      '.OOOGGGGGYYYYYYGGGGGOOO.',
      '...ORRRGGGGGGGGGGGRRRO..',
      '...ORRRGGDDDDDDGGGRRRO..',
      '...ORRRGGDDDDDDGGGRRRO..',
      '....OOOGGGGGGGGGGOOO....',
      '.....OOGGGO..OGGGOO.....',
      '.....OGGGO....OGGGO.....',
      '.....ODDD......DDDO.....',
      '.....OOOO......OOOO.....',
    ],
    [
      '..........OOOO..........',
      '.........OYYYYO.........',
      '.......OOGYYYYGOO.......',
      '......OGGGYYYYGGGO......',
      '....OOGGGYYYYYYGGGOO....',
      '....OGGGGGGGGGGGGGGO....',
      '.....ODDDDDDDDDDDDO.....',
      '.....ODDRRDDDDDRRDO.....',
      '.....ODDDDDDDDDDDDO.....',
      '......ODDDGGGGDDDO......',
      '..OOOOGGGGGGGGGGGGOOOO..',
      '.OYYYYGRRRRRRRRRRGYYYYO.',
      '.OGGGGGGGGGGGGGGGGGGGGO.',
      '.OGGDDDGGYYYYYYGGDDDGG0.'.replace('0', 'O'),
      '.OOOGGGGGYYYYYYGGGGGOOO.',
      '...ORRRGGGGGGGGGGGRRRO..',
      '...ORRRGGDDDDDDGGGRRRO..',
      '...ORRRGGDDDDDDGGGRRRO..',
      '....OOOGGGGGGGGGGOOO....',
      '....OOGGGO....OGGGOO....',
      '....OGGGO......OGGGO....',
      '....ODDD........DDDO....',
      '....OOOO........OOOO....',
    ],
    {
      O,
      Y: '#ffea75',
      G: '#d49a2a',
      D: '#2b1c2e',
      R: '#c92a42',
    },
    2,
  );

  // 2. Lawba (လောဘ) - Cursed Gold & Jade Fiend of Greed
  bakeTwoFrame(
    scene,
    'boss-lawba',
    [
      '......OO....OO....OO....',
      '.....OYYO..OYYO..OYYO...',
      '....OGGGGGGGGGGGGGGGGO..',
      '...OGGEEEEEEEEEEEEEEGGO.',
      '...OGEWWGGGGGGGGGGWWEGO.',
      '...OGGGGGGGGGGGGGGGGGGO.',
      '....OGGGGYYYYYYYYGGGGO..',
      '..OOOGGDDDDDDDDDDDDGGOOO',
      '.OYYYGGDYYYYYYYYYYDGGYYO',
      'OYYGGGGDYYGGGGGGYYDGGGYY',
      'OYYGGGGGGGGGGGGGGGGGGGYY',
      '.OOOGGGGGGYYYYYYGGGGGOOO',
      '..OGGGGDDDDDDDDDDDDGGGGO',
      '..OGGGGGGGGGGGGGGGGGGGGO',
      '...OOGGGGGOOOOOOGGGGGOO.',
      '....OGGGGO......OGGGGO..',
      '....ODDDDO......ODDDDO..',
      '....OOOOOO......OOOOOO..',
    ],
    [
      '......OO....OO....OO....',
      '.....OYYO..OYYO..OYYO...',
      '....OGGGGGGGGGGGGGGGGO..',
      '...OGGEEEEEEEEEEEEEEGGO.',
      '...OGEWWGGGGGGGGGGWWEGO.',
      '...OGGGGGGGGGGGGGGGGGGO.',
      '....OGGGGYYYYYYYYGGGGO..',
      '.OOOOGGDDDDDDDDDDDDGGOOO',
      'OYYYYGGDYYYYYYYYYYDGGYYY',
      'OYYGGGGDYYGGGGGGYYDGGGYY',
      'OYYGGGGGGGGGGGGGGGGGGGYY',
      '.OOOGGGGGGYYYYYYGGGGGOOO',
      '..OGGGGDDDDDDDDDDDDGGGGO',
      '..OGGGGGGGGGGGGGGGGGGGGO',
      '...OOGGGGGOOOOOOGGGGGOO.',
      '...OGGGGO........OGGGGO.',
      '...ODDDDO........ODDDDO.',
      '...OOOOOO........OOOOOO.',
    ],
    {
      O,
      Y: '#ffd84d',
      G: '#2a805b',
      E: '#69f0ae',
      W: '#ffffff',
      D: '#193d30',
    },
    2,
  );

  // 3. Dawtha (ဒေါသ) - Blazing Asura of Wrath
  bakeTwoFrame(
    scene,
    'boss-dawtha',
    [
      '..OO................OO..',
      '.OYYO..............OYYO.',
      '.ORRYO....OOOO....OYRRO.',
      '..ORRROOORRRRRROOORRRO..',
      '...ORRRRRFFFFFFRRRRRO...',
      '....ORRDDFFFFFFDDRRO....',
      '....ORDWWFFFFFFWWDRO....',
      '....ORRRRRRRRRRRRRRO....',
      '.....ORRRDDDDDDRRRO.....',
      '..OOODDDDDDDDDDDDDDOOO..',
      '.OFRRDDDDFFFFFFDDDDRRFO.',
      'OFFRDDDDFFFFFFFFDDDDRFFO',
      'OOORDDDDFFFFFFFFDDDDOOOO',
      '..ODDDDDDFFFFFFDDDDDDO..',
      '...ORRRRRRRRRRRRRRRRO...',
      '...ORRRDDDOOOODDDRRRO...',
      '...ORRRDO......ODRRRO...',
      '...ODDDDO......ODDDDO...',
      '...OOOOOO......OOOOOO...',
    ],
    [
      '.OO..................OO.',
      'OYYO................OYYO',
      '.ORRYO....OOOO....OYRRO.',
      '..ORRROOORRRRRROOORRRO..',
      '...ORRRRRFFFFFFRRRRRO...',
      '....ORRDDFFFFFFDDRRO....',
      '....ORDWWFFFFFFWWDRO....',
      '....ORRRRRRRRRRRRRRO....',
      '.....ORRRDDDDDDRRRO.....',
      '..OOODDDDDDDDDDDDDDOOO..',
      '.OFRRDDDDFFFFFFDDDDRRFO.',
      'OFFRDDDDFFFFFFFFDDDDRFFO',
      'OOORDDDDFFFFFFFFDDDDOOOO',
      '..ODDDDDDFFFFFFDDDDDDO..',
      '...ORRRRRRRRRRRRRRRRO...',
      '..ORRRDDDO....ODDDRRRO..',
      '..ORRRDO........ODRRRO..',
      '..ODDDDO........ODDDDO..',
      '..OOOOOO........OOOOOO..',
    ],
    {
      O,
      Y: '#ffea75',
      R: '#c92a35',
      F: '#ff7a29',
      D: '#2a161c',
      W: '#fff4cc',
    },
    2,
  );
}

function generateProjectilesAndPickups(scene: Phaser.Scene): void {
  // Golden crescent sword wave
  {
    const { canvas, ctx } = makeCanvas(28, 32);
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.35)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(8, 16, 13, -1.05, 1.05);
    ctx.stroke();

    ctx.strokeStyle = '#ffcf40';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(8, 16, 13, -0.95, 0.95);
    ctx.stroke();

    ctx.strokeStyle = '#fff9d6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(9, 16, 13, -0.8, 0.8);
    ctx.stroke();
    registerCanvasTexture(scene, 'proj-slash', canvas);
  }

  // Spirit Arrow
  drawGlowSprite(
    scene,
    'proj-arrow',
    22,
    'rgba(255, 126, 182, 0)',
    'rgba(255, 126, 182, 0.35)',
    '#ffd9eb',
    (ctx, cx, cy) => {
      px(ctx, cx - 7, cy - 1, '#ff7eb6', 11, 2);
      px(ctx, cx + 3, cy - 3, '#fff0f7', 3, 6);
      px(ctx, cx + 5, cy - 1, '#ffffff', 4, 2);
    },
  );

  // Sanctuary Orb
  drawGlowSprite(
    scene,
    'proj-orb',
    20,
    'rgba(98, 230, 197, 0)',
    'rgba(98, 230, 197, 0.45)',
    '#ffffff',
    (ctx, cx, cy) => {
      px(ctx, cx - 3, cy - 3, '#62e6c5', 6, 6);
      px(ctx, cx - 2, cy - 2, '#e8fff9', 4, 4);
    },
  );

  // Shockwave Ring
  drawGlowSprite(
    scene,
    'proj-wave',
    32,
    'rgba(255, 140, 66, 0)',
    'rgba(255, 140, 66, 0.4)',
    '#ffd699',
    (ctx, cx, cy) => {
      ctx.strokeStyle = '#ff9642';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fff1cc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.stroke();
    },
  );

  // Twin Spear Bolt
  drawGlowSprite(
    scene,
    'proj-spear',
    24,
    'rgba(96, 184, 255, 0)',
    'rgba(96, 184, 255, 0.38)',
    '#d9f0ff',
    (ctx, cx, cy) => {
      px(ctx, cx - 8, cy - 1, '#4ea8ff', 13, 2);
      px(ctx, cx + 4, cy - 2, '#ffffff', 5, 4);
    },
  );

  // Chakram
  drawGlowSprite(
    scene,
    'proj-chakram',
    22,
    'rgba(255, 220, 94, 0)',
    'rgba(255, 220, 94, 0.35)',
    '#fff5cc',
    (ctx, cx, cy) => {
      ctx.strokeStyle = '#ffd242';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.stroke();
    },
  );

  // Ember
  drawGlowSprite(
    scene,
    'proj-ember',
    18,
    'rgba(255, 92, 51, 0)',
    'rgba(255, 110, 64, 0.45)',
    '#fff3cc',
    (ctx, cx, cy) => {
      px(ctx, cx - 3, cy - 3, '#ff6e40', 6, 6);
      px(ctx, cx - 1, cy - 1, '#fff3cc', 3, 3);
    },
  );

  // Trident wave
  drawGlowSprite(
    scene,
    'proj-trident',
    22,
    'rgba(77, 208, 225, 0)',
    'rgba(77, 208, 225, 0.4)',
    '#e0fcff',
    (ctx, cx, cy) => {
      px(ctx, cx - 6, cy - 2, '#4dd0e1', 10, 4);
      px(ctx, cx + 2, cy - 4, '#ffffff', 4, 8);
    },
  );

  // Enemy projectiles (glowing dark crimson & boss golden/jade/crimson)
  drawGlowSprite(
    scene,
    'proj-enemy',
    18,
    'rgba(255, 64, 96, 0)',
    'rgba(255, 64, 96, 0.5)',
    '#ffe0e6',
    (ctx, cx, cy) => {
      px(ctx, cx - 3, cy - 3, '#ff3b63', 6, 6);
      px(ctx, cx - 1, cy - 1, '#ffffff', 2, 2);
    },
  );

  drawGlowSprite(
    scene,
    'proj-boss-gold',
    22,
    'rgba(255, 200, 60, 0)',
    'rgba(255, 190, 50, 0.55)',
    '#fffbe0',
    (ctx, cx, cy) => {
      px(ctx, cx - 4, cy - 4, '#ffae2b', 8, 8);
      px(ctx, cx - 2, cy - 2, '#fffbe0', 4, 4);
    },
  );

  drawGlowSprite(
    scene,
    'proj-boss-jade',
    22,
    'rgba(72, 235, 155, 0)',
    'rgba(72, 235, 155, 0.55)',
    '#e8fff3',
    (ctx, cx, cy) => {
      px(ctx, cx - 4, cy - 4, '#2ed988', 8, 8);
      px(ctx, cx - 2, cy - 2, '#ffffff', 4, 4);
    },
  );

  // Pickups
  bakeGrid(
    scene,
    'pickup-hp',
    [
      '..OO..OO..',
      '.ORROORRO.',
      'ORWWRRRRRO',
      'ORRRRRRRRO',
      '.ORRRRRRO.',
      '..ORRRRO..',
      '...ORRO...',
      '....OO....',
    ],
    { O, R: '#ff4764', W: '#ffd6de' },
    2,
  );

  bakeGrid(
    scene,
    'pickup-energy',
    [
      '....OO....',
      '...OCCO...',
      '..OCWWCO..',
      '.OCCCCCCCO',
      '..OCCCCCO.',
      '...OCCCO..',
      '....OCO...',
      '.....O....',
    ],
    { O, C: '#40c4ff', W: '#e0f7ff' },
    2,
  );

  bakeGrid(
    scene,
    'pickup-gold',
    [
      '..OOOO..',
      '.OYYYYO.',
      'OYWYYGYO',
      'OYYGGYYO',
      'OYYGGYYO',
      '.OYYYYO.',
      '..OOOO..',
    ],
    { O, Y: '#ffd54f', W: '#fff8d6', G: '#d48f1c' },
    2,
  );
}

export function generateSpriteArt(scene: Phaser.Scene): void {
  generateHeroes(scene);
  generateEnemies(scene);
  generateBosses(scene);
  generateProjectilesAndPickups(scene);
}
