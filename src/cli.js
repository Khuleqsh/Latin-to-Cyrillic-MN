#!/usr/bin/env node
// Usage:
//   npx mn-latin-cyrillic "ymr ch ugiig yrn bl"
//   echo "сайн байна уу" | npx mn-latin-cyrillic --to-latin
import { convert } from './engine.js';

const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) {
  console.log(`mn-latin-cyrillic — Mongolian Latin ↔ Cyrillic

Usage:
  mn-latin-cyrillic [--to-latin] [text...]
  echo "text" | mn-latin-cyrillic [--to-latin]`);
  process.exit(0);
}

const direction = args.includes('--to-latin') ? 'cyr-lat' : 'lat-cyr';
const words = args.filter(a => a !== '--to-latin');

if (words.length) {
  console.log(convert(words.join(' '), { direction }));
} else if (!process.stdin.isTTY) {
  let data = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', c => (data += c));
  process.stdin.on('end', () => process.stdout.write(convert(data, { direction })));
} else {
  console.error('Give some text, e.g.  mn-latin-cyrillic "sn bnu"   (or --help)');
  process.exit(1);
}
