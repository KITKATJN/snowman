// Everything on screen is drawn with the Canvas 2D API: no image files to download.
(function () {
  const Snow = (window.Snow = window.Snow || {});
  const TAU = Math.PI * 2;

  /** Small deterministic random generator, so stars and trees don't jump around. */
  function seeded(seed) {
    let s = seed >>> 0 || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /**
   * An off-screen canvas to draw into once and copy every frame. Pass the previous one to reuse
   * it: phones have little memory for canvases, and allocating new ones over and over makes the
   * browser throw their pictures away.
   */
  function layer(w, h, dpr, old) {
    const c = old ? old.canvas : document.createElement('canvas');
    const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
    if (c.width !== cw || c.height !== ch) {
      c.width = cw;
      c.height = ch;
    }
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, cw, ch);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { canvas: c, ctx: x };
  }

  /** True if the browser dropped this canvas's picture (it does that when memory is low). */
  function lost(l) {
    return !l || (typeof l.ctx.isContextLost === 'function' && l.ctx.isContextLost());
  }
  Snow.canvasLost = (ctx) => typeof ctx.isContextLost === 'function' && ctx.isContextLost();

  // Backgrounds are soft: they don't need the screen's full sharpness, and this saves memory.
  const cacheDpr = (dpr) => Math.min(dpr, 1.5);

  const PALETTES = {
    night: {
      sky: ['#081233', '#1c3466', '#2f4f8a'], hill: '#9db0d6', trees: '#18284d',
      ground: ['#d3def2', '#9fb4da'], snow: { hi: '#ffffff', mid: '#e8eefa', lo: '#a9bbdc' },
      glow: 1, city: { col: '#0a1230', win: '#ffd36b', far: '#34497d' },
    },
    day: {
      sky: ['#6fb1ee', '#a8d2f7', '#e2f1ff'], hill: '#e7eff8', trees: '#4c7d73',
      ground: ['#fbfdff', '#dce8f4'], snow: { hi: '#ffffff', mid: '#f2f7fc', lo: '#c4d4e6' },
      glow: 0.35, city: { col: '#8ea4c1', win: null, far: '#b8cbe1' },
    },
    aurora: {
      sky: ['#040b1c', '#0b2236', '#12384a'], hill: '#86a7b8', trees: '#0e2b36',
      ground: ['#c6dbe4', '#8eacbb'], snow: { hi: '#ffffff', mid: '#e5f1f4', lo: '#9fbdc8' },
      glow: 1, city: { col: '#06161f', win: '#ffd36b', far: '#24414f' },
    },
  };
  Snow.palette = (scene) => PALETTES[scene] || PALETTES.night;

  // ---------- Scene (side view) ----------

  const sceneCache = { key: '', back: null, front: null, lights: [], star: null };

  /**
   * o = { w, h, dpr, scene, city, horizon, groundY, areaTop, t }
   * horizon: where the snowy ground starts; groundY: where the snowman stands.
   * cache: pass your own object to draw elsewhere (the picture export) without disturbing the screen's.
   */
  Snow.drawScene = function (ctx, o, cache = sceneCache) {
    const key = [o.w, o.h, o.dpr, o.scene, o.city || 'none', Math.round(o.horizon), Math.round(o.groundY), Math.round(o.areaTop)].join('|');
    if (cache.key !== key || lost(cache.back) || lost(cache.front)) buildSceneLayers(o, key, cache);
    ctx.drawImage(cache.back.canvas, 0, 0, o.w, o.h);
    if (o.scene === 'aurora') drawAurora(ctx, o);
    ctx.drawImage(cache.front.canvas, 0, 0, o.w, o.h);
    drawTreeLights(ctx, o, cache);
  };

  function buildSceneLayers(o, key, cache) {
    const p = Snow.palette(o.scene);
    const { w, h } = o;
    const dpr = cacheDpr(o.dpr);
    const back = layer(w, h, dpr, cache.back);
    const front = layer(w, h, dpr, cache.front);
    const rnd = seeded(7);
    const city = o.city && o.city !== 'none' && Snow.CITIES && Snow.CITIES[o.city] ? o.city : null;
    const skyX = city ? w * 0.36 : w * 0.8; // with a city, the sun or moon moves out of its way

    // Sky
    let b = back.ctx;
    const sky = b.createLinearGradient(0, 0, 0, o.horizon);
    sky.addColorStop(0, p.sky[0]);
    sky.addColorStop(0.6, p.sky[1]);
    sky.addColorStop(1, p.sky[2]);
    b.fillStyle = sky;
    b.fillRect(0, 0, w, h);

    if (o.scene === 'day') {
      const sx = skyX, sy = o.horizon * 0.25, sr = Math.min(w, h) * 0.06;
      const glow = b.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 4);
      glow.addColorStop(0, 'rgba(255,250,225,0.9)');
      glow.addColorStop(1, 'rgba(255,250,225,0)');
      b.fillStyle = glow;
      b.fillRect(0, 0, w, h);
      b.fillStyle = '#fffbe8';
      circle(b, sx, sy, sr);
    } else {
      const count = Math.round((w * o.horizon) / (o.scene === 'aurora' ? 2600 : 1700));
      for (let i = 0; i < count; i++) {
        const x = rnd() * w, y = rnd() * o.horizon * 0.9, r = rnd() * 1.3 + 0.3;
        b.fillStyle = 'rgba(255,255,255,' + (0.35 + rnd() * 0.6).toFixed(2) + ')';
        circle(b, x, y, r);
      }
      if (o.scene === 'night') {
        // Crescent moon
        const mx = skyX, my = o.horizon * 0.22, mr = Math.min(w, h) * 0.05;
        const glow = b.createRadialGradient(mx, my, mr, mx, my, mr * 4);
        glow.addColorStop(0, 'rgba(255,244,214,0.35)');
        glow.addColorStop(1, 'rgba(255,244,214,0)');
        b.fillStyle = glow;
        b.fillRect(0, 0, w, h);
        // Cut the crescent on its own small canvas, so the sky and glow behind stay intact.
        const size = Math.ceil(mr * 2 + 4);
        const moon = layer(size, size, dpr);
        moon.ctx.fillStyle = '#fff4d6';
        circle(moon.ctx, size / 2, size / 2, mr);
        moon.ctx.globalCompositeOperation = 'destination-out';
        circle(moon.ctx, size / 2 + mr * 0.5, size / 2 - mr * 0.3, mr * 0.88);
        b.drawImage(moon.canvas, mx - size / 2, my - size / 2, size, size);
      }
    }

    // Front layer: city or forest, hills, ground, the New Year tree.
    const f = front.ctx;
    if (city) {
      Snow.CITIES[city](f, {
        w,
        base: o.horizon - h * 0.02,
        H: Math.max(80, (o.horizon - o.areaTop) * 0.78),
        X: w < 600 ? w * 0.8 : w * 0.74,
        col: p.city.col,
        win: p.city.win,
        far: p.city.far,
        night: o.scene !== 'day',
        rnd: seeded(77),
      });
    }
    // Far hill
    f.fillStyle = p.hill;
    f.beginPath();
    f.moveTo(0, o.horizon);
    for (let x = 0; x <= w; x += 8) {
      const y = o.horizon - h * 0.035 - Math.sin(x * 0.012 + 1.3) * h * 0.018 - Math.sin(x * 0.031) * h * 0.008;
      f.lineTo(x, y);
    }
    f.lineTo(w, o.horizon + 2);
    f.lineTo(0, o.horizon + 2);
    f.closePath();
    f.fill();
    // Distant fir trees (only without a city)
    f.fillStyle = p.trees;
    const treeRnd = seeded(42);
    for (let x = -10; !city && x < w + 10; x += 14 + treeRnd() * 34) {
      const base = o.horizon - h * 0.03 - Math.sin(x * 0.012 + 1.3) * h * 0.018;
      const th = h * (0.025 + treeRnd() * 0.04);
      fir(f, x, base, th * 0.55, th);
    }
    // Ground
    const ground = f.createLinearGradient(0, o.horizon, 0, h);
    ground.addColorStop(0, p.ground[0]);
    ground.addColorStop(1, p.ground[1]);
    f.fillStyle = ground;
    f.beginPath();
    f.moveTo(0, o.horizon + 6);
    f.quadraticCurveTo(w * 0.3, o.horizon - 6, w * 0.6, o.horizon + 2);
    f.quadraticCurveTo(w * 0.85, o.horizon + 8, w, o.horizon - 2);
    f.lineTo(w, h);
    f.lineTo(0, h);
    f.closePath();
    f.fill();
    // Sparkles in the snow
    f.fillStyle = 'rgba(255,255,255,0.9)';
    const sp = seeded(99);
    for (let i = 0; i < (w * (h - o.horizon)) / 2200; i++) {
      circle(f, sp() * w, o.horizon + 8 + sp() * (h - o.horizon), sp() * 1.1 + 0.3);
    }

    // The New Year tree, on the left, partly off-screen on narrow phones.
    const tall = Math.max(60, (o.groundY - o.areaTop) * 0.7);
    const tx = Math.min(w * 0.11, 90);
    const tree = drawBigTree(f, tx, o.groundY - tall * 0.02, tall, p);
    cache.lights = tree.lights;
    cache.star = tree.star;

    cache.key = key;
    cache.back = back;
    cache.front = front;
  }

  function fir(c, x, base, halfW, height) {
    c.beginPath();
    c.moveTo(x, base - height);
    c.lineTo(x + halfW, base);
    c.lineTo(x - halfW, base);
    c.closePath();
    c.fill();
  }

  function drawBigTree(c, x, base, height, p) {
    const tiers = 4;
    const lights = [];
    const width = height * 0.62;
    // Trunk
    c.fillStyle = '#5a3a22';
    c.fillRect(x - width * 0.06, base - height * 0.08, width * 0.12, height * 0.09);
    for (let i = 0; i < tiers; i++) {
      const top = base - height * (0.32 + i * 0.2) - height * 0.08;
      const bottom = base - height * (0.06 + i * 0.19);
      const half = (width / 2) * (1 - i * 0.2);
      const g = c.createLinearGradient(x - half, 0, x + half, 0);
      g.addColorStop(0, '#1f6b45');
      g.addColorStop(0.5, '#2e8a58');
      g.addColorStop(1, '#165236');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x, top);
      c.lineTo(x + half, bottom);
      c.quadraticCurveTo(x, bottom + height * 0.04, x - half, bottom);
      c.closePath();
      c.fill();
      // Snow on the branches
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.beginPath();
      c.moveTo(x - half, bottom);
      c.quadraticCurveTo(x, bottom + height * 0.04, x + half, bottom);
      c.quadraticCurveTo(x + half * 0.7, bottom - height * 0.035, x + half * 0.35, bottom - height * 0.01);
      c.quadraticCurveTo(x, bottom - height * 0.035, x - half * 0.35, bottom - height * 0.01);
      c.quadraticCurveTo(x - half * 0.7, bottom - height * 0.035, x - half, bottom);
      c.closePath();
      c.fill();
      // Garland: a row of lights along each tier
      const n = 5 - i;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n;
        const lx = x - half * 0.8 + u * half * 1.6;
        const ly = bottom - height * 0.05 - Math.sin(u * Math.PI) * -height * 0.012;
        lights.push({ x: lx, y: ly, r: Math.max(2, height * 0.012), color: k + i });
      }
    }
    const star = { x, y: base - height * 1.0, r: Math.max(5, height * 0.045) };
    return { lights, star };
  }

  const LIGHT_COLORS = ['#ff5a5a', '#ffd84d', '#6df0a8', '#55c8ff', '#ff8fc0'];

  function drawTreeLights(ctx, o, cache) {
    const p = Snow.palette(o.scene);
    for (let i = 0; i < cache.lights.length; i++) {
      const l = cache.lights[i];
      const twinkle = 0.55 + 0.45 * Math.sin(o.t * 2.4 + i * 1.7);
      const color = LIGHT_COLORS[l.color % LIGHT_COLORS.length];
      if (p.glow > 0.5) {
        ctx.globalAlpha = 0.35 * twinkle;
        ctx.fillStyle = color;
        circle(ctx, l.x, l.y, l.r * 3);
      }
      ctx.globalAlpha = 0.6 + 0.4 * twinkle;
      ctx.fillStyle = color;
      circle(ctx, l.x, l.y, l.r);
    }
    ctx.globalAlpha = 1;
    const s = cache.star;
    if (s) {
      if (p.glow > 0.5) {
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
        g.addColorStop(0, 'rgba(255,220,90,0.55)');
        g.addColorStop(1, 'rgba(255,220,90,0)');
        ctx.fillStyle = g;
        circle(ctx, s.x, s.y, s.r * 4);
      }
      starShape(ctx, s.x, s.y, s.r, s.r * 0.45, '#ffd84d');
    }
  }

  function drawAurora(ctx, o) {
    const bands = [
      ['rgba(90,255,170,', 0.18, 0.0, 0.55],
      ['rgba(100,200,255,', 0.28, 1.7, 0.35],
      ['rgba(190,120,255,', 0.1, 3.1, 0.3],
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [color, yFrac, phase, strength] of bands) {
      const baseY = o.horizon * (0.2 + yFrac);
      const height = o.horizon * 0.28;
      const g = ctx.createLinearGradient(0, baseY - height, 0, baseY + height * 0.3);
      g.addColorStop(0, color + '0)');
      g.addColorStop(0.7, color + strength + ')');
      g.addColorStop(1, color + '0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= o.w; x += 10) {
        const y = baseY + Math.sin(x * 0.006 + o.t * 0.35 + phase) * height * 0.35 + Math.sin(x * 0.017 - o.t * 0.5) * height * 0.08;
        ctx.lineTo(x, y);
      }
      for (let x = o.w; x >= 0; x -= 10) {
        const y = baseY - height + Math.sin(x * 0.006 + o.t * 0.35 + phase + 0.8) * height * 0.3;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- Snowman ----------

  /** Positions of the three balls for a snowman whose bottom ball has radius R. */
  Snow.snowmanGeometry = function (sizes, R, cx, groundY) {
    const r1 = R, r2 = (R * sizes[1]) / 100, r3 = (R * sizes[2]) / 100;
    const y1 = groundY - r1 * 0.9;
    const y2 = y1 - (r1 + r2) * 0.8;
    const y3 = y2 - (r2 + r3) * 0.82;
    return { cx, groundY, r1, r2, r3, y1, y2, y3, top: y3 - r3 * 1.95 };
  };

  /** The biggest bottom radius at which the whole snowman (with hat and arms) fits. */
  Snow.fitSnowman = function (sizes, height, width) {
    const m = sizes[1] / 100, h = sizes[2] / 100;
    const tall = 0.9 + 0.8 * (1 + m) + 0.82 * (m + h) + 1.95 * h;
    const wide = 2 * Math.max(1, m * 2.5) + 0.1;
    return Math.max(8, Math.min(height / tall, width / wide));
  };

  /**
   * o = { cx, groundY, R, snowman, t, wiggle (radians), drop: [0..1]×3, itemsAlpha, pose }
   * pose (all optional, 0 = still): hop (px up), apart (0..1, the balls float apart),
   * hatLift (0..1), nose (0..1, the carrot flies off and back), blink (0..1),
   * armsUp (0..1), tilt (extra head tilt, radians).
   */
  Snow.drawSnowman = function (ctx, o) {
    const s = o.snowman;
    const g = Snow.snowmanGeometry(s.sizes, o.R, o.cx, o.groundY);
    const tone = Snow.palette(Snow.lookName(s, 'scene')).snow;
    const drop = o.drop || [1, 1, 1];
    const fall = (i) => -(1 - easeOutBounce(clamp01(drop[i]))) * (o.groundY + g.r1 * 4);
    const itemsAlpha = o.itemsAlpha === undefined ? 1 : o.itemsAlpha;
    const pose = o.pose || {};
    const hop = pose.hop || 0;
    const midUp = -(pose.apart || 0) * g.r2 * 0.4; // body floats up a little,
    const headUp = midUp - (pose.apart || 0) * g.r3 * 0.6; // the head a bit more

    ctx.save();
    if (o.wiggle) {
      ctx.translate(g.cx, g.groundY);
      ctx.rotate(o.wiggle);
      ctx.translate(-g.cx, -g.groundY);
    }

    // Shadow on the snow: smaller while the snowman is in the air
    const air = clamp01(1 - hop / (g.r1 * 1.2));
    ctx.fillStyle = 'rgba(60,90,140,' + (0.22 * (0.5 + 0.5 * air)).toFixed(3) + ')';
    ctx.beginPath();
    ctx.ellipse(g.cx, g.groundY - g.r1 * 0.02, g.r1 * 1.05 * clamp01(drop[0] * 1.2) * (0.75 + 0.25 * air), g.r1 * 0.16, 0, 0, TAU);
    ctx.fill();

    ctx.translate(0, -hop);
    const look = (part) => Snow.lookName(s, part);
    const W = Snow.WARDROBE || { outfits: {}, hands: {} };
    const outfit = W.outfits[look('outfit')];
    const held = W.hands[look('hand')];

    ctx.globalAlpha = itemsAlpha;
    if (itemsAlpha > 0 && outfit && outfit.behind) outfit(ctx, g, o.t, midUp);
    let hands = null;
    if (itemsAlpha > 0) hands = drawArms(ctx, g, look('arms'), o.t, pose.armsUp || 0, midUp);
    ctx.globalAlpha = 1;

    if (drop[0] > 0) ball(ctx, g.cx, g.y1 + fall(0), g.r1, tone, 11);
    if (drop[1] > 0) ball(ctx, g.cx, g.y2 + fall(1) + midUp, g.r2, tone, 23);

    ctx.globalAlpha = itemsAlpha;
    if (itemsAlpha > 0) {
      drawButtons(ctx, g, look('buttons'), midUp);
      if (outfit && !outfit.behind) {
        ctx.save();
        outfit(ctx, g, o.t, midUp);
        ctx.restore();
      }
      if (held && hands) {
        ctx.save();
        held(ctx, hands.left, g.r2 * 1.3, o.t);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    // The head tilts a little, as if alive.
    const tilt = Math.sin(o.t * 1.3) * 0.035 + (pose.tilt || 0);
    ctx.save();
    ctx.translate(g.cx, g.y3 + g.r3 * 0.8 + fall(2) + headUp);
    ctx.rotate(tilt);
    ctx.translate(-g.cx, -(g.y3 + g.r3 * 0.8));
    if (drop[2] > 0) ball(ctx, g.cx, g.y3, g.r3, tone, 37);
    ctx.globalAlpha = itemsAlpha;
    if (itemsAlpha > 0) {
      drawScarf(ctx, g, look('scarf'));
      drawFace(ctx, g, look('eyes'), look('nose'), look('mouth'), pose);
      drawHat(ctx, g, look('hat'), pose.hatLift || 0);
    }
    ctx.restore();

    ctx.restore();
    return g;
  };

  Snow.easeOutBounce = (x) => easeOutBounce(clamp01(x));

  function ball(ctx, x, y, r, tone, seed) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
    g.addColorStop(0, tone.hi);
    g.addColorStop(0.55, tone.mid);
    g.addColorStop(1, tone.lo);
    ctx.fillStyle = g;
    circle(ctx, x, y, r);
    ctx.strokeStyle = 'rgba(100,130,170,0.35)';
    ctx.lineWidth = Math.max(1, r * 0.02);
    ctx.stroke();
    // A few soft dents, so it looks like packed snow and not a plastic ball.
    const rnd = seeded(seed);
    ctx.fillStyle = 'rgba(140,165,200,0.16)';
    for (let i = 0; i < 6; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.75;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.05 + rnd() * 0.06), r * (0.03 + rnd() * 0.04), a, 0, TAU);
      ctx.fill();
    }
  }

  /** armsUp 0..1 raises both arms ("hooray!"); dy moves them with the body. */
  function drawArms(ctx, g, kind, t, armsUp, dy) {
    if (kind === 'none') return null;
    const len = g.r2 * 1.45;
    const y = g.y2 - g.r2 * 0.15 + dy;
    const up = armsUp * 0.85;
    const shake = armsUp * Math.sin(t * 16) * 0.12;
    const left = { x: g.cx - g.r2 * 0.82, y, a: Math.PI + 0.38 + up - shake };
    const right = { x: g.cx + g.r2 * 0.82, y, a: -0.38 - up + shake };
    if (kind === 'wave') right.a = -1.05 + Math.sin(t * 5) * 0.32 - armsUp * 0.25;
    const ends = {};
    for (const [side, arm] of [['left', left], ['right', right]]) {
      const end = stick(ctx, arm.x, arm.y, arm.a, len, Math.max(2, g.r2 * 0.075));
      if (kind === 'mittens') mitten(ctx, end.x, end.y, arm.a, g.r2 * 0.22);
      ends[side] = { x: end.x, y: end.y, a: arm.a };
    }
    return ends; // where the hands are, for things to hold
  }

  function stick(ctx, x, y, a, len, width) {
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    const mx = x + Math.cos(a) * len * 0.5 + Math.cos(a + Math.PI / 2) * len * 0.06;
    const my = y + Math.sin(a) * len * 0.5 + Math.sin(a + Math.PI / 2) * len * 0.06;
    ctx.strokeStyle = '#6b4428';
    ctx.lineCap = 'round';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(mx, my, ex, ey);
    ctx.stroke();
    // Twigs
    ctx.lineWidth = width * 0.6;
    for (const [at, turn, l] of [[0.62, -0.55, 0.28], [0.8, 0.6, 0.22]]) {
      const bx = x + Math.cos(a) * len * at, by = y + Math.sin(a) * len * at;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a + turn) * len * l, by + Math.sin(a + turn) * len * l);
      ctx.stroke();
    }
    return { x: ex, y: ey };
  }

  function mitten(ctx, x, y, a, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = '#e0403a';
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.3, size * 0.75, size, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size * 0.7, -size * 0.1, size * 0.3, size * 0.45, 0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -size * 0.8, size * 0.45, size * 1.6, size * 0.4, size * 0.2);
    ctx.fill();
    ctx.restore();
  }

  function drawButtons(ctx, g, kind, dy) {
    if (kind === 'none') return;
    const r = g.r2 * 0.085;
    for (let i = 0; i < 3; i++) {
      const y = g.y2 - g.r2 * 0.42 + i * g.r2 * 0.42 + dy;
      if (kind === 'gold') {
        const gold = ctx.createRadialGradient(g.cx - r * 0.3, y - r * 0.3, 0, g.cx, y, r * 1.1);
        gold.addColorStop(0, '#fff1a8');
        gold.addColorStop(1, '#d49b1c');
        ctx.fillStyle = gold;
        circle(ctx, g.cx, y, r * 1.1);
      } else if (kind === 'red') {
        ctx.fillStyle = '#e53935';
        circle(ctx, g.cx, y, r * 1.1);
        ctx.fillStyle = '#9e1f1c';
        circle(ctx, g.cx - r * 0.3, y, r * 0.18);
        circle(ctx, g.cx + r * 0.3, y, r * 0.18);
      } else {
        coal(ctx, g.cx, y, r);
      }
    }
  }

  function coal(ctx, x, y, r) {
    ctx.fillStyle = '#1d1f26';
    circle(ctx, x, y, r);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    circle(ctx, x - r * 0.32, y - r * 0.32, r * 0.28);
  }

  function drawFace(ctx, g, eyes, nose, mouth, pose) {
    const x = g.cx, y = g.y3, r = g.r3;
    // Rosy cheeks
    ctx.fillStyle = 'rgba(255,120,140,0.22)';
    circle(ctx, x - r * 0.58, y + r * 0.22, r * 0.17);
    circle(ctx, x + r * 0.58, y + r * 0.22, r * 0.17);

    const ex = r * 0.34, ey = y - r * 0.16, s = r * 0.115;
    const left = x - ex, right = x + ex;
    // Blinking squashes the open eyes for a moment.
    const lid = 1 - 0.92 * clamp01(pose.blink || 0);
    const squash = (fn) => {
      if (lid >= 0.999) return fn();
      ctx.save();
      ctx.translate(0, ey);
      ctx.scale(1, lid);
      ctx.translate(0, -ey);
      fn();
      ctx.restore();
    };
    const closedEye = (cx) => {
      ctx.strokeStyle = '#1d1f26';
      ctx.lineWidth = s * 0.55;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, ey + s * 0.5, s * 1.05, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    };
    if (eyes === 'coal') {
      squash(() => {
        coal(ctx, left, ey, s);
        coal(ctx, right, ey, s);
      });
    } else if (eyes === 'cartoon') {
      squash(() => {
        for (const cx of [left, right]) {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#1d1f26';
          ctx.lineWidth = s * 0.25;
          ctx.beginPath();
          ctx.ellipse(cx, ey, s * 1.45, s * 1.8, 0, 0, TAU);
          ctx.fill();
          ctx.stroke();
          coal(ctx, cx + s * 0.25, ey + s * 0.35, s * 0.85);
        }
      });
    } else if (eyes === 'happy') {
      closedEye(left);
      closedEye(right);
    } else if (eyes === 'wink') {
      squash(() => coal(ctx, left, ey, s));
      closedEye(right);
    } else if (eyes === 'hearts') {
      squash(() => {
        for (const cx of [left, right]) heart(ctx, cx, ey + s * 0.15, s * 2.0, '#e8334a');
      });
    } else if (eyes === 'stars') {
      squash(() => {
        for (const cx of [left, right]) starShape(ctx, cx, ey, s * 1.6, s * 0.7, '#f5b301');
      });
    } else if (eyes === 'glasses') {
      ctx.strokeStyle = '#111';
      ctx.lineWidth = s * 0.35;
      ctx.beginPath();
      ctx.moveTo(left + s * 1.6, ey - s * 0.2);
      ctx.quadraticCurveTo(x, ey - s * 0.9, right - s * 1.6, ey - s * 0.2);
      ctx.stroke();
      for (const cx of [left, right]) {
        const lens = ctx.createLinearGradient(cx, ey - s * 1.6, cx, ey + s * 1.6);
        lens.addColorStop(0, '#3a4a6a');
        lens.addColorStop(1, '#0d0f14');
        ctx.fillStyle = lens;
        roundRect(ctx, cx - s * 1.7, ey - s * 1.3, s * 3.4, s * 2.6, s * 1.1);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = s * 0.3;
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.9, ey - s * 0.6);
        ctx.lineTo(cx - s * 0.2, ey - s * 0.9);
        ctx.stroke();
        ctx.strokeStyle = '#111';
        ctx.lineWidth = s * 0.35;
      }
    }

    // Nose. pose.nose 0..1: it pops off ("achoo!"), spins through the air and lands back.
    const nx = x + r * 0.02, ny = y + r * 0.1;
    const flight = clamp01(pose.nose || 0);
    ctx.save();
    if (flight > 0) {
      const k = Math.sin(Math.PI * flight);
      ctx.translate(nx + k * r * 1.5, ny - k * r * 1.2);
      ctx.rotate(flight * TAU * 2);
      ctx.translate(-nx, -ny);
    }
    if (nose === 'carrot' || nose === 'long') {
      const len = r * (nose === 'long' ? 1.15 : 0.62), half = r * 0.1;
      const grad = ctx.createLinearGradient(nx, ny - half, nx, ny + half);
      grad.addColorStop(0, '#ffa040');
      grad.addColorStop(1, '#e2570c');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(nx, ny - half);
      ctx.quadraticCurveTo(nx + len * 0.6, ny - half * 0.3, nx + len, ny + len * 0.1);
      ctx.quadraticCurveTo(nx + len * 0.6, ny + half * 0.9, nx, ny + half);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(150,50,0,0.45)';
      ctx.lineWidth = Math.max(1, r * 0.02);
      for (let i = 1; i <= 3; i++) {
        const u = i / 4.2;
        ctx.beginPath();
        ctx.moveTo(nx + len * u, ny - half * (1 - u) + len * 0.02 * u);
        ctx.lineTo(nx + len * u - half * 0.3, ny + half * (1 - u) * 0.6 + len * 0.03 * u);
        ctx.stroke();
      }
    } else if (nose === 'red') {
      const rn = r * 0.15;
      const grad = ctx.createRadialGradient(nx - rn * 0.3, ny - rn * 0.3, 0, nx, ny, rn);
      grad.addColorStop(0, '#ff7a6e');
      grad.addColorStop(1, '#c62828');
      ctx.fillStyle = grad;
      circle(ctx, nx, ny, rn);
    }
    ctx.restore();

    // Mouth
    if (mouth === 'smile') {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (0.27 + i * 0.115);
        coal(ctx, x + Math.cos(a) * r * 0.5, y + r * 0.02 + Math.sin(a) * r * 0.5, r * 0.055);
      }
    } else if (mouth === 'grin') {
      const my = y + r * 0.36, mw = r * 0.34;
      ctx.fillStyle = '#3b2229';
      ctx.beginPath();
      ctx.moveTo(x - mw, my);
      ctx.quadraticCurveTo(x, my + r * 0.05, x + mw, my);
      ctx.quadraticCurveTo(x, my + r * 0.45, x - mw, my);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff6f7d';
      ctx.beginPath();
      ctx.ellipse(x, my + r * 0.17, mw * 0.42, r * 0.07, 0, 0, TAU);
      ctx.fill();
    } else if (mouth === 'tongue') {
      const my = y + r * 0.38, mw = r * 0.3;
      ctx.strokeStyle = '#2a1d22';
      ctx.lineWidth = r * 0.06;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - mw, my - r * 0.05);
      ctx.quadraticCurveTo(x, my + r * 0.12, x + mw, my - r * 0.05);
      ctx.stroke();
      ctx.fillStyle = '#ff6f7d';
      ctx.beginPath();
      ctx.moveTo(x + r * 0.02, my + r * 0.03);
      ctx.quadraticCurveTo(x + r * 0.03, my + r * 0.3, x + r * 0.15, my + r * 0.27);
      ctx.quadraticCurveTo(x + r * 0.25, my + r * 0.22, x + r * 0.2, my);
      ctx.closePath();
      ctx.fill();
    } else if (mouth === 'oh') {
      ctx.fillStyle = '#3b2229';
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.46, r * 0.1, r * 0.13, 0, 0, TAU);
      ctx.fill();
    }
  }

  const SCARF = {
    red: ['#e0403a', '#a82a25'],
    blue: ['#3a72e0', '#2850a6'],
    green: ['#2fa35e', '#1e7543'],
    striped: ['#e0403a', '#a82a25'],
    yellow: ['#f2c230', '#c99a16'],
    purple: ['#8a52d6', '#6236a8'],
    xmas: ['#2fa35e', '#1e7543'],
    rainbow: ['#e0403a', '#a82a25'],
  };
  // Scarves with stripes, and the colours the stripes cycle through
  const STRIPES = {
    striped: ['rgba(255,255,255,0.9)'],
    xmas: ['#e0403a', '#ffffff'],
    rainbow: ['#f2a03a', '#f2d23a', '#3aa35e', '#3a72e0', '#8a52d6', '#e0403a'],
  };

  function drawScarf(ctx, g, kind) {
    if (kind === 'none') return;
    const [color, dark] = SCARF[kind];
    const r = g.r3, x = g.cx;
    // The neck is where the head circle crosses the body circle: wrap the scarf right there,
    // only a little wider than the snowman at that height, so nothing sticks out.
    const d = g.y2 - g.y3;
    const a = Math.max(r * 0.4, Math.min(r * 0.95, (d * d + g.r3 * g.r3 - g.r2 * g.r2) / (2 * d)));
    const y = g.y3 + a;
    const neck = Math.sqrt(Math.max(0, r * r - a * a));
    const halfW = neck * 1.14 + r * 0.05, h = r * 0.3;
    const sag = h * 0.35; // the band curves around the round neck
    const band = new Path2D();
    band.moveTo(x - halfW, y - h * 0.5);
    band.quadraticCurveTo(x, y - h * 0.5 + sag * 2, x + halfW, y - h * 0.5);
    band.quadraticCurveTo(x + halfW + h * 0.32, y + sag * 0.3, x + halfW * 0.97, y + h * 0.5);
    band.quadraticCurveTo(x, y + h * 0.5 + sag * 2, x - halfW * 0.97, y + h * 0.5);
    band.quadraticCurveTo(x - halfW - h * 0.32, y + sag * 0.3, x - halfW, y - h * 0.5);
    band.closePath();
    // The hanging end
    const tail = new Path2D();
    const tx = x + halfW * 0.5, ty = y + h * 0.35, tl = Math.max(g.r2 * 0.7, r * 0.9), tw = r * 0.32;
    tail.moveTo(tx - tw * 0.5, ty);
    tail.lineTo(tx + tw * 0.5, ty);
    tail.lineTo(tx + tw * 0.75, ty + tl);
    tail.lineTo(tx - tw * 0.15, ty + tl * 0.98);
    tail.closePath();

    for (const path of [tail, band]) {
      ctx.fillStyle = path === tail ? dark : color;
      ctx.fill(path);
      const stripes = STRIPES[kind];
      if (stripes) {
        ctx.save();
        ctx.clip(path);
        const wide = kind === 'rainbow';
        let k = 0;
        if (path === band) {
          for (let sx = x - halfW; sx < x + halfW; sx += r * (wide ? 0.17 : 0.3)) {
            ctx.fillStyle = stripes[k++ % stripes.length];
            ctx.fillRect(sx, y - h, r * (wide ? 0.17 : 0.13), h * 3);
          }
        } else {
          for (let sy = ty + tl * 0.15; sy < ty + tl; sy += tl * (wide ? 0.14 : 0.25)) {
            ctx.fillStyle = stripes[k++ % stripes.length];
            ctx.fillRect(tx - tw, sy, tw * 2.5, tl * (wide ? 0.14 : 0.09));
          }
        }
        ctx.restore();
      }
    }
    // Fringe
    ctx.strokeStyle = dark;
    ctx.lineWidth = Math.max(1, r * 0.035);
    for (let i = 0; i < 4; i++) {
      const fx = tx - tw * 0.1 + i * tw * 0.27;
      const fy = ty + tl * 0.99 - i * tl * 0.005;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + tw * 0.06, fy + r * 0.16);
      ctx.stroke();
    }
  }

  /** lift 0..1: the snowman raises its hat in greeting. */
  function drawHat(ctx, g, kind, lift) {
    if (kind === 'none') return;
    const x = g.cx, y = g.y3, r = g.r3;
    ctx.save();
    ctx.translate(x + lift * r * 0.25, y - r * 0.7 - lift * r * 0.75);
    ctx.rotate(-0.1 - lift * 0.35);
    ctx.translate(-x, -(y - r * 0.7));
    const extra = Snow.WARDROBE && Snow.WARDROBE.hats[kind];
    if (extra) {
      extra(ctx, x, y, r);
      ctx.restore();
      return;
    }

    if (kind === 'bucket') {
      const y0 = y - r * 0.6, top = y0 - r * 1.05, wb = r * 0.82, wt = r * 0.58;
      const metal = ctx.createLinearGradient(x - wb, 0, x + wb, 0);
      metal.addColorStop(0, '#71859a');
      metal.addColorStop(0.35, '#dbe5ee');
      metal.addColorStop(0.6, '#a9b9c9');
      metal.addColorStop(1, '#62778c');
      ctx.fillStyle = metal;
      ctx.beginPath();
      ctx.moveTo(x - wb, y0);
      ctx.lineTo(x - wt, top);
      ctx.lineTo(x + wt, top);
      ctx.lineTo(x + wb, y0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d7186';
      ctx.beginPath();
      ctx.ellipse(x, top, wt, r * 0.09, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#8ea2b6';
      roundRect(ctx, x - wb * 1.04, y0 - r * 0.1, wb * 2.08, r * 0.16, r * 0.08);
      ctx.fill();
      // Ribs
      ctx.strokeStyle = 'rgba(70,90,110,0.45)';
      ctx.lineWidth = Math.max(1, r * 0.03);
      for (const f of [0.35, 0.7]) {
        const yy = y0 - (y0 - top) * f, ww = wb - (wb - wt) * f;
        ctx.beginPath();
        ctx.moveTo(x - ww, yy);
        ctx.lineTo(x + ww, yy);
        ctx.stroke();
      }
      // Handle
      ctx.strokeStyle = '#55697d';
      ctx.lineWidth = Math.max(1.5, r * 0.04);
      ctx.beginPath();
      ctx.arc(x, y0 - r * 0.45, wb * 0.95, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
    } else if (kind === 'pompom') {
      const y0 = y - r * 0.45;
      const dome = new Path2D();
      dome.moveTo(x - r * 0.98, y0);
      dome.bezierCurveTo(x - r * 0.95, y0 - r * 1.25, x + r * 0.95, y0 - r * 1.25, x + r * 0.98, y0);
      dome.closePath();
      ctx.fillStyle = '#e2493f';
      ctx.fill(dome);
      ctx.save();
      ctx.clip(dome);
      ctx.fillStyle = '#ffffff';
      for (const f of [0.35, 0.62]) ctx.fillRect(x - r * 1.2, y0 - r * f - r * 0.06, r * 2.4, r * 0.11);
      ctx.restore();
      ctx.fillStyle = '#f3efe6';
      roundRect(ctx, x - r * 1.04, y0 - r * 0.2, r * 2.08, r * 0.34, r * 0.12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = Math.max(1, r * 0.025);
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * r * 0.22, y0 - r * 0.17);
        ctx.lineTo(x + i * r * 0.22, y0 + r * 0.11);
        ctx.stroke();
      }
      fluff(ctx, x + r * 0.08, y0 - r * 0.98, r * 0.28);
    } else if (kind === 'santa') {
      const y0 = y - r * 0.5;
      const red = ctx.createLinearGradient(x - r, y0 - r * 1.6, x + r, y0);
      red.addColorStop(0, '#ff5a4e');
      red.addColorStop(1, '#b3211b');
      ctx.fillStyle = red;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.95, y0);
      ctx.quadraticCurveTo(x - r * 0.4, y0 - r * 1.7, x + r * 0.35, y0 - r * 1.35);
      ctx.quadraticCurveTo(x + r * 1.0, y0 - r * 1.05, x + r * 1.25, y0 - r * 0.35);
      ctx.quadraticCurveTo(x + r * 0.8, y0 - r * 0.75, x + r * 0.95, y0);
      ctx.closePath();
      ctx.fill();
      fluffBand(ctx, x, y0, r * 1.02, r * 0.2);
      fluff(ctx, x + r * 1.25, y0 - r * 0.3, r * 0.22);
    } else if (kind === 'top') {
      const y0 = y - r * 0.72, cw = r * 0.62, ch = r * 1.25;
      const silk = ctx.createLinearGradient(x - cw, 0, x + cw, 0);
      silk.addColorStop(0, '#121217');
      silk.addColorStop(0.4, '#3a3a46');
      silk.addColorStop(1, '#0c0c10');
      ctx.fillStyle = '#121217';
      ctx.beginPath();
      ctx.ellipse(x, y0, r * 0.98, r * 0.17, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = silk;
      ctx.fillRect(x - cw, y0 - ch, cw * 2, ch);
      ctx.fillStyle = '#26262e';
      ctx.beginPath();
      ctx.ellipse(x, y0 - ch, cw, r * 0.12, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#d23a33';
      ctx.fillRect(x - cw, y0 - r * 0.38, cw * 2, r * 0.2);
      // Holly sprig: it's New Year after all.
      ctx.fillStyle = '#2e8a58';
      for (const a of [-0.5, 0.5]) {
        ctx.beginPath();
        ctx.ellipse(x + cw * 0.55 + Math.cos(a) * r * 0.16, y0 - r * 0.3 + Math.sin(a) * r * 0.05, r * 0.16, r * 0.07, a, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#e53935';
      circle(ctx, x + cw * 0.5, y0 - r * 0.28, r * 0.06);
      circle(ctx, x + cw * 0.62, y0 - r * 0.22, r * 0.06);
    }
    ctx.restore();
  }

  function fluff(ctx, x, y, r) {
    ctx.fillStyle = '#ffffff';
    const rnd = seeded(5);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      circle(ctx, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * (0.45 + rnd() * 0.15));
    }
    circle(ctx, x, y, r * 0.7);
    ctx.fillStyle = 'rgba(180,195,215,0.35)';
    circle(ctx, x + r * 0.2, y + r * 0.25, r * 0.35);
  }

  function fluffBand(ctx, x, y, halfW, h) {
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, x - halfW, y - h, halfW * 2, h * 1.7, h * 0.8);
    ctx.fill();
    for (let i = 0; i <= 8; i++) circle(ctx, x - halfW + (i / 8) * halfW * 2, y - h * 0.15 + (i % 2) * h * 0.25, h * 0.6);
  }

  // ---------- Build field (seen from above) ----------

  const fieldCache = { key: '', layer: null };

  Snow.drawField = function (ctx, w, h, dpr) {
    const key = w + '|' + h + '|' + dpr;
    if (fieldCache.key !== key || lost(fieldCache.layer)) {
      const l = layer(w, h, Math.min(dpr, 1), fieldCache.layer);
      const g = l.ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#f4f8fd');
      g.addColorStop(1, '#e1ebf6');
      l.ctx.fillStyle = g;
      l.ctx.fillRect(0, 0, w, h);
      const rnd = seeded(3);
      for (let i = 0; i < (w * h) / 900; i++) {
        l.ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.95)' : 'rgba(170,195,225,0.35)';
        circle(l.ctx, rnd() * w, rnd() * h, rnd() * 1.4 + 0.3);
      }
      fieldCache.key = key;
      fieldCache.layer = l;
    }
    ctx.drawImage(fieldCache.layer.canvas, 0, 0, w, h);
  };

  /** The ball being rolled, seen from above. angle makes the dents turn as it rolls. */
  Snow.drawRollingBall = function (ctx, x, y, r, angle, targetR) {
    ctx.fillStyle = 'rgba(70,100,150,0.2)';
    ctx.beginPath();
    ctx.ellipse(x + r * 0.15, y + r * 0.2, r * 1.02, r * 0.95, 0, 0, TAU);
    ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.6, '#eef4fb');
    g.addColorStop(1, '#bfd0e4');
    ctx.fillStyle = g;
    circle(ctx, x, y, r);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const rnd = seeded(17);
    ctx.fillStyle = 'rgba(130,160,200,0.22)';
    for (let i = 0; i < 9; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.8;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * (0.05 + rnd() * 0.06), r * 0.035, a, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    if (targetR && targetR > r) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(70,110,170,0.55)';
      ctx.beginPath();
      ctx.arc(x, y, targetR, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  };

  // ---------- Falling snow ----------

  Snow.makeFlakes = function (w, h, count) {
    const flakes = [];
    for (let i = 0; i < count; i++) flakes.push(newFlake(w, h, true));
    return flakes;
  };

  function newFlake(w, h, anywhere) {
    const r = Math.random() * 2.2 + 0.6;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -5,
      r,
      vy: 18 + r * 14 + Math.random() * 10,
      sway: Math.random() * TAU,
    };
  }

  Snow.drawFlakes = function (ctx, flakes, w, h, dt) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt;
      f.sway += dt * 1.2;
      f.x += Math.sin(f.sway) * 12 * dt;
      if (f.y > h + 5) flakes[i] = newFlake(w, h, false);
      circle(ctx, f.x, f.y, f.r);
    }
  };

  // ---------- Helpers ----------

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0, r), 0, TAU);
    ctx.fill();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  Snow.roundRect = roundRect;

  function heart(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.45);
    ctx.bezierCurveTo(x - size * 0.9, y - size * 0.1, x - size * 0.45, y - size * 0.75, x, y - size * 0.3);
    ctx.bezierCurveTo(x + size * 0.45, y - size * 0.75, x + size * 0.9, y - size * 0.1, x, y + size * 0.45);
    ctx.fill();
  }

  function starShape(ctx, x, y, outer, inner, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? inner : outer;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function easeOutBounce(x) {
    const n1 = 7.5625, d1 = 2.75;
    if (x < 1 / d1) return n1 * x * x;
    if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
    if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
    return n1 * (x -= 2.625 / d1) * x + 0.984375;
  }
})();
