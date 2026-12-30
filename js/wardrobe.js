// More things to wear: hats, outfits and things to hold. Everything is drawn in code.
// Hats are drawn around the head (centre x, y, radius r); outfits on the body (geometry g);
// hand items in the left hand. draw.js calls these.
(function () {
  const Snow = (window.Snow = window.Snow || {});
  const TAU = Math.PI * 2;

  function circle(c, x, y, r) {
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, TAU);
    c.fill();
  }
  function ellipse(c, x, y, rx, ry, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
  }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function star(c, x, y, outer, inner, color) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? inner : outer;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  }
  function fluffy(c, x, y, r, color) {
    c.fillStyle = color;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      circle(c, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.55);
    }
    circle(c, x, y, r * 0.7);
  }

  // ---------- Hats ----------

  const hats = {};

  hats.sombrero = (c, x, y, r) => {
    const y0 = y - r * 0.6;
    const straw = c.createLinearGradient(x - r * 1.8, 0, x + r * 1.8, 0);
    straw.addColorStop(0, '#d49a35');
    straw.addColorStop(0.5, '#f5d27a');
    straw.addColorStop(1, '#c98c2a');
    c.fillStyle = straw;
    c.strokeStyle = '#a8731f';
    c.lineWidth = r * 0.04;
    ellipse(c, x, y0, r * 1.8, r * 0.36);
    c.fill();
    c.stroke();
    // Crown
    c.beginPath();
    c.moveTo(x - r * 0.56, y0);
    c.quadraticCurveTo(x - r * 0.62, y0 - r * 1.05, x, y0 - r * 1.08);
    c.quadraticCurveTo(x + r * 0.62, y0 - r * 1.05, x + r * 0.56, y0);
    c.closePath();
    c.fill();
    c.stroke();
    // The front of the brim covers the bottom of the crown
    c.beginPath();
    c.ellipse(x, y0, r * 1.8, r * 0.36, 0, 0, Math.PI);
    c.closePath();
    c.fill();
    // Colourful band and dots on the brim
    c.fillStyle = '#d8433b';
    c.fillRect(x - r * 0.58, y0 - r * 0.34, r * 1.16, r * 0.17);
    c.strokeStyle = '#2f9e5b';
    c.lineWidth = r * 0.045;
    c.beginPath();
    for (let i = 0; i <= 8; i++) c.lineTo(x - r * 0.56 + i * r * 0.14, y0 - r * 0.26 + (i % 2 ? -r * 0.05 : r * 0.05));
    c.stroke();
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.08 + (i / 8) * 0.84);
      c.fillStyle = i % 2 ? '#d8433b' : '#2f9e5b';
      circle(c, x + Math.cos(a) * r * 1.58, y0 + Math.sin(a) * r * 0.29, r * 0.065);
    }
  };

  hats.ushanka = (c, x, y, r) => {
    const fur = '#7a5a48', light = '#b08f78';
    // Ear flaps hang down over the sides of the head
    c.fillStyle = light;
    for (const s of [-1, 1]) {
      roundRect(c, x + s * r * 0.9 - r * 0.21, y - r * 0.66, r * 0.42, r * 1.0, r * 0.2);
      c.fill();
    }
    c.fillStyle = fur;
    c.beginPath();
    c.moveTo(x - r * 1.0, y - r * 0.62);
    c.bezierCurveTo(x - r * 1.02, y - r * 1.58, x + r * 1.02, y - r * 1.58, x + r * 1.0, y - r * 0.62);
    c.closePath();
    c.fill();
    // Turned-up fur at the front
    c.fillStyle = light;
    roundRect(c, x - r * 1.07, y - r * 0.98, r * 2.14, r * 0.44, r * 0.2);
    c.fill();
    c.strokeStyle = 'rgba(70,45,30,0.35)';
    c.lineWidth = r * 0.03;
    for (let i = 0; i < 15; i++) {
      const px = x - r * 0.98 + i * r * 0.14;
      c.beginPath();
      c.moveTo(px, y - r * 0.94);
      c.lineTo(px + r * 0.04, y - r * 0.6);
      c.stroke();
    }
  };

  hats.beret = (c, x, y, r) => {
    c.save();
    c.translate(x - r * 0.12, y - r * 0.8);
    c.rotate(-0.2);
    c.fillStyle = '#b8262b';
    ellipse(c, 0, 0, r * 1.08, r * 0.42);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,0.2)';
    ellipse(c, 0, r * 0.2, r * 0.92, r * 0.17);
    c.fill();
    c.fillStyle = '#9c1f24';
    roundRect(c, -r * 0.05, -r * 0.58, r * 0.1, r * 0.2, r * 0.04);
    c.fill();
    c.restore();
  };

  hats.kokoshnik = (c, x, y, r) => {
    const base = y - r * 0.55;
    const shape = new Path2D();
    shape.moveTo(x - r * 0.98, base);
    shape.bezierCurveTo(x - r * 1.06, base - r * 0.9, x - r * 0.56, base - r * 1.28, x, base - r * 1.32);
    shape.bezierCurveTo(x + r * 0.56, base - r * 1.28, x + r * 1.06, base - r * 0.9, x + r * 0.98, base);
    shape.quadraticCurveTo(x, base - r * 0.26, x - r * 0.98, base);
    c.fillStyle = '#c6262e';
    c.fill(shape);
    c.strokeStyle = '#f2c14e';
    c.lineWidth = r * 0.08;
    c.stroke(shape);
    c.lineWidth = r * 0.05;
    c.beginPath();
    c.moveTo(x - r * 0.6, base - r * 0.15);
    c.bezierCurveTo(x - r * 0.64, base - r * 0.8, x + r * 0.64, base - r * 0.8, x + r * 0.6, base - r * 0.15);
    c.stroke();
    c.fillStyle = '#f2c14e';
    for (const [dx, dy] of [[-0.42, -0.62], [0.42, -0.62], [0, -0.95]]) circle(c, x + dx * r, base + dy * r, r * 0.07);
    c.fillStyle = '#3fa7e0';
    circle(c, x, base - r * 0.6, r * 0.11);
    c.fillStyle = '#fff8ea';
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      circle(c, x - r * 0.9 + u * r * 1.8, base - r * 0.06 - Math.sin(u * Math.PI) * r * 0.1, r * 0.055);
    }
  };

  hats.tyrolean = (c, x, y, r) => {
    const y0 = y - r * 0.7;
    // Feather, behind the crown
    c.fillStyle = '#5b7f9e';
    c.beginPath();
    c.moveTo(x + r * 0.35, y0 - r * 0.25);
    c.quadraticCurveTo(x + r * 1.25, y0 - r * 0.7, x + r * 1.05, y0 - r * 1.45);
    c.quadraticCurveTo(x + r * 0.75, y0 - r * 0.75, x + r * 0.35, y0 - r * 0.25);
    c.fill();
    c.strokeStyle = '#2c3e50';
    c.lineWidth = r * 0.025;
    c.beginPath();
    c.moveTo(x + r * 0.38, y0 - r * 0.25);
    c.quadraticCurveTo(x + r * 0.95, y0 - r * 0.8, x + r * 1.05, y0 - r * 1.45);
    c.stroke();
    c.fillStyle = '#2c4d29';
    c.beginPath();
    c.moveTo(x - r * 1.12, y0 - r * 0.16);
    c.quadraticCurveTo(x, y0 + r * 0.26, x + r * 1.12, y0 - r * 0.16);
    c.quadraticCurveTo(x, y0 + r * 0.04, x - r * 1.12, y0 - r * 0.16);
    c.fill();
    c.fillStyle = '#3f6b3a';
    c.beginPath();
    c.moveTo(x - r * 0.64, y0 + r * 0.02);
    c.lineTo(x - r * 0.5, y0 - r * 0.92);
    c.quadraticCurveTo(x, y0 - r * 0.7, x + r * 0.5, y0 - r * 0.92);
    c.lineTo(x + r * 0.64, y0 + r * 0.02);
    c.closePath();
    c.fill();
    c.fillStyle = '#c8323a';
    c.fillRect(x - r * 0.62, y0 - r * 0.24, r * 1.24, r * 0.15);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) c.fillRect(x - r * 0.58 + i * r * 0.21, y0 - r * 0.21, r * 0.08, r * 0.09);
  };

  hats.viking = (c, x, y, r) => {
    const y0 = y - r * 0.55;
    for (const s of [-1, 1]) {
      c.fillStyle = '#f1e6cf';
      c.strokeStyle = '#c9b48a';
      c.lineWidth = r * 0.03;
      c.beginPath();
      c.moveTo(x + s * r * 0.75, y0 - r * 0.3);
      c.quadraticCurveTo(x + s * r * 1.5, y0 - r * 0.5, x + s * r * 1.38, y0 - r * 1.4);
      c.quadraticCurveTo(x + s * r * 1.16, y0 - r * 0.78, x + s * r * 0.68, y0 - r * 0.62);
      c.closePath();
      c.fill();
      c.stroke();
    }
    const metal = c.createLinearGradient(x - r, 0, x + r, 0);
    metal.addColorStop(0, '#6e7b88');
    metal.addColorStop(0.4, '#d4dde6');
    metal.addColorStop(1, '#5c6874');
    c.fillStyle = metal;
    c.beginPath();
    c.moveTo(x - r * 0.95, y0);
    c.bezierCurveTo(x - r * 0.95, y0 - r * 1.22, x + r * 0.95, y0 - r * 1.22, x + r * 0.95, y0);
    c.closePath();
    c.fill();
    c.fillStyle = '#8a6a3a';
    roundRect(c, x - r * 1.0, y0 - r * 0.18, r * 2.0, r * 0.24, r * 0.08);
    c.fill();
    roundRect(c, x - r * 0.08, y0 - r * 0.9, r * 0.16, r * 0.75, r * 0.06);
    c.fill();
    c.fillStyle = '#e3c27a';
    for (let i = 0; i < 7; i++) circle(c, x - r * 0.84 + i * r * 0.28, y0 - r * 0.06, r * 0.04);
  };

  hats.crown = (c, x, y, r) => {
    const y0 = y - r * 0.66, w = r * 0.82, h = r * 0.78;
    const gold = c.createLinearGradient(x - w, 0, x + w, 0);
    gold.addColorStop(0, '#c48a17');
    gold.addColorStop(0.45, '#ffe37a');
    gold.addColorStop(1, '#cf9a22');
    c.fillStyle = gold;
    c.strokeStyle = '#a8740f';
    c.lineWidth = r * 0.035;
    c.beginPath();
    c.moveTo(x - w, y0);
    for (let i = 0; i <= 8; i++) c.lineTo(x - w + (i / 8) * 2 * w, i % 2 === 0 ? y0 - h : y0 - h * 0.48);
    c.lineTo(x + w, y0);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#e0a92e';
    c.fillRect(x - w, y0 - h * 0.3, 2 * w, h * 0.3);
    const jewels = ['#d62f45', '#2f7ed6', '#2fa35e', '#2f7ed6', '#d62f45'];
    jewels.forEach((col, i) => {
      c.fillStyle = col;
      circle(c, x - w * 0.72 + i * w * 0.36, y0 - h * 0.15, r * 0.075);
    });
    c.fillStyle = '#fff8e0';
    for (let i = 0; i <= 4; i++) circle(c, x - w + i * w * 0.5, y0 - h - r * 0.04, r * 0.06);
  };

  hats.cowboy = (c, x, y, r) => {
    const y0 = y - r * 0.62;
    c.fillStyle = '#6f4a28';
    c.beginPath();
    c.moveTo(x - r * 1.45, y0 - r * 0.45);
    c.quadraticCurveTo(x - r * 1.0, y0 + r * 0.06, x, y0 + r * 0.13);
    c.quadraticCurveTo(x + r * 1.0, y0 + r * 0.06, x + r * 1.45, y0 - r * 0.45);
    c.quadraticCurveTo(x + r * 1.0, y0 - r * 0.12, x, y0 - r * 0.08);
    c.quadraticCurveTo(x - r * 1.0, y0 - r * 0.12, x - r * 1.45, y0 - r * 0.45);
    c.fill();
    c.fillStyle = '#9a6a3c';
    c.beginPath();
    c.moveTo(x - r * 0.62, y0 - r * 0.04);
    c.quadraticCurveTo(x - r * 0.76, y0 - r * 0.96, x - r * 0.3, y0 - r * 1.02);
    c.quadraticCurveTo(x, y0 - r * 0.82, x + r * 0.3, y0 - r * 1.02);
    c.quadraticCurveTo(x + r * 0.76, y0 - r * 0.96, x + r * 0.62, y0 - r * 0.04);
    c.closePath();
    c.fill();
    c.fillStyle = '#3b2a1c';
    c.fillRect(x - r * 0.64, y0 - r * 0.27, r * 1.28, r * 0.14);
  };

  hats.chef = (c, x, y, r) => {
    const y0 = y - r * 0.6;
    c.fillStyle = '#ffffff';
    c.strokeStyle = 'rgba(120,140,170,0.55)';
    c.lineWidth = r * 0.03;
    for (const [dx, dy, rr] of [[-0.46, -1.0, 0.42], [0.46, -1.0, 0.42], [0, -1.28, 0.5], [-0.2, -0.92, 0.4], [0.2, -0.92, 0.4]]) {
      circle(c, x + dx * r, y0 + dy * r, rr * r);
      c.stroke();
    }
    c.fillStyle = '#ffffff';
    roundRect(c, x - r * 0.7, y0 - r * 0.58, r * 1.4, r * 0.58, r * 0.08);
    c.fill();
    c.stroke();
    c.beginPath();
    for (let i = 1; i < 5; i++) {
      c.moveTo(x - r * 0.7 + i * r * 0.28, y0 - r * 0.55);
      c.lineTo(x - r * 0.7 + i * r * 0.28, y0 - r * 0.05);
    }
    c.stroke();
  };

  hats.party = (c, x, y, r) => {
    c.save();
    c.translate(x + r * 0.15, y - r * 0.72);
    c.rotate(0.22);
    const cone = new Path2D();
    cone.moveTo(-r * 0.55, 0);
    cone.lineTo(0, -r * 1.45);
    cone.lineTo(r * 0.55, 0);
    cone.closePath();
    c.fillStyle = '#7b4fd8';
    c.fill(cone);
    c.save();
    c.clip(cone);
    const colors = ['#ffd84d', '#ff6fa5'];
    for (let i = 0; i < 6; i++) {
      c.fillStyle = colors[i % 2];
      c.beginPath();
      c.moveTo(-r, -i * r * 0.28);
      c.lineTo(r, -i * r * 0.28 - r * 0.25);
      c.lineTo(r, -i * r * 0.28 - r * 0.37);
      c.lineTo(-r, -i * r * 0.28 - r * 0.12);
      c.fill();
    }
    c.restore();
    fluffy(c, 0, -r * 1.45, r * 0.2, '#ffd84d');
    c.restore();
  };

  hats.earmuffs = (c, x, y, r) => {
    c.strokeStyle = '#8292aa';
    c.lineWidth = r * 0.1;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(x, y - r * 0.02, r * 1.03, Math.PI * 1.06, Math.PI * 1.94);
    c.stroke();
    for (const s of [-1, 1]) fluffy(c, x + s * r * 0.98, y - r * 0.02, r * 0.3, '#ff8fb8');
  };

  hats.straw = (c, x, y, r) => {
    const base = y - r * 0.6;
    const g = c.createLinearGradient(x - r * 1.5, 0, x + r * 1.5, 0);
    g.addColorStop(0, '#cfa452');
    g.addColorStop(0.5, '#f4dc9a');
    g.addColorStop(1, '#c39a4a');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - r * 1.5, base);
    c.quadraticCurveTo(x, base + r * 0.2, x + r * 1.5, base);
    c.lineTo(x, base - r * 0.95);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(130,90,30,0.35)';
    c.lineWidth = r * 0.025;
    for (let i = 1; i < 8; i++) {
      c.beginPath();
      c.moveTo(x, base - r * 0.95);
      c.lineTo(x - r * 1.5 + (i / 8) * r * 3, base + Math.sin((i / 8) * Math.PI) * r * 0.1);
      c.stroke();
    }
  };

  // ---------- Outfits (on the body) ----------
  // Each gets (ctx, geometry, time, dy): dy moves it with the body during tricks.

  const outfits = {};

  /** Where the head meets the body: the scarf sits there, collars just below. */
  function neck(g) {
    const d = g.y2 - g.y3;
    const a = Math.max(g.r3 * 0.4, Math.min(g.r3 * 0.95, (d * d + g.r3 * g.r3 - g.r2 * g.r2) / (2 * d)));
    return g.y3 + a;
  }

  outfits.bowtie = (c, g, t, dy) => {
    const x = g.cx, y = neck(g) + g.r3 * 0.62 + dy, s = g.r2 * 0.2; // just below the scarf
    c.fillStyle = '#d23a3a';
    for (const k of [-1, 1]) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + k * s * 1.25, y - s * 0.7);
      c.quadraticCurveTo(x + k * s * 1.4, y, x + k * s * 1.25, y + s * 0.7);
      c.closePath();
      c.fill();
    }
    c.fillStyle = '#ffffff';
    for (const [dx, dy2] of [[-0.75, -0.2], [-0.95, 0.25], [0.75, -0.2], [0.95, 0.25]]) circle(c, x + dx * s, y + dy2 * s, s * 0.1);
    c.fillStyle = '#a82a2a';
    roundRect(c, x - s * 0.28, y - s * 0.32, s * 0.56, s * 0.64, s * 0.15);
    c.fill();
  };

  outfits.tie = (c, g, t, dy) => {
    const x = g.cx, y = neck(g) + g.r3 * 0.18 + dy, w = g.r2 * 0.13;
    const tie = new Path2D();
    tie.moveTo(x - w, y + w * 1.2);
    tie.lineTo(x - w * 1.5, y + g.r2 * 1.05);
    tie.lineTo(x, y + g.r2 * 1.28);
    tie.lineTo(x + w * 1.5, y + g.r2 * 1.05);
    tie.lineTo(x + w, y + w * 1.2);
    tie.closePath();
    c.fillStyle = '#2b4a8f';
    c.fill(tie);
    c.save();
    c.clip(tie);
    c.strokeStyle = '#e8c547';
    c.lineWidth = w * 0.35;
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.moveTo(x - w * 2, y + w * 2 + i * w * 1.6);
      c.lineTo(x + w * 2, y + w * 0.4 + i * w * 1.6);
      c.stroke();
    }
    c.restore();
    c.fillStyle = '#213a70';
    c.beginPath();
    c.moveTo(x - w * 1.1, y);
    c.lineTo(x + w * 1.1, y);
    c.lineTo(x + w * 0.8, y + w * 1.4);
    c.lineTo(x - w * 0.8, y + w * 1.4);
    c.closePath();
    c.fill();
  };

  outfits.poncho = (c, g, t, dy) => {
    const x = g.cx, top = neck(g) + dy, r = g.r2;
    const bottom = g.y2 + r * 0.45 + dy;
    const shape = new Path2D();
    shape.moveTo(x - r * 0.42, top);
    shape.lineTo(x + r * 0.42, top);
    shape.lineTo(x + r * 1.08, bottom);
    shape.lineTo(x - r * 1.08, bottom);
    shape.closePath();
    c.save();
    c.clip(shape);
    const stripes = ['#d8433b', '#f2b134', '#2f9e5b', '#2f7ed6', '#e0559a', '#f2b134'];
    const step = (bottom - top) / stripes.length;
    stripes.forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(x - r * 1.2, top + i * step, r * 2.4, step + 1);
    });
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = r * 0.025;
    for (let i = 1; i < stripes.length; i++) {
      c.beginPath();
      for (let k = 0; k <= 20; k++) c.lineTo(x - r * 1.2 + k * r * 0.12, top + i * step + (k % 2 ? -r * 0.03 : r * 0.03));
      c.stroke();
    }
    c.restore();
    // Fringe
    c.strokeStyle = '#f2b134';
    c.lineWidth = r * 0.03;
    for (let k = 0; k <= 18; k++) {
      const fx = x - r * 1.05 + k * r * 0.117;
      c.beginPath();
      c.moveTo(fx, bottom);
      c.lineTo(fx, bottom + r * 0.12);
      c.stroke();
    }
  };

  outfits.lei = (c, g, t, dy) => {
    const x = g.cx, y = neck(g) + dy, r = g.r2;
    const colors = ['#ff6fa5', '#ffd84d', '#ffffff', '#b07cf0', '#ff8a3d'];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const fx = x - r * 0.62 + u * r * 1.24;
      const fy = y + r * 0.08 + Math.sin(u * Math.PI) * r * 0.5;
      const fr = r * 0.11;
      c.fillStyle = colors[i % colors.length];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU + i;
        circle(c, fx + Math.cos(a) * fr * 0.6, fy + Math.sin(a) * fr * 0.6, fr * 0.55);
      }
      c.fillStyle = '#f2a516';
      circle(c, fx, fy, fr * 0.3);
    }
  };

  outfits.medal = (c, g, t, dy) => {
    const x = g.cx, y = neck(g) + dy, r = g.r2;
    c.fillStyle = '#2f6fd6';
    c.beginPath();
    c.moveTo(x - r * 0.42, y);
    c.lineTo(x - r * 0.12, y);
    c.lineTo(x + r * 0.05, y + r * 0.62);
    c.lineTo(x - r * 0.1, y + r * 0.62);
    c.closePath();
    c.fill();
    c.fillStyle = '#d23a3a';
    c.beginPath();
    c.moveTo(x + r * 0.42, y);
    c.lineTo(x + r * 0.12, y);
    c.lineTo(x - r * 0.05, y + r * 0.62);
    c.lineTo(x + r * 0.1, y + r * 0.62);
    c.closePath();
    c.fill();
    const gold = c.createRadialGradient(x - r * 0.05, y + r * 0.7, 0, x, y + r * 0.78, r * 0.22);
    gold.addColorStop(0, '#fff1a8');
    gold.addColorStop(1, '#d49b1c');
    c.fillStyle = gold;
    circle(c, x, y + r * 0.8, r * 0.21);
    star(c, x, y + r * 0.8, r * 0.12, r * 0.05, '#c28410');
  };

  // Drawn behind the body: the edges show on both sides.
  outfits.cape = (c, g, t, dy) => {
    const x = g.cx, top = g.y2 - g.r2 * 0.55 + dy, r = g.r2;
    const sway = Math.sin(t * 2) * r * 0.06;
    c.fillStyle = '#c8262e';
    c.beginPath();
    c.moveTo(x - r * 0.75, top);
    c.lineTo(x + r * 0.75, top);
    c.quadraticCurveTo(x + r * 1.3, g.y1, x + g.r1 * 1.05 + sway, g.y1 + g.r1 * 0.55);
    c.lineTo(x - g.r1 * 1.05 + sway, g.y1 + g.r1 * 0.55);
    c.quadraticCurveTo(x - r * 1.3, g.y1, x - r * 0.75, top);
    c.closePath();
    c.fill();
  };
  outfits.cape.behind = true;

  outfits.tutu = (c, g, t, dy) => {
    const x = g.cx, y = g.y2 + g.r2 * 0.82 + dy * 0.5, r = g.r2;
    for (const [w, col, off] of [[1.25, '#ffb3d1', 0.1], [1.12, '#ff8fbd', 0], [1.0, '#ffc6dd', -0.08]]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - r * w, y + off * r);
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        c.lineTo(x - r * w + u * 2 * r * w, y + off * r + (i % 2 ? r * 0.22 : r * 0.08) + Math.sin(u * Math.PI) * r * 0.12);
      }
      c.lineTo(x + r * w * 0.8, y + off * r - r * 0.16);
      c.quadraticCurveTo(x, y + off * r - r * 0.05, x - r * w * 0.8, y + off * r - r * 0.16);
      c.closePath();
      c.fill();
    }
  };

  // ---------- Things to hold (left hand) ----------
  // Each gets (ctx, hand {x, y}, size, time).

  const hands = {};

  hands.broom = (c, h, s) => {
    c.strokeStyle = '#8a5a2b';
    c.lineCap = 'round';
    c.lineWidth = s * 0.09;
    const top = { x: h.x + s * 0.22, y: h.y - s * 0.8 };
    const bottom = { x: h.x - s * 0.18, y: h.y + s * 1.05 };
    c.beginPath();
    c.moveTo(top.x, top.y);
    c.lineTo(bottom.x, bottom.y);
    c.stroke();
    c.fillStyle = '#d9a441';
    c.beginPath();
    c.moveTo(bottom.x - s * 0.1, bottom.y - s * 0.05);
    c.lineTo(bottom.x + s * 0.12, bottom.y - s * 0.02);
    c.lineTo(bottom.x + s * 0.28, bottom.y + s * 0.62);
    c.lineTo(bottom.x - s * 0.36, bottom.y + s * 0.58);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(120,80,20,0.6)';
    c.lineWidth = s * 0.02;
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.moveTo(bottom.x - s * 0.05 + i * s * 0.025, bottom.y);
      c.lineTo(bottom.x - s * 0.33 + i * s * 0.1, bottom.y + s * 0.58);
      c.stroke();
    }
    c.fillStyle = '#c0392b';
    roundRect(c, bottom.x - s * 0.13, bottom.y - s * 0.08, s * 0.27, s * 0.1, s * 0.03);
    c.fill();
  };

  hands.sparkler = (c, h, s, t) => {
    const tip = { x: h.x - s * 0.35, y: h.y - s * 1.0 };
    c.strokeStyle = '#555c66';
    c.lineWidth = s * 0.03;
    c.beginPath();
    c.moveTo(h.x + s * 0.05, h.y + s * 0.15);
    c.lineTo(tip.x, tip.y);
    c.stroke();
    const glow = c.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, s * 0.55);
    glow.addColorStop(0, 'rgba(255,240,180,0.95)');
    glow.addColorStop(0.3, 'rgba(255,200,90,0.45)');
    glow.addColorStop(1, 'rgba(255,200,90,0)');
    c.fillStyle = glow;
    circle(c, tip.x, tip.y, s * 0.55);
    // Sparks flicker: a new pattern 12 times a second
    const frame = Math.floor(t * 12);
    let seed = frame * 9301 + 49297;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    c.strokeStyle = '#fff3c4';
    c.lineWidth = Math.max(1, s * 0.015);
    for (let i = 0; i < 14; i++) {
      const a = rnd() * TAU, len = s * (0.15 + rnd() * 0.4);
      c.beginPath();
      c.moveTo(tip.x + Math.cos(a) * s * 0.05, tip.y + Math.sin(a) * s * 0.05);
      c.lineTo(tip.x + Math.cos(a) * len, tip.y + Math.sin(a) * len);
      c.stroke();
    }
  };

  hands.gift = (c, h, s) => {
    const w = s * 0.5, x = h.x - w * 0.55, y = h.y - w * 0.55;
    c.fillStyle = '#d23a3a';
    roundRect(c, x, y, w, w, s * 0.05);
    c.fill();
    c.fillStyle = '#f2c14e';
    c.fillRect(x + w * 0.42, y, w * 0.16, w);
    c.fillRect(x, y + w * 0.42, w, w * 0.16);
    c.strokeStyle = '#f2c14e';
    c.lineWidth = s * 0.05;
    for (const k of [-1, 1]) {
      c.beginPath();
      c.ellipse(x + w * 0.5 + k * w * 0.16, y - w * 0.08, w * 0.16, w * 0.1, k * 0.5, 0, TAU);
      c.stroke();
    }
  };

  hands.candycane = (c, h, s) => {
    const x = h.x - s * 0.02, bottom = h.y + s * 0.5, top = h.y - s * 0.55;
    const cane = () => {
      c.beginPath();
      c.moveTo(x, bottom);
      c.lineTo(x, top);
      c.arc(x - s * 0.16, top, s * 0.16, 0, Math.PI, true);
    };
    c.lineCap = 'butt';
    c.lineWidth = s * 0.12;
    c.strokeStyle = '#ffffff';
    cane();
    c.stroke();
    c.strokeStyle = '#d8333b';
    c.setLineDash([s * 0.09, s * 0.09]);
    cane();
    c.stroke();
    c.setLineDash([]);
  };

  hands.balloon = (c, h, s, t) => {
    const bx = h.x - s * 0.45 + Math.sin(t * 1.6) * s * 0.08;
    const by = h.y - s * 1.75 + Math.sin(t * 2.1) * s * 0.05;
    c.strokeStyle = 'rgba(80,80,90,0.8)';
    c.lineWidth = Math.max(1, s * 0.015);
    c.beginPath();
    c.moveTo(h.x, h.y);
    c.bezierCurveTo(h.x - s * 0.1, h.y - s * 0.5, bx + s * 0.15, by + s * 0.8, bx, by + s * 0.46);
    c.stroke();
    const grad = c.createRadialGradient(bx - s * 0.12, by - s * 0.15, 0, bx, by, s * 0.45);
    grad.addColorStop(0, '#ff8a8a');
    grad.addColorStop(1, '#d11f2f');
    c.fillStyle = grad;
    ellipse(c, bx, by, s * 0.36, s * 0.45);
    c.fill();
    c.beginPath();
    c.moveTo(bx - s * 0.05, by + s * 0.47);
    c.lineTo(bx + s * 0.05, by + s * 0.47);
    c.lineTo(bx, by + s * 0.42);
    c.closePath();
    c.fill();
  };

  hands.cocoa = (c, h, s, t) => {
    const w = s * 0.36, x = h.x - w * 0.5, y = h.y - w * 0.55;
    c.strokeStyle = '#ffffff';
    c.lineWidth = s * 0.06;
    c.beginPath();
    c.arc(x + w * 1.02, y + w * 0.45, w * 0.24, -Math.PI / 2, Math.PI / 2);
    c.stroke();
    c.fillStyle = '#ffffff';
    roundRect(c, x, y, w, w * 0.95, s * 0.05);
    c.fill();
    c.fillStyle = '#d23a3a';
    c.fillRect(x, y + w * 0.35, w, w * 0.2);
    c.fillStyle = '#6b3b22';
    ellipse(c, x + w * 0.5, y + s * 0.02, w * 0.46, w * 0.1);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = Math.max(1, s * 0.025);
    const fade = c.globalAlpha;
    for (let k = 0; k < 2; k++) {
      const sx = x + w * (0.3 + k * 0.4);
      const phase = t * 2 + k * 2;
      c.globalAlpha = fade * (0.4 + 0.3 * Math.sin(phase));
      c.beginPath();
      c.moveTo(sx, y - s * 0.04);
      c.bezierCurveTo(sx - s * 0.08, y - s * 0.18, sx + s * 0.08, y - s * 0.28, sx, y - s * 0.42);
      c.stroke();
    }
    c.globalAlpha = fade;
  };

  Snow.WARDROBE = { hats, outfits, hands, neck };
})();
