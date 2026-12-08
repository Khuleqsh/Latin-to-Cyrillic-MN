import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert, toCyrillic, toLatin } from '../src/engine.js';

test('chat abbreviations', () => {
  assert.equal(toCyrillic('sn bnu'), 'сайн байна уу');
  assert.equal(toCyrillic('zgr'), 'зүгээр');
  assert.equal(toCyrillic('mdku'), 'мэдэхгүй');
});
test('README example', () => {
  assert.equal(toCyrillic('ymr ch ugiig yrn bl'), 'ямар ч үгийг ер нь бол');
});
test('digraphs and diphthongs', () => {
  assert.equal(toCyrillic('shine'), 'шинэ');
  assert.equal(toCyrillic('tsai'), 'цай');
});
test('keeps capitals, punctuation and line breaks', () => {
  assert.equal(toCyrillic('Bat, sn bnu?\nza'), 'Бат, сайн байна уу?\nза');
});
test('user dictionary wins over built-in rules', () => {
  assert.equal(toCyrillic('bn', { bn: 'бэн' }), 'бэн');
});
test('Cyrillic → Latin', () => {
  assert.equal(toLatin('сайн байна уу'), 'sain baina uu');
  assert.equal(convert('Шинэ', { direction: 'cyr-lat' }), 'Shine');
});
test('rejects non-string input', () => {
  assert.throws(() => convert(null), TypeError);
});
