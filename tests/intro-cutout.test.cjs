const test = require('node:test');
const assert = require('node:assert/strict');
const { alphaMask } = require('../assets/intro-cutout.js');
function sample(width, height) {
  const pixels = new Uint8ClampedArray(width * height * 4).fill(255);
  const paint = (x, y, color) => pixels.set([...color, 255], (y * width + x) * 4);
  return { pixels, paint, alpha: () => alphaMask(pixels, width, height) };
}
const opacity = (mask, width, x, y) => mask[(y * width + x) * 4 + 3];

test('white backdrop becomes transparent while the cookie remains opaque', () => {
  const f = sample(7, 7);
  for (let y = 2; y <= 4; y++) for (let x = 2; x <= 4; x++) f.paint(x, y, [205, 163, 108]);
  const mask = f.alpha();
  assert.equal(opacity(mask, 7, 0, 0), 0);
  assert.equal(opacity(mask, 7, 3, 3), 255);
});

test('white sugar enclosed by the cookie is preserved', () => {
  const f = sample(7, 7);
  for (let y = 1; y <= 5; y++) for (let x = 1; x <= 5; x++) f.paint(x, y, [232, 216, 194]);
  f.paint(3, 3, [255, 255, 255]);
  assert.equal(opacity(f.alpha(), 7, 3, 3), 255);
});

test('the original video crack reveals the lettering behind the cookie', () => {
  const f = sample(9, 7);
  for (let y = 1; y <= 5; y++) {
    for (const x of [1, 2, 3, 5, 6, 7]) f.paint(x, y, [216, 183, 142]);
  }
  const mask = f.alpha();
  assert.equal(opacity(mask, 9, 4, 3), 0);
  assert.equal(opacity(mask, 9, 2, 3), 255);
  assert.equal(opacity(mask, 9, 6, 3), 255);
});

test('detached crumbs stay visible without a fabricated split', () => {
  const f = sample(9, 7);
  f.paint(2, 2, [215, 181, 136]);
  f.paint(5, 5, [221, 185, 140]);
  const mask = f.alpha();
  assert.equal(opacity(mask, 9, 2, 2), 255);
  assert.equal(opacity(mask, 9, 5, 5), 255);
  assert.equal(opacity(mask, 9, 4, 4), 0);
});
