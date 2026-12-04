import Phaser from 'phaser';
import { generateSpriteArt } from './spriteArt.ts';
import { generateTileArt } from './tileArt.ts';
import { generateAllWeaponsAndHazards } from './weaponArt.ts';

export function ensureAllTextures(scene: Phaser.Scene): void {
  generateSpriteArt(scene);
  generateTileArt(scene);
  generateAllWeaponsAndHazards(scene);
}
