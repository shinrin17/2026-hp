import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { svgoOptimizer } from 'astro/config';
import sharp from 'sharp';

const svg = String.raw`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10">
  <style>
    .accent > rect:first-child { fill: #ff0000; }
    .\31 st[data-tone="cool"]:nth-child(2) { fill: #0000ff; }
  </style>
  <g class="accent">
    <rect width="10" height="10"/>
    <rect class="1st" data-tone="cool" x="10" width="10" height="10"/>
  </g>
</svg>`;

async function assertSelectorColors(optimized) {
  // Check that SVGO matched the selectors before sharp renders the result.
  assert.doesNotMatch(optimized, /<style\b/);
  const { data, info } = await sharp(Buffer.from(optimized)).removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const pixel = (x, y) => [...data.subarray((y * info.width + x) * info.channels,
    (y * info.width + x + 1) * info.channels)];
  assert.deepEqual(pixel(5, 5), [255, 0, 0]);
  assert.deepEqual(pixel(15, 5), [0, 0, 255]);
}

test('AstroのSVG最適化はCSSセレクタとエスケープ付きクラス名の色を保持する', async () => {
  const optimizer = svgoOptimizer({ multipass: true });
  await assertSelectorColors(await optimizer.optimize(svg, 'selectors.svg'));
});

test('SVGOのCommonJS版からもES Modulesのセレクタ処理を使える', async () => {
  const { optimize } = createRequire(import.meta.url)('svgo');
  await assertSelectorColors(optimize(svg, { multipass: true }).data);
});
