import assert from 'node:assert/strict';
import { strokes, validTraceText } from '../src/data/tracing.ts';

const expected = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
assert.equal(Object.keys(strokes).length, 62);
for (const letter of expected) {
  assert.ok(strokes[letter].length > 0);
  for (const path of strokes[letter]) assert.match(path, /^M\d+ \d+/);
}
assert.equal(strokes.Z.length, 3);
assert.equal(strokes.z.length, 3);
for (const text of ['Abc', 'hello world', '0123456789']) assert.equal(validTraceText(text), true);
for (const text of ['', '   ', '<script>', 'hello!', 'abcdefghijklm', 'é']) assert.equal(validTraceText(text), false);
console.log('PASS: all 62 glyphs, Z stroke order, custom text constraints.');
