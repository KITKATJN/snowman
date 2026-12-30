// A snowman is a handful of small numbers plus three short texts, so a whole card fits into
// the link itself (after the #). No server, no database: the link IS the card.
(function () {
  const Snow = (window.Snow = window.Snow || {});

  /**
   * Every part and its choices. The index of a choice is what goes into the link, so these lists
   * only ever grow at the end: links people already sent must keep showing the same snowman.
   */
  Snow.OPTIONS = {
    hat: ['bucket', 'pompom', 'santa', 'top', 'none', 'sombrero', 'ushanka', 'beret', 'kokoshnik',
      'tyrolean', 'viking', 'crown', 'cowboy', 'chef', 'party', 'earmuffs', 'straw'],
    scarf: ['red', 'blue', 'green', 'striped', 'none', 'yellow', 'purple', 'xmas', 'rainbow'],
    eyes: ['coal', 'cartoon', 'happy', 'wink', 'glasses', 'hearts', 'stars'],
    nose: ['carrot', 'long', 'red', 'none'],
    mouth: ['smile', 'grin', 'oh', 'none', 'tongue'],
    arms: ['wave', 'sticks', 'mittens', 'none'],
    buttons: ['coal', 'red', 'none', 'gold'],
    scene: ['night', 'day', 'aurora'],
    outfit: ['none', 'bowtie', 'tie', 'poncho', 'lei', 'medal', 'cape', 'tutu'],
    hand: ['none', 'broom', 'sparkler', 'gift', 'candycane', 'balloon', 'cocoa'],
    city: ['none', 'paris', 'barcelona', 'berlin', 'london', 'moscow', 'tokyo', 'newyork', 'rome'],
  };
  /** Order in the link (append-only, like the lists above). */
  Snow.PARTS = Object.keys(Snow.OPTIONS);
  /** The parts in version-1 links, which had no outfit, hand or city yet. */
  const PARTS_V1 = ['hat', 'scarf', 'eyes', 'nose', 'mouth', 'arms', 'buttons', 'scene'];
  /** Order of the tabs on screen. */
  Snow.TABS = ['hat', 'scarf', 'outfit', 'hand', 'eyes', 'nose', 'mouth', 'arms', 'buttons', 'city', 'scene'];

  /** Choices in the order to show them: "none" goes last, unless it's the natural first choice. */
  Snow.optionOrder = function (part) {
    const list = Snow.OPTIONS[part].map((_, i) => i);
    if (Snow.OPTIONS[part][0] === 'none') return list;
    return list.filter((i) => Snow.OPTIONS[part][i] !== 'none').concat(list.filter((i) => Snow.OPTIONS[part][i] === 'none'));
  };

  Snow.LIMITS = { to: 30, msg: 140, from: 30 };

  const VERSION = 2;

  /** sizes: bottom ball is 100, the other two are a percentage of it. */
  Snow.newSnowman = function () {
    const look = {};
    for (const part of Snow.PARTS) look[part] = 0;
    return { sizes: [100, 74, 54], look, to: '', msg: '', from: '' };
  };

  /** A choice by name: lookName(snowman, 'hat') → 'bucket'. */
  Snow.lookName = function (snowman, part) {
    return Snow.OPTIONS[part][snowman.look[part]] || Snow.OPTIONS[part][0];
  };

  // Without these it doesn't look like a snowman any more; a hat and a scarf may be skipped.
  const ALWAYS = ['eyes', 'nose', 'mouth', 'arms', 'buttons'];
  // Extras: often there, but not always, so random snowmen don't all look overloaded.
  const SOMETIMES = { outfit: 0.45, hand: 0.4, city: 0.35 }; // chance of "none"

  Snow.randomLook = function (snowman) {
    for (const part of Snow.PARTS) {
      const all = Snow.OPTIONS[part].map((_, i) => i);
      const some = all.filter((i) => Snow.OPTIONS[part][i] !== 'none');
      let choices = all;
      if (ALWAYS.includes(part)) choices = some;
      if (part in SOMETIMES) {
        const none = Snow.OPTIONS[part].indexOf('none');
        choices = Math.random() < SOMETIMES[part] ? [none] : some;
      }
      snowman.look[part] = choices[Math.floor(Math.random() * choices.length)];
    }
  };

  // ---------- Link format ----------
  // Version 2: [2, middle%, head%, to, msg, from, ...one number per part in Snow.PARTS order]
  //   New parts are added at the end; an older link simply has fewer numbers (= "none").
  // Version 1: [1, middle%, head%, hat, scarf, eyes, nose, mouth, arms, buttons, scene, to, msg, from]
  // Both → JSON → UTF-8 → base64url (safe in URLs, survives messengers).

  Snow.encode = function (s) {
    const data = [VERSION, s.sizes[1], s.sizes[2], s.to, s.msg, s.from];
    for (const part of Snow.PARTS) data.push(s.look[part]);
    return toBase64Url(JSON.stringify(data));
  };

  /** Returns a snowman, or null if the text isn't a valid card. Never trusts the input. */
  Snow.decode = function (code) {
    try {
      const data = JSON.parse(fromBase64Url(code));
      if (!Array.isArray(data) || (data[0] !== 1 && data[0] !== 2)) return null;
      const s = Snow.newSnowman();
      s.sizes = [100, clampInt(data[1], 35, 92, 74), clampInt(data[2], 25, 85, 54)];
      const v1 = data[0] === 1;
      const parts = v1 ? PARTS_V1 : Snow.PARTS;
      const looksAt = v1 ? 3 : 6;
      const textAt = v1 ? 3 + PARTS_V1.length : 3;
      parts.forEach((part, i) => {
        s.look[part] = clampInt(data[looksAt + i], 0, Snow.OPTIONS[part].length - 1, 0);
      });
      s.to = cleanText(data[textAt], Snow.LIMITS.to);
      s.msg = cleanText(data[textAt + 1], Snow.LIMITS.msg);
      s.from = cleanText(data[textAt + 2], Snow.LIMITS.from);
      return s;
    } catch (e) {
      return null;
    }
  };

  /** The page address plus this card. Drops ?lang and ?notrack: the friend gets their own. */
  Snow.makeLink = function (snowman) {
    const base = location.href.split(/[?#]/)[0];
    return base + '#c=' + Snow.encode(snowman);
  };

  /** The card code in the current address, or null. */
  Snow.codeFromHash = function () {
    const match = /(?:^#|&)c=([A-Za-z0-9_-]+)/.exec(location.hash);
    return match ? match[1] : null;
  };

  function clampInt(value, min, max, fallback) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  /** Removes control and text-direction characters, trims to max length. */
  function cleanText(value, max) {
    if (typeof value !== 'string') return '';
    return Array.from(value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' '))
      .slice(0, max)
      .join('')
      .trim();
  }
  Snow.cleanText = cleanText;

  function toBase64Url(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(code) {
    let b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }
})();
