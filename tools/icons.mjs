// Custom minimalist stepped-rates icon for hk-gov-rates (#f5f3ec paper & #d9a441 accent on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRect(u, v, x1, y1, x2, y2) {
  return u >= x1 && u <= x2 && v >= y1 && v <= y2;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.038;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // 3 progressive tier bars (5%, 8%, 12%) + baseline + Gov Rent 3% accent bar
      const b1 = inRect(u, v, n * 0.20, n * 0.56, n * 0.36, n * 0.76);
      const b2 = inRect(u, v, n * 0.42, n * 0.40, n * 0.58, n * 0.76);
      const b3 = inRect(u, v, n * 0.64, n * 0.24, n * 0.80, n * 0.76);
      const baseLine = distToSegment(u, v, n * 0.16, n * 0.81, n * 0.84, n * 0.81) < stroke * 0.8;
      // Subtle stepped trend line above bars
      const s1 = distToSegment(u, v, n * 0.20, n * 0.46, n * 0.50, n * 0.32) < stroke * 0.65;
      const s2 = distToSegment(u, v, n * 0.50, n * 0.32, n * 0.80, n * 0.17) < stroke * 0.65;
      const dot = Math.hypot(u - n * 0.80, v - n * 0.17) < n * 0.048;

      const isPaper = b1 || b2 || baseLine || s1 || s2;
      const isGold = b3 || dot;
      const color = isGold ? 0xd9a441 : isPaper ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
