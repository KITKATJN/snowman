// City skylines behind the snow: famous landmarks as silhouettes, drawn in code.
// Each city gets (ctx, o): o = { w, base, H, X, col, win, night, rnd, fill }
//   base: the ground line, H: landmark height, X: landmark centre,
//   col: silhouette colour, win: lit-window colour (night only), rnd: seeded random.
(function () {
  const Snow = (window.Snow = window.Snow || {});
  const TAU = Math.PI * 2;

  function circle(c, x, y, r) {
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, TAU);
    c.fill();
  }

  /** Cut a shape out of the layer, so the sky behind shows through (arches, gaps). */
  function cut(c, draw) {
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = '#000';
    draw();
    c.restore();
  }

  /** Ordinary buildings along the horizon, with some lit windows at night. */
  function blocks(c, o, from, to, minH, maxH, roof) {
    let x = from;
    while (x < to) {
      const bw = o.H * (0.07 + o.rnd() * 0.08);
      const bh = o.H * (minH + o.rnd() * (maxH - minH));
      c.fillStyle = o.col;
      c.fillRect(x, o.base - bh, bw + 1, bh + 2);
      if (roof === 'mansard') {
        c.beginPath();
        c.moveTo(x, o.base - bh);
        c.lineTo(x + bw * 0.15, o.base - bh - o.H * 0.035);
        c.lineTo(x + bw * 0.85, o.base - bh - o.H * 0.035);
        c.lineTo(x + bw, o.base - bh);
        c.fill();
        c.fillRect(x + bw * 0.6, o.base - bh - o.H * 0.06, bw * 0.08, o.H * 0.03);
      }
      if (o.night) {
        c.fillStyle = o.win;
        const ww = Math.max(1.5, o.H * 0.011), gap = ww * 2.2;
        for (let wy = o.base - bh + gap; wy < o.base - gap; wy += gap) {
          for (let wx = x + gap * 0.6; wx < x + bw - gap * 0.4; wx += gap) {
            if (o.rnd() < 0.3) c.fillRect(wx, wy, ww, ww * 1.2);
          }
        }
      }
      x += bw + o.H * 0.005;
    }
  }

  const cities = {};

  cities.paris = (c, o) => {
    blocks(c, o, 0, o.w, 0.06, 0.16, 'mansard');
    const { X, base, H } = o;
    c.fillStyle = o.col;
    const wb = H * 0.44, w1 = H * 0.25, w2 = H * 0.12, wt = H * 0.03;
    const y1 = base - H * 0.24, y2 = base - H * 0.52, yt = base - H * 0.93;
    c.beginPath();
    c.moveTo(X - wb / 2, base);
    c.quadraticCurveTo(X - w1 / 2 - H * 0.015, base - H * 0.13, X - w1 / 2, y1);
    c.quadraticCurveTo(X - w2 / 2 - H * 0.008, base - H * 0.38, X - w2 / 2, y2);
    c.quadraticCurveTo(X - wt / 2 - H * 0.006, base - H * 0.75, X - wt / 2, yt);
    c.lineTo(X - H * 0.006, base - H);
    c.lineTo(X + H * 0.006, base - H);
    c.lineTo(X + wt / 2, yt);
    c.quadraticCurveTo(X + wt / 2 + H * 0.006, base - H * 0.75, X + w2 / 2, y2);
    c.quadraticCurveTo(X + w2 / 2 + H * 0.008, base - H * 0.38, X + w1 / 2, y1);
    c.quadraticCurveTo(X + w1 / 2 + H * 0.015, base - H * 0.13, X + wb / 2, base);
    c.closePath();
    c.fill();
    c.fillRect(X - w1 / 2 - H * 0.025, y1 - H * 0.03, w1 + H * 0.05, H * 0.035);
    c.fillRect(X - w2 / 2 - H * 0.015, y2 - H * 0.022, w2 + H * 0.03, H * 0.026);
    c.fillRect(X - wt / 2 - H * 0.01, yt - H * 0.02, wt + H * 0.02, H * 0.025);
    cut(c, () => {
      c.beginPath();
      c.moveTo(X - wb * 0.33, base + 2);
      c.quadraticCurveTo(X, base - H * 0.22, X + wb * 0.33, base + 2);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(X - w1 * 0.3, y1 - H * 0.035);
      c.quadraticCurveTo(X, y1 - H * 0.16, X + w1 * 0.3, y1 - H * 0.035);
      c.closePath();
      c.fill();
    });
  };

  cities.barcelona = (c, o) => {
    blocks(c, o, 0, o.w, 0.05, 0.14);
    const { X, base, H } = o;
    c.fillStyle = o.col;
    c.fillRect(X - H * 0.32, base - H * 0.3, H * 0.64, H * 0.3);
    const spire = (x, b, h, w) => {
      c.beginPath();
      c.moveTo(x - w / 2, b);
      c.quadraticCurveTo(x - w * 0.55, b - h * 0.72, x, b - h);
      c.quadraticCurveTo(x + w * 0.55, b - h * 0.72, x + w / 2, b);
      c.closePath();
      c.fill();
      circle(c, x, b - h * 0.92, w * 0.24);
    };
    const b0 = base - H * 0.22;
    for (const [dx, hh, ww] of [[-0.34, 0.42, 0.06], [0.34, 0.42, 0.06], [-0.25, 0.6, 0.07], [-0.15, 0.7, 0.075],
      [0.15, 0.7, 0.075], [0.25, 0.6, 0.07], [-0.06, 0.84, 0.08], [0.06, 0.84, 0.08], [0, 0.98, 0.1]]) {
      spire(X + dx * H, b0, hh * H, ww * H);
    }
    // The cross-like star on the tallest tower
    c.fillRect(X - H * 0.004, base - H * 0.22 - H * 1.0, H * 0.008, H * 0.05);
    c.fillRect(X - H * 0.02, base - H * 0.22 - H * 0.985, H * 0.04, H * 0.008);
  };

  cities.berlin = (c, o) => {
    blocks(c, o, 0, o.w, 0.05, 0.14);
    const { X, base, H } = o;
    c.fillStyle = o.col;
    // TV tower behind, to the left
    const tx = X - H * 0.62;
    c.beginPath();
    c.moveTo(tx - H * 0.03, base);
    c.lineTo(tx - H * 0.012, base - H * 0.68);
    c.lineTo(tx + H * 0.012, base - H * 0.68);
    c.lineTo(tx + H * 0.03, base);
    c.fill();
    circle(c, tx, base - H * 0.72, H * 0.065);
    c.fillRect(tx - H * 0.006, base - H * 1.0, H * 0.012, H * 0.3);
    c.fillRect(tx - H * 0.016, base - H * 0.81, H * 0.032, H * 0.04);
    // Brandenburg Gate
    const w = H * 0.9, h = H * 0.42, left = X - w / 2;
    c.fillRect(left, base - h * 0.8, w, h * 0.8);
    c.fillRect(left - w * 0.02, base - h * 0.88, w * 1.04, h * 0.1);
    c.fillRect(X - w * 0.28, base - h, w * 0.56, h * 0.14);
    c.beginPath(); // quadriga on top
    c.moveTo(X - w * 0.1, base - h);
    c.lineTo(X - w * 0.08, base - h * 1.2);
    c.quadraticCurveTo(X, base - h * 1.34, X + w * 0.08, base - h * 1.2);
    c.lineTo(X + w * 0.1, base - h);
    c.fill();
    c.fillRect(X - w * 0.006, base - h * 1.45, w * 0.012, h * 0.15);
    cut(c, () => {
      const cols = 6, colW = w * 0.05;
      const span = (w * 0.94 - cols * colW) / (cols - 1);
      for (let i = 0; i < cols - 1; i++) {
        const gx = left + w * 0.03 + colW + i * (colW + span);
        c.fillRect(gx, base - h * 0.66, span, h * 0.66 + 3);
      }
    });
  };

  cities.london = (c, o) => {
    blocks(c, o, 0, o.w, 0.05, 0.13);
    const { X, base, H } = o;
    c.fillStyle = o.col;
    c.strokeStyle = o.col;
    // London Eye, to the left
    const ex = X - H * 0.7, ey = base - H * 0.4, er = H * 0.34;
    c.lineWidth = Math.max(2, H * 0.012);
    c.beginPath();
    c.arc(ex, ey, er, 0, TAU);
    c.stroke();
    c.lineWidth = Math.max(1, H * 0.004);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      c.beginPath();
      c.moveTo(ex, ey);
      c.lineTo(ex + Math.cos(a) * er, ey + Math.sin(a) * er);
      c.stroke();
      circle(c, ex + Math.cos(a) * er, ey + Math.sin(a) * er, H * 0.012);
    }
    c.lineWidth = Math.max(2, H * 0.01);
    c.beginPath();
    c.moveTo(ex - er * 0.35, base);
    c.lineTo(ex, ey);
    c.lineTo(ex + er * 0.35, base);
    c.stroke();
    // Houses of Parliament
    c.fillRect(X - H * 0.55, base - H * 0.16, H * 0.55, H * 0.16);
    for (let i = 0; i < 6; i++) c.fillRect(X - H * 0.53 + i * H * 0.09, base - H * 0.21, H * 0.02, H * 0.06);
    // Elizabeth Tower (Big Ben)
    const tw = H * 0.1;
    c.fillRect(X - tw / 2, base - H * 0.7, tw, H * 0.7);
    c.fillRect(X - tw * 0.62, base - H * 0.82, tw * 1.24, H * 0.13);
    c.beginPath();
    c.moveTo(X - tw * 0.55, base - H * 0.82);
    c.lineTo(X, base - H * 1.0);
    c.lineTo(X + tw * 0.55, base - H * 0.82);
    c.fill();
    c.fillStyle = o.night ? '#ffe7a3' : 'rgba(255,255,255,0.75)';
    circle(c, X, base - H * 0.755, tw * 0.36);
    c.strokeStyle = o.col;
    c.lineWidth = Math.max(1, H * 0.005);
    c.beginPath();
    c.moveTo(X, base - H * 0.755);
    c.lineTo(X, base - H * 0.755 - tw * 0.26);
    c.moveTo(X, base - H * 0.755);
    c.lineTo(X + tw * 0.18, base - H * 0.755);
    c.stroke();
  };

  cities.moscow = (c, o) => {
    blocks(c, o, 0, o.w, 0.04, 0.12);
    const { X, base, H } = o;
    c.fillStyle = o.col;
    // Kremlin wall with swallowtail battlements
    const wy = base - H * 0.12;
    c.fillRect(0, wy, o.w, H * 0.12 + 2);
    for (let x = 0; x < o.w; x += H * 0.05) {
      c.beginPath();
      c.moveTo(x, wy);
      c.lineTo(x, wy - H * 0.035);
      c.lineTo(x + H * 0.012, wy - H * 0.022);
      c.lineTo(x + H * 0.024, wy - H * 0.035);
      c.lineTo(x + H * 0.024, wy);
      c.fill();
    }
    // St Basil's: drums with onion domes, a tall tent roof in the middle
    const onion = (x, y, w) => {
      c.beginPath();
      c.moveTo(x - w * 0.5, y);
      c.bezierCurveTo(x - w * 0.78, y - w * 0.45, x - w * 0.36, y - w * 0.82, x, y - w * 1.25);
      c.bezierCurveTo(x + w * 0.36, y - w * 0.82, x + w * 0.78, y - w * 0.45, x + w * 0.5, y);
      c.closePath();
      c.fill();
      c.fillRect(x - w * 0.04, y - w * 1.55, w * 0.08, w * 0.32);
    };
    c.fillRect(X - H * 0.36, base - H * 0.3, H * 0.72, H * 0.3);
    // centre tent roof
    c.fillRect(X - H * 0.07, base - H * 0.55, H * 0.14, H * 0.27);
    c.beginPath();
    c.moveTo(X - H * 0.075, base - H * 0.55);
    c.lineTo(X, base - H * 0.9);
    c.lineTo(X + H * 0.075, base - H * 0.55);
    c.fill();
    onion(X, base - H * 0.88, H * 0.05);
    for (const [dx, top, w] of [[-0.18, 0.52, 0.1], [0.18, 0.56, 0.1], [-0.31, 0.42, 0.085], [0.31, 0.45, 0.085]]) {
      c.fillRect(X + dx * H - w * H * 0.38, base - top * H, w * H * 0.76, top * H - H * 0.28);
      onion(X + dx * H, base - top * H, w * H);
    }
  };

  cities.tokyo = (c, o) => {
    const { X, base, H } = o;
    // Mount Fuji far behind, with a snowy top
    const fx = X - H * 0.32, fw = H * 0.95, fh = H * 0.42;
    c.fillStyle = o.far;
    c.beginPath();
    c.moveTo(fx - fw, base);
    c.quadraticCurveTo(fx - fw * 0.3, base - fh * 0.75, fx - fw * 0.12, base - fh);
    c.lineTo(fx + fw * 0.12, base - fh);
    c.quadraticCurveTo(fx + fw * 0.3, base - fh * 0.75, fx + fw, base);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(fx - fw * 0.3, base - fh * 0.68);
    c.lineTo(fx - fw * 0.12, base - fh);
    c.lineTo(fx + fw * 0.12, base - fh);
    c.lineTo(fx + fw * 0.3, base - fh * 0.68);
    for (let i = 0; i <= 6; i++) c.lineTo(fx + fw * 0.3 - (i / 6) * fw * 0.6, base - fh * (0.64 + (i % 2) * 0.07));
    c.fill();
    blocks(c, o, 0, o.w, 0.06, 0.22);
    // Tokyo Skytree
    c.fillStyle = o.col;
    c.beginPath();
    c.moveTo(X - H * 0.06, base);
    c.quadraticCurveTo(X - H * 0.02, base - H * 0.4, X - H * 0.016, base - H * 0.88);
    c.lineTo(X + H * 0.016, base - H * 0.88);
    c.quadraticCurveTo(X + H * 0.02, base - H * 0.4, X + H * 0.06, base);
    c.fill();
    c.fillRect(X - H * 0.05, base - H * 0.56, H * 0.1, H * 0.045);
    c.fillRect(X - H * 0.035, base - H * 0.76, H * 0.07, H * 0.03);
    c.fillRect(X - H * 0.005, base - H * 1.0, H * 0.01, H * 0.14);
  };

  cities.newyork = (c, o) => {
    blocks(c, o, 0, o.w, 0.12, 0.42);
    const { X, base, H } = o;
    c.fillStyle = o.col;
    // Empire State Building
    c.fillRect(X - H * 0.11, base - H * 0.45, H * 0.22, H * 0.45);
    c.fillRect(X - H * 0.075, base - H * 0.65, H * 0.15, H * 0.21);
    c.fillRect(X - H * 0.045, base - H * 0.74, H * 0.09, H * 0.1);
    c.fillRect(X - H * 0.02, base - H * 0.82, H * 0.04, H * 0.09);
    c.fillRect(X - H * 0.006, base - H * 0.98, H * 0.012, H * 0.17);
    // Chrysler Building with its stepped arches
    const cx = X - H * 0.36;
    c.fillRect(cx - H * 0.06, base - H * 0.56, H * 0.12, H * 0.56);
    for (let i = 0; i < 4; i++) {
      const r = H * (0.06 - i * 0.012);
      c.beginPath();
      c.arc(cx, base - H * (0.56 + i * 0.045), r, Math.PI, 0);
      c.fill();
    }
    c.beginPath();
    c.moveTo(cx - H * 0.012, base - H * 0.72);
    c.lineTo(cx, base - H * 0.86);
    c.lineTo(cx + H * 0.012, base - H * 0.72);
    c.fill();
    if (o.night) {
      c.fillStyle = o.win;
      for (let i = 0; i < 3; i++) c.fillRect(cx - H * 0.004, base - H * (0.6 + i * 0.045), H * 0.008, H * 0.015);
    }
  };

  cities.rome = (c, o) => {
    blocks(c, o, 0, o.w, 0.05, 0.13);
    const { X, base, H } = o;
    c.fillStyle = o.col;
    // St Peter's dome, behind and to the left
    const dx = X - H * 0.7;
    c.fillRect(dx - H * 0.2, base - H * 0.22, H * 0.4, H * 0.22);
    c.fillRect(dx - H * 0.13, base - H * 0.32, H * 0.26, H * 0.11);
    c.beginPath();
    c.ellipse(dx, base - H * 0.32, H * 0.13, H * 0.17, 0, Math.PI, 0);
    c.fill();
    c.fillRect(dx - H * 0.02, base - H * 0.55, H * 0.04, H * 0.07);
    c.fillRect(dx - H * 0.003, base - H * 0.6, H * 0.006, H * 0.05);
    // The Colosseum: three rows of arches, the top broken on one side
    const w = H * 0.95, h = H * 0.4, left = X - w / 2;
    c.beginPath();
    c.moveTo(left, base);
    c.lineTo(left, base - h * 0.78);
    c.quadraticCurveTo(X - w * 0.1, base - h * 1.02, X + w * 0.15, base - h);
    c.lineTo(X + w * 0.2, base - h * 0.86);
    c.lineTo(X + w * 0.32, base - h * 0.84);
    c.lineTo(X + w * 0.36, base - h * 0.66);
    c.lineTo(left + w, base - h * 0.62);
    c.lineTo(left + w, base);
    c.closePath();
    c.fill();
    cut(c, () => {
      const rows = [[0.04, 0.26], [0.32, 0.56], [0.6, 0.8]];
      rows.forEach(([lo, hi], row) => {
        const n = 9;
        for (let i = 0; i < n; i++) {
          const ax = left + w * 0.04 + i * (w * 0.92 / n);
          const aw = (w * 0.92 / n) * 0.55;
          const topY = base - h * hi, botY = base - h * lo;
          if (row === 2 && ax > X + w * 0.3) continue; // broken part has no top row
          c.beginPath();
          c.moveTo(ax, botY);
          c.lineTo(ax, topY + aw / 2);
          c.arc(ax + aw / 2, topY + aw / 2, aw / 2, Math.PI, 0);
          c.lineTo(ax + aw, botY);
          c.closePath();
          c.fill();
        }
      });
    });
  };

  Snow.CITIES = cities;
})();
