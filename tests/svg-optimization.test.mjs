import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import sharp from 'sharp';

// SVGO's CommonJS build loads the ESM-only css-what security override.
// Exercise actual selector matching and rendered output on the supported Node version.
const require = createRequire(import.meta.url);
const { optimize } = require('svgo');

test('SVG最適化はCSSセレクタとエスケープ付きクラス名の色を保持する', async () => {
  const svg = String.raw`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10">
    <style>
      .accent > rect:first-child { fill: #ff0000; }
      .\31 st[data-tone="cool"] { fill: #0000ff; }
    </style>
    <g class="accent">
      <rect width="10" height="10"/>
      <rect class="1st" data-tone="cool" x="10" width="10" height="10"/>
    </g>
  </svg>`;
  const { data: optimized } = optimize(svg, { multipass: true });
  const { data, info } = await sharp(Buffer.from(optimized)).removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const pixel = (x, y) => [...data.subarray((y * info.width + x) * info.channels,
    (y * info.width + x + 1) * info.channels)];
  assert.deepEqual(pixel(5, 5), [255, 0, 0]);
  assert.deepEqual(pixel(15, 5), [0, 0, 255]);
});
