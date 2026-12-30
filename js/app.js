// Screens: intro → build (roll 3 balls) → dress → message → share. A shared link opens "card".
(function () {
  const Snow = window.Snow;
  const t = Snow.t;
  const $ = (sel) => document.querySelector(sel);

  const canvas = $('#scene');
  const ctx = canvas.getContext('2d');
  const ui = {
    app: $('#app'),
    topbar: $('#topbar'),
    progress: $('#progress'),
    intro: $('#intro'),
    introText: $('#intro .intro-text'),
    build: $('#build'),
    buildHint: $('#buildHint'),
    placeBtn: $('#placeBtn'),
    dress: $('#dress'),
    tabs: $('#tabs'),
    options: $('#options'),
    message: $('#message'),
    toInput: $('#toInput'),
    msgInput: $('#msgInput'),
    fromInput: $('#fromInput'),
    suggestions: $('#suggestions'),
    linkBox: $('#linkBox'),
    card: $('#card'),
    cardText: $('#card .card-text'),
    cardTo: $('#cardTo'),
    cardMsg: $('#cardMsg'),
    cardFrom: $('#cardFrom'),
    introCounter: $('#introCounter'),
    cardCounter: $('#cardCounter'),
    backToEditBtn: $('#backToEditBtn'),
    toast: $('#toast'),
    langSelect: $('#langSelect'),
    langCurrent: $('#langCurrent'),
  };

  const PART_ICONS = {
    hat: '🎩', scarf: '🧣', outfit: '👔', hand: '🎁', eyes: '👀', nose: '🥕', mouth: '😊',
    arms: '🖐️', buttons: '⚫', city: '🏙️', scene: '🌌',
  };

  // The public counter stays hidden until this many people have really built a snowman:
  // a big number makes people want to join, a tiny one doesn't.
  const COUNTER_MIN = 100;

  // Ball sizes during rolling, as a fraction of the field size.
  const ROLL = { start: 0.045, min: [0.13, 0.1, 0.075], max: [0.24, 0.2, 0.16], growth: 0.035, shrinkNext: 0.9 };

  let W = 0, H = 0, dpr = 1;
  let mode = 'intro';
  let snowman = Snow.newSnowman();
  let part = 'hat';
  let preview = false; // card opened by the sender to check it
  let time = 0, last = performance.now();
  let dropStart = -10; // when the balls started falling into place
  let action = null; // what the snowman is doing right now: { name, start, dur }
  let nextActionAt = 0; // when it does something by itself next
  let nextBlinkAt = 2;
  let landedFor = null; // the build whose landing jump was already done
  let blinkStart = -10;
  let lastGeometry = null;
  let flakes = [];
  let area = { top: 0, bottom: 0 };
  let field = { top: 0, bottom: 0 }; // where the ball can roll (build screen)
  let rollBase = 300; // ball sizes scale with this, fixed for one build

  function applyTexts() {
    document.documentElement.lang = Snow.lang;
    document.title = t('title') + ' ☃️';
    for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
    for (const el of document.querySelectorAll('[data-i18n-placeholder]')) el.placeholder = t(el.dataset.i18nPlaceholder);
    const year = Snow.newYear();
    ui.suggestions.textContent = '';
    for (let i = 0; i < 4; i++) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = t('sug' + i, { year });
      chip.addEventListener('click', () => {
        ui.msgInput.value = chip.textContent;
        syncMessage();
      });
      ui.suggestions.appendChild(chip);
    }
  }

  function openFromHash() {
    const code = Snow.codeFromHash();
    if (!code) return false;
    const card = Snow.decode(code);
    if (!card) {
      clearHash();
      snowman = Snow.newSnowman();
      dropStart = time;
      setMode('intro');
      toast(t('brokenLink'), 6000);
      return true;
    }
    snowman = card;
    preview = false;
    openCard();
    Snow.track('card-opened');
    return true;
  }

  // ---------- Modes ----------

  function setMode(next) {
    mode = next;
    ui.app.dataset.mode = next;
    ui.intro.hidden = next !== 'intro';
    ui.build.hidden = next !== 'build';
    ui.dress.hidden = next !== 'dress';
    ui.message.hidden = next !== 'message';
    ui.card.hidden = next !== 'card';
    ui.topbar.hidden = !(next === 'build' || next === 'dress' || next === 'message');
    updateArea();
  }

  function fillCard() {
    ui.cardTo.textContent = snowman.to ? t('cardToName', { name: snowman.to }) : t('cardToNobody');
    ui.cardMsg.textContent = snowman.msg || t('sug0', { year: Snow.newYear() });
    ui.cardFrom.textContent = snowman.from ? t('cardFrom', { name: snowman.from }) : '';
    ui.cardFrom.hidden = !snowman.from;
  }

  function openCard() {
    fillCard();
    ui.backToEditBtn.hidden = !preview;
    setMode('card');
    dropStart = time + 0.3; // the snowman builds itself in front of the friend
  }

  $('#startBtn').addEventListener('click', () => startBuild(true));
  $('#makeOwnBtn').addEventListener('click', () => {
    if (!preview) Snow.track('card-reply'); // a friend builds one back: the card spread
    clearHash();
    preview = false;
    startBuild(true);
  });
  ui.backToEditBtn.addEventListener('click', () => {
    preview = false;
    setMode('message');
  });

  // ---------- Build: roll three snowballs ----------

  const roll = { stage: 0, radii: [], x: 0, y: 0, r: 0, angle: 0, target: null, wasReady: false, wasMax: false };
  let trail = null; // canvas with the paths the ball left in the snow

  function startBuild(fresh) {
    if (fresh) snowman = Snow.newSnowman();
    roll.stage = 0;
    roll.radii = [];
    setMode('build');
    rollBase = fieldBase();
    newTrail(false);
    newBall();
  }

  function fieldBase() {
    return Math.max(220, Math.min(W, (field.bottom - field.top) * 0.85, 520));
  }

  function limits() {
    const base = rollBase;
    const i = roll.stage;
    let max = ROLL.max[i] * base;
    if (i > 0) max = Math.min(max, roll.radii[i - 1] * ROLL.shrinkNext);
    const min = Math.min(ROLL.min[i] * base, max * 0.85);
    return { min, max };
  }

  function newBall() {
    roll.x = W / 2;
    roll.y = (field.top + field.bottom) / 2;
    roll.r = ROLL.start * rollBase;
    roll.angle = 0;
    roll.wasReady = false;
    roll.wasMax = false;
    updateBuildUi();
  }

  /**
   * Clean snow for the trail. keep: copy the old trail over (after a resize).
   * The same canvas is reused when the size hasn't changed, to spare the phone's memory.
   */
  function newTrail(keep) {
    const tdpr = Math.min(dpr, 1.5); // the trail is soft, it doesn't need full sharpness
    const tw = Math.max(1, Math.round(W * tdpr)), th = Math.max(1, Math.round(H * tdpr));
    if (trail && !keep && trail.width === tw && trail.height === th && !Snow.canvasLost(trail.getContext('2d'))) {
      const t0 = trail.getContext('2d');
      t0.setTransform(1, 0, 0, 1, 0, 0);
      t0.clearRect(0, 0, tw, th);
      t0.setTransform(tdpr, 0, 0, tdpr, 0, 0);
      return;
    }
    const old = trail;
    trail = document.createElement('canvas');
    trail.width = tw;
    trail.height = th;
    const tctx = trail.getContext('2d');
    if (keep && old) tctx.drawImage(old, 0, 0, tw, th);
    tctx.setTransform(tdpr, 0, 0, tdpr, 0, 0);
  }

  function updateBall(dt) {
    if (!roll.target) return;
    const f = field;
    const { max } = limits();
    const dx = roll.target.x - roll.x, dy = roll.target.y - roll.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) return;
    const step = Math.min(dist, Math.max(4, dist * 0.35), 1400 * dt);
    const nx = clamp(roll.x + (dx / dist) * step, roll.r, W - roll.r);
    const ny = clamp(roll.y + (dy / dist) * step, f.top + roll.r, f.bottom - roll.r);
    const moved = Math.hypot(nx - roll.x, ny - roll.y);
    if (moved < 0.2) return;
    // The ball leaves a trail of packed snow behind it.
    const tctx = trail.getContext('2d');
    tctx.strokeStyle = '#dde6f1';
    tctx.lineCap = 'round';
    tctx.lineWidth = roll.r * 1.5;
    tctx.beginPath();
    tctx.moveTo(roll.x, roll.y);
    tctx.lineTo(nx, ny);
    tctx.stroke();
    roll.x = nx;
    roll.y = ny;
    roll.r = Math.min(max, roll.r + moved * ROLL.growth);
    roll.angle += moved / roll.r;
    updateBuildUi();
  }

  function updateBuildUi() {
    const { min, max } = limits();
    const ready = roll.r >= min;
    const full = roll.r >= max - 0.01;
    ui.placeBtn.disabled = !ready;
    ui.placeBtn.classList.toggle('pulse', ready);
    let hint = t('hint' + roll.stage);
    if (full) hint = t('hintMax');
    else if (ready) hint = t('hintReady');
    else if (roll.r > ROLL.start * rollBase * 1.3) hint = t('hintGrow');
    ui.buildHint.textContent = hint;
    if (ready && !roll.wasReady) buzz(15);
    if (full && !roll.wasMax) buzz([10, 40, 10]);
    roll.wasReady = ready;
    roll.wasMax = full;
    // Progress: three balls in the top bar
    ui.progress.textContent = '';
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('span');
      dot.className = 'dot' + (i < roll.stage ? ' done' : i === roll.stage ? ' current' : '');
      dot.title = t('stage' + i);
      ui.progress.appendChild(dot);
    }
    const label = document.createElement('span');
    label.className = 'stage-label';
    label.textContent = t('stage' + roll.stage);
    ui.progress.appendChild(label);
  }

  ui.placeBtn.addEventListener('click', () => {
    if (roll.r < limits().min) return;
    roll.radii.push(roll.r);
    buzz(25);
    roll.stage++;
    if (roll.stage === 3) finishBuild(roll.radii);
    else newBall();
  });

  $('#restartBtn').addEventListener('click', () => startBuild(false));
  $('#skipBtn').addEventListener('click', () => finishBuild(null));

  function finishBuild(radii) {
    Snow.track('built');
    if (!radii) Snow.track('built-skipped-rolling');
    if (radii) {
      snowman.sizes = [
        100,
        clamp(Math.round((radii[1] / radii[0]) * 100), 35, 92),
        clamp(Math.round((radii[2] / radii[0]) * 100), 25, 85),
      ];
    } else {
      snowman.sizes = [100, 74, 54];
    }
    setMode('dress');
    renderOptions();
    dropStart = time;
    nudgeTabs();
  }

  // Pointer input: works for touch, mouse and pen.
  canvas.addEventListener('pointerdown', (e) => {
    if (mode === 'build') {
      canvas.setPointerCapture(e.pointerId);
      roll.target = { x: e.clientX, y: e.clientY };
    } else if (mode !== 'build' && hitSnowman(e.clientX, e.clientY)) {
      startAction(pickAction()); // poke it and it does a trick
      buzz(12);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (mode === 'build' && roll.target) roll.target = { x: e.clientX, y: e.clientY };
  });
  const release = () => (roll.target = null);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  function hitSnowman(x, y) {
    const g = lastGeometry;
    if (!g) return false;
    return x > g.cx - g.r1 * 1.1 && x < g.cx + g.r1 * 1.1 && y > g.top && y < g.groundY;
  }

  // ---------- Scrollable rows: arrows show there is more ----------

  function setupScroller(row) {
    const box = row.parentElement;
    const left = box.querySelector('.scroll-hint.left');
    const right = box.querySelector('.scroll-hint.right');
    const update = () => {
      const max = row.scrollWidth - row.clientWidth;
      left.classList.toggle('show', row.scrollLeft > 4);
      right.classList.toggle('show', max > 4 && row.scrollLeft < max - 4);
    };
    row.addEventListener('scroll', update, { passive: true });
    left.addEventListener('click', () => row.scrollBy({ left: -row.clientWidth * 0.6, behavior: 'smooth' }));
    right.addEventListener('click', () => row.scrollBy({ left: row.clientWidth * 0.6, behavior: 'smooth' }));
    if (window.ResizeObserver) new ResizeObserver(update).observe(row);
    return update;
  }
  const updateTabsHint = setupScroller(ui.tabs);
  const updateSuggestionsHint = setupScroller(ui.suggestions);
  const updateOptionsHint = setupScroller(ui.options);

  /** The first time the dress-up row appears, it slides a little to show it scrolls. */
  let nudged = false;
  function nudgeTabs() {
    if (nudged) return;
    nudged = true;
    setTimeout(() => {
      if (mode !== 'dress' || ui.tabs.scrollLeft > 0 || ui.tabs.scrollWidth <= ui.tabs.clientWidth) return;
      ui.tabs.scrollTo({ left: 90, behavior: 'smooth' });
      setTimeout(() => ui.tabs.scrollTo({ left: 0, behavior: 'smooth' }), 650);
    }, 2300);
  }

  // ---------- "New snowman": back to the start screen ----------

  $('#newBtn').addEventListener('click', () => {
    const started = mode !== 'build' || roll.stage > 0 || roll.r > ROLL.start * rollBase * 1.3;
    if (started && !window.confirm(t('newConfirm'))) return;
    clearHash();
    preview = false;
    snowman = Snow.newSnowman();
    action = null;
    dropStart = time;
    setMode('intro');
  });

  // ---------- Dress up ----------

  function buildTabs() {
    ui.tabs.textContent = '';
    for (const p of Snow.TABS) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'tab';
      tab.dataset.part = p;
      tab.setAttribute('role', 'tab');
      tab.innerHTML = '<span class="tab-icon" aria-hidden="true"></span><span class="tab-label"></span>';
      tab.querySelector('.tab-icon').textContent = PART_ICONS[p];
      tab.querySelector('.tab-label').textContent = t('part_' + p);
      tab.addEventListener('click', () => {
        part = p;
        renderOptions();
        ui.options.scrollLeft = 0;
      });
      ui.tabs.appendChild(tab);
    }
  }

  function renderOptions() {
    requestAnimationFrame(updateTabsHint);
    for (const tab of ui.tabs.children) {
      const active = tab.dataset.part === part;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    }
    ui.options.textContent = '';
    Snow.optionOrder(part).forEach((i) => {
      const name = Snow.OPTIONS[part][i];
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip' + (snowman.look[part] === i ? ' selected' : '');
      chip.textContent = t('opt_' + part + '_' + name);
      chip.addEventListener('click', () => {
        snowman.look[part] = i;
        renderOptions();
      });
      ui.options.appendChild(chip);
    });
    requestAnimationFrame(updateOptionsHint);
  }

  $('#randomBtn').addEventListener('click', () => {
    Snow.randomLook(snowman);
    renderOptions();
    startAction('wiggle');
  });

  $('#toMessageBtn').addEventListener('click', () => {
    ui.toInput.value = snowman.to;
    ui.msgInput.value = snowman.msg || t('sug0', { year: Snow.newYear() });
    ui.fromInput.value = snowman.from;
    ui.linkBox.hidden = true;
    syncMessage();
    setMode('message');
    requestAnimationFrame(updateSuggestionsHint);
  });

  // ---------- Message and sharing ----------

  ui.toInput.maxLength = Snow.LIMITS.to;
  ui.msgInput.maxLength = Snow.LIMITS.msg;
  ui.fromInput.maxLength = Snow.LIMITS.from;
  for (const input of [ui.toInput, ui.msgInput, ui.fromInput]) input.addEventListener('input', syncMessage);

  function syncMessage() {
    snowman.to = Snow.cleanText(ui.toInput.value, Snow.LIMITS.to);
    snowman.msg = Snow.cleanText(ui.msgInput.value, Snow.LIMITS.msg);
    snowman.from = Snow.cleanText(ui.fromInput.value, Snow.LIMITS.from);
  }

  $('#backBtn').addEventListener('click', () => setMode('dress'));

  $('#previewBtn').addEventListener('click', () => {
    syncMessage();
    preview = true;
    openCard();
  });

  $('#sendBtn').addEventListener('click', async () => {
    syncMessage();
    if (!snowman.msg) snowman.msg = t('sug0', { year: Snow.newYear() });
    const url = Snow.makeLink(snowman);
    if (navigator.share) {
      try {
        await navigator.share({ title: t('shareTitle'), text: t('shareText'), url });
        Snow.track('sent');
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return; // the user closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      Snow.track('sent');
      toast(t('copied'));
    } catch (e) {
      ui.linkBox.hidden = false;
      ui.linkBox.querySelector('span').textContent = t('copyFailed');
      const field = ui.linkBox.querySelector('input');
      field.value = url;
      field.focus();
      field.select();
    }
  });

  $('#imageBtn').addEventListener('click', () => {
    syncMessage();
    const image = renderImage();
    image.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'snowman.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: t('shareTitle') });
          Snow.track('image-saved');
          return;
        } catch (e) {
          if (e && e.name === 'AbortError') return;
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'snowman.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      Snow.track('image-saved');
      toast(t('imageSaved'));
    }, 'image/png');
  });

  /** A 1080×1350 picture: the scene with the snowman, the message below. */
  function renderImage() {
    const w = 1080, h = 1350;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    const textTop = 900;
    const groundY = textTop - 30;
    const areaTop = 80;
    const scene = Snow.lookName(snowman, 'scene');
    const city = Snow.lookName(snowman, 'city');
    Snow.drawScene(x, { w, h, dpr: 1, scene, city, horizon: groundY - 170, groundY, areaTop, t: 1.2 }, {});
    const cx = w * 0.55;
    const R = Snow.fitSnowman(snowman.sizes, groundY - areaTop, 2 * Math.min(cx, w - cx) * 0.95);
    Snow.drawSnowman(x, { cx, groundY, R, snowman, t: 0.3 });
    // Message card
    x.fillStyle = 'rgba(255,255,255,0.92)';
    Snow.roundRect(x, 60, textTop, w - 120, h - textTop - 60, 44);
    x.fill();
    const font = '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif';
    x.textAlign = 'center';
    x.fillStyle = '#5b6b8c';
    x.font = '600 38px ' + font;
    x.fillText(snowman.to ? t('cardToName', { name: snowman.to }) : t('cardToNobody'), w / 2, textTop + 70);
    x.fillStyle = '#16213e';
    x.font = '800 52px ' + font;
    const lines = wrapText(x, snowman.msg || t('sug0', { year: Snow.newYear() }), w - 220).slice(0, 4);
    lines.forEach((line, i) => x.fillText(line, w / 2, textTop + 150 + i * 64));
    if (snowman.from) {
      x.fillStyle = '#5b6b8c';
      x.font = 'italic 600 38px ' + font;
      x.fillText(t('cardFrom', { name: snowman.from }), w / 2, h - 120);
    }
    x.fillStyle = 'rgba(255,255,255,0.75)';
    x.font = '600 28px ' + font;
    x.fillText(t('imageFooter'), w / 2, h - 22);
    return c;
  }

  function wrapText(c, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (c.measureText(test).width <= maxWidth) {
        line = test;
      } else {
        if (line) lines.push(line);
        line = word;
        while (c.measureText(line).width > maxWidth && line.length > 1) {
          let cut = line.length - 1;
          while (cut > 1 && c.measureText(line.slice(0, cut)).width > maxWidth) cut--;
          lines.push(line.slice(0, cut));
          line = line.slice(cut);
        }
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  // ---------- Layout, drawing loop ----------

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); // sharper than 2x isn't visible, but costs memory
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    flakes = Snow.makeFlakes(W, H, Math.min(140, Math.round((W * H) / 9000)));
    updateArea();
    if (trail) newTrail(true);
    if (mode === 'build') {
      rollBase = fieldBase();
      roll.x = clamp(roll.x, roll.r, W - roll.r);
      roll.y = clamp(roll.y, field.top + roll.r, field.bottom - roll.r);
    }
  }

  /** The free space between the UI on top and the panel at the bottom, for the snowman. */
  function updateArea() {
    let top = 12, bottom = H - 12;
    if (mode === 'build') {
      const fTop = ui.topbar.getBoundingClientRect().bottom;
      field = { top: fTop, bottom: Math.max(fTop + 120, ui.build.getBoundingClientRect().top) };
    } else if (mode === 'intro') {
      top = ui.introText.getBoundingClientRect().bottom + 8;
      bottom = ui.intro.querySelector('.intro-actions').getBoundingClientRect().top - 10;
    } else if (mode === 'card') {
      top = ui.cardText.getBoundingClientRect().bottom + 10;
      bottom = ui.card.querySelector('.card-actions').getBoundingClientRect().top - 10;
    } else if (mode === 'dress' || mode === 'message') {
      top = ui.topbar.getBoundingClientRect().bottom + 8;
      bottom = (mode === 'dress' ? ui.dress : ui.message).getBoundingClientRect().top - 8;
    }
    area = { top, bottom: Math.max(top + 80, bottom) };
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    // Start every frame from a solid colour: even if the phone drops a cached picture,
    // nothing from the previous frame can show through or smear.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = mode === 'build' ? '#e9f0f8' : '#0b1638';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (mode === 'build') {
      if (Snow.canvasLost(trail.getContext('2d'))) newTrail(false); // dropped by the browser: clean snow
      updateBall(dt);
      Snow.drawField(ctx, W, H, dpr);
      ctx.drawImage(trail, 0, 0, W, H);
      const { min } = limits();
      Snow.drawRollingBall(ctx, roll.x, roll.y, roll.r, roll.angle, roll.r < min ? min : 0);
      Snow.drawFlakes(ctx, flakes, W, H, dt * 0.6);
    } else {
      const scene = Snow.lookName(snowman, 'scene');
      const groundY = area.bottom - 6;
      const horizon = groundY - Math.min(90, (groundY - area.top) * 0.28);
      const city = Snow.lookName(snowman, 'city');
      Snow.drawScene(ctx, { w: W, h: H, dpr, scene, city, horizon, groundY, areaTop: area.top, t: time });
      const cx = W < 600 ? W * 0.56 : W / 2;
      // 10% headroom, so jumps and tricks stay on screen.
      const R = Math.min(
        Snow.fitSnowman(snowman.sizes, (groundY - area.top - 4) * 0.9, 2 * Math.min(cx, W - cx) * 0.95),
        H * 0.2
      );
      const since = time - dropStart;
      const drop = [0, 1, 2].map((i) => (since - i * 0.32) / 0.7);
      const itemsAlpha = clamp((since - 1.45) / 0.4, 0, 1);
      // Once it has landed, the snowman jumps for joy, then does a trick every few seconds.
      if (since > 1.9 && landedFor !== dropStart) {
        landedFor = dropStart;
        startAction('hop');
      }
      if (since > 2.5 && !action && time >= nextActionAt) startAction(pickAction());
      const { pose, wiggle } = currentPose(R);
      lastGeometry = Snow.drawSnowman(ctx, { cx, groundY, R, snowman, t: time, drop, itemsAlpha, wiggle, pose });
      Snow.drawFlakes(ctx, flakes, W, H, dt);
    }
    requestAnimationFrame(frame);
  }

  // ---------- The snowman's tricks ----------

  const ACTIONS = { hop: 0.8, wiggle: 1.1, apart: 1.6, hat: 1.4, sneeze: 1.6, hooray: 1.3 };

  /** A random trick that makes sense for this snowman (no hat tipping without a hat). */
  function pickAction() {
    const has = (part) => Snow.lookName(snowman, part) !== 'none';
    const list = ['hop', 'wiggle', 'apart'];
    if (has('hat')) list.push('hat');
    if (has('nose')) list.push('sneeze');
    if (has('arms')) list.push('hooray');
    const choices = list.filter((name) => !action || name !== action.name);
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function startAction(name) {
    action = { name, start: time, dur: ACTIONS[name] };
    nextActionAt = time + ACTIONS[name] + 4 + Math.random() * 4;
  }

  /** How the snowman is posed right now: see Snow.drawSnowman for the meaning of each value. */
  function currentPose(R) {
    const pose = {};
    let wiggle = 0;
    if (time >= nextBlinkAt) {
      blinkStart = time;
      nextBlinkAt = time + 2.5 + Math.random() * 3.5;
    }
    const b = (time - blinkStart) / 0.18;
    if (b >= 0 && b <= 1) pose.blink = Math.sin(Math.PI * b);
    if (!action) return { pose, wiggle };
    const p = (time - action.start) / action.dur;
    if (p >= 1) {
      action = null;
      return { pose, wiggle };
    }
    const bump = Math.sin(Math.PI * p);
    switch (action.name) {
      case 'hop': // two little jumps
        pose.hop = Math.abs(Math.sin(Math.PI * 2 * p)) * R * (p < 0.5 ? 0.22 : 0.12);
        break;
      case 'wiggle': {
        const s = time - action.start;
        wiggle = Math.sin(s * 18) * 0.09 * Math.exp(-s * 3);
        break;
      }
      case 'apart': // pops apart for a second, then drops back together
        pose.apart = p < 0.25 ? Math.sin((p / 0.25) * Math.PI / 2) : p < 0.5 ? 1 : 1 - Snow.easeOutBounce((p - 0.5) / 0.5);
        break;
      case 'hat': // raises the hat in greeting
        pose.hatLift = bump;
        pose.tilt = bump * 0.08;
        break;
      case 'sneeze': // "achoo!": the carrot flies off and lands back
        pose.tilt = p < 0.2 ? -Math.sin((p / 0.2) * Math.PI) * 0.18 : 0;
        pose.nose = clamp((p - 0.15) / 0.85, 0, 1);
        pose.blink = p > 0.1 && p < 0.35 ? 1 : pose.blink;
        break;
      case 'hooray': // both arms up and a small jump
        pose.armsUp = bump;
        pose.hop = Math.max(0, Math.sin(Math.PI * 2 * p)) * R * 0.1;
        break;
    }
    return { pose, wiggle };
  }

  // ---------- Small helpers ----------

  let toastTimer = 0;
  function toast(text, ms = 3200) {
    ui.toast.textContent = text;
    ui.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove('show'), ms);
  }

  function clearHash() {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }

  function buzz(pattern) {
    if (navigator.vibrate) navigator.vibrate(pattern);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // ---------- Startup (last, so everything above is defined) ----------

  applyTexts();
  buildTabs();
  setupLanguages();
  resize();
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(updateArea);
    for (const el of [ui.topbar, ui.introText, ui.build, ui.dress, ui.message, ui.card, ui.cardText]) ro.observe(el);
  }
  window.addEventListener('hashchange', openFromHash);
  Snow.trackView();
  if (!openFromHash()) setMode('intro');
  requestAnimationFrame(frame);
  showCounter();

  /** "1 234 уже слепили снеговика", once there are enough to be worth showing. */
  let builtCount = null;
  function showCounter() {
    Snow.fetchCount('built').then((n) => {
      if (n === null || n < COUNTER_MIN) return;
      builtCount = n;
      renderCounter();
    });
  }
  function renderCounter() {
    if (builtCount === null) return;
    ui.introCounter.textContent = '☃️ ' + Snow.tCount('counterIntro', builtCount);
    ui.cardCounter.textContent = Snow.tCount('counterCard', builtCount);
    ui.introCounter.hidden = false;
    ui.cardCounter.hidden = false;
    updateArea();
  }

  // ---------- Language switcher ----------

  function setupLanguages() {
    ui.langSelect.textContent = '';
    for (const [code, name] of Snow.LANGS) {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = name;
      ui.langSelect.appendChild(option);
    }
    ui.langSelect.value = Snow.lang;
    ui.langCurrent.textContent = '🌐 ' + Snow.lang.toUpperCase();
    ui.langSelect.addEventListener('change', () => {
      const oldDefault = t('sug0', { year: Snow.newYear() });
      Snow.setLang(ui.langSelect.value, true);
      ui.langCurrent.textContent = '🌐 ' + Snow.lang.toUpperCase();
      // Re-draw every text on screen in the new language, keeping what the user made.
      applyTexts();
      buildTabs();
      renderOptions();
      renderCounter();
      if (mode === 'build') updateBuildUi();
      if (mode === 'card') fillCard();
      if (ui.msgInput.value === oldDefault) {
        ui.msgInput.value = t('sug0', { year: Snow.newYear() });
        syncMessage();
      }
      updateArea();
    });
  }

  // For tests and the console: Snow.debug.state()
  Snow.debug = {
    state: () => ({ mode, snowman, roll: { stage: roll.stage, r: roll.r, radii: roll.radii.slice() } }),
    play: (name) => startAction(name),
    action: () => action && action.name,
  };
})();
