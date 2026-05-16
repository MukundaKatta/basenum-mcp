import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { convert } from '../src/server.js';

test('decimal to hex', () => {
  const r = convert('255', 10, 16);
  assert.equal(r.result, 'ff');
});

test('hex to decimal', () => {
  const r = convert('ff', 16, 10);
  assert.equal(r.result, '255');
});

test('decimal to binary', () => {
  const r = convert('10', 10, 2);
  assert.equal(r.result, '1010');
});

test('binary to decimal', () => {
  const r = convert('1010', 2, 10);
  assert.equal(r.result, '10');
});

test('handles negative numbers', () => {
  const r = convert('-255', 10, 16);
  assert.equal(r.result, '-ff');
  assert.equal(r.decimal, '-255');
});

test('arbitrary precision', () => {
  const r = convert('340282366920938463463374607431768211456', 10, 16);
  assert.equal(r.result, '100000000000000000000000000000000');
});

test('base 36', () => {
  const r = convert('zz', 36, 10);
  assert.equal(r.result, '1295');
});

test('rejects invalid digit for base', () => {
  assert.throws(() => convert('9', 8, 16)); // 9 is invalid in octal — wait, allowed in input pattern but rejected by value check
});

test('rejects out-of-range bases', () => {
  assert.throws(() => convert('10', 1, 10));
  assert.throws(() => convert('10', 10, 37));
});
