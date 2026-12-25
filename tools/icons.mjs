// Original icon generator for SnapPolish (zero dependencies, pure Node.js PNG).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}
function lerp(a, b, t) { return Math.round(a + (b - a) * t); }
function blend(dst, src, a) {
  return [
    Math.round(dst[0] * (1 - a) + src[0] * a),
    Math.round(dst[1] * (1 - a) + src[1] * a),
    Math.round(dst[2] * (1 - a) + src[2] * a)
  ];
}
function inRoundedRect(x, y, rx, ry, rw, rh, r) {
  const cx = Math.max(rx + r, Math.min(rx + rw - r, x));
  const cy = Math.max(ry + r, Math.min(ry + rh - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.17;
  const cw = n - pad * 2;
  const ch = n - pad * 2;
  const barH = ch * 0.22;

  for (let y = 0; y < n; y++) {
    const rowStart = y * (n * 3 + 1);
    data[rowStart] = 0;
    for (let x = 0; x < n; x++) {
      // Vibrant aura background gradient (Indigo -> Pink -> Amber)
      const t = Math.max(0, Math.min(1, (x + y) / (2 * n)));
      let col;
      if (t < 0.55) {
        const u = t / 0.55;
        col = [lerp(79, 236, u), lerp(70, 72, u), lerp(229, 153, u)];
      } else {
        const u = (t - 0.55) / 0.45;
        col = [lerp(236, 245, u), lerp(72, 158, u), lerp(153, 11, u)];
      }

      // Outer shadow under the mini window
      if (inRoundedRect(x, y - n * 0.025, pad, pad, cw, ch, n * 0.11)) {
        col = blend(col, [10, 12, 16], 0.38);
      }

      // Inner dark slate window card
      if (inRoundedRect(x, y, pad, pad, cw, ch, n * 0.10)) {
        col = y < pad + barH ? [32, 38, 54] : [13, 17, 25];

        // macOS traffic light dots
        const dotY = pad + barH * 0.5;
        const dotR = n * 0.027;
        const dots = [[pad + n * 0.09, [255, 95, 86]], [pad + n * 0.17, [255, 189, 46]], [pad + n * 0.25, [39, 201, 63]]];
        for (const [dx, dc] of dots) {
          if (Math.hypot(x - dx, y - dotY) <= dotR) col = dc;
        }

        // Subtle mosaic grid bars inside window (representing redaction)
        const gx0 = pad + cw * 0.14;
        const gy0 = pad + barH + ch * 0.17;
        const cell = cw * 0.12;
        const gap = cw * 0.03;
        const mosaicCols = [
          [[99, 102, 241], [129, 140, 248], [79, 70, 229], [56, 189, 248]],
          [[244, 63, 94], [251, 113, 133], [16, 185, 129], [52, 211, 153]]
        ];
        for (let row = 0; row < 2; row++) {
          for (let c = 0; c < 4; c++) {
            const bx = gx0 + c * (cell + gap);
            const by = gy0 + row * (cell + gap);
            if (x >= bx && x <= bx + cell && y >= by && y <= by + cell) {
              col = mosaicCols[row][c];
            }
          }
        }

        // Highlight red callout stroke below mosaic
        const rx = pad + cw * 0.14;
        const ry = gy0 + 2 * (cell + gap) + ch * 0.05;
        const rw = cw * 0.72;
        const rh = ch * 0.14;
        const bw = Math.max(2, n * 0.02);
        if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) {
          if (x < rx + bw || x > rx + rw - bw || y < ry + bw || y > ry + rh - bw) {
            col = [244, 63, 94];
          } else {
            col = [30, 36, 51];
          }
        }
      }

      const off = rowStart + 1 + x * 3;
      data[off] = col[0];
      data[off + 1] = col[1];
      data[off + 2] = col[2];
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
