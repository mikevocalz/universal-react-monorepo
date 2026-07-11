// Regenerates apps/mobile launch assets from the REAL Songs of Solomon
// monogram (packages/assets/images/logo.png — black art, so icons sit on the
// cream brand field). Run: node tooling/scripts/gen-launch-assets.mjs
import sharp from 'sharp';

const SRC = 'packages/assets/images/logo.png';
const OUT = 'apps/mobile/assets/images';
const CREAM = { r: 248, g: 246, b: 244, alpha: 1 }; // ink-50

const logoOn = async (size, pad, background) =>
  sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{
      input: await sharp(SRC).resize(size - pad * 2, size - pad * 2, { fit: 'inside' }).toBuffer(),
      gravity: 'centre',
    }])
    .png();

(await logoOn(1024, 96, CREAM)).toFile(`${OUT}/icon.png`);
(await logoOn(1024, 240, { r: 0, g: 0, b: 0, alpha: 0 })).toFile(`${OUT}/adaptive-icon.png`);
(await logoOn(1024, 160, { r: 0, g: 0, b: 0, alpha: 0 })).toFile(`${OUT}/splash-icon.png`);
(await logoOn(48, 4, CREAM)).toFile(`${OUT}/favicon.png`);
console.log('launch assets regenerated from the real monogram');
