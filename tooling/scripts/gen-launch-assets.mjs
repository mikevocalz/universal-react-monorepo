// Regenerates apps/mobile launch assets from the brand mark in packages/assets.
// Run: node tooling/scripts/gen-launch-assets.mjs
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const logo = readFileSync('packages/assets/images/logo.svg');
const fg = readFileSync('packages/assets/images/logo-foreground.svg');
const out = 'apps/mobile/assets/images';

await sharp(logo, { density: 300 }).resize(1024, 1024).png().toFile(`${out}/icon.png`);
await sharp(fg, { density: 300 }).resize(1024, 1024).png().toFile(`${out}/adaptive-icon.png`);
await sharp(fg, { density: 300 }).resize(1024, 1024).png().toFile(`${out}/splash-icon.png`);
await sharp(logo, { density: 300 }).resize(48, 48).png().toFile(`${out}/favicon.png`);
console.log('launch assets regenerated');
