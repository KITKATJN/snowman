// A snowman is a handful of small numbers plus three short texts, so a whole card fits into
// the link itself (after the #). No server, no database: the link IS the card.
(function () {
  const Snow = (window.Snow = window.Snow || {});

  /** Every part and its choices. The index of a choice is what goes into the link. */
  Snow.OPTIONS = {
    hat: ['bucket', 'pompom', 'santa', 'top', 'none'],
    scarf: ['red', 'blue', 'green', 'striped', 'none'],
    eyes: ['coal', 'cartoon', 'happy', 'wink', 'glasses'],
    nose: ['carrot', 'long', 'red', 'none'],
    mouth: ['smile', 'grin', 'oh', 'none'],
    arms: ['wave', 'sticks', 'mittens', 'none'],
    buttons: ['coal', 'red', 'none'],
    scene: ['night', 'day', 'aurora'],
  };
  Snow.PARTS = Object.keys(Snow.OPTIONS);

  Snow.LIMITS = { to: 30, msg: 140, from: 30 };

  const VERSION = 1;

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

  Snow.randomLook = function (snowman) {
    for (const part of Snow.PARTS) {
      let choices = Snow.OPTIONS[part].map((_, i) => i);
      if (ALWAYS.includes(part)) choices = choices.filter((i) => Snow.OPTIONS[part][i] !== 'none');
      snowman.look[part] = choices[Math.floor(Math.random() * choices.length)];
    }
  };

  // ---------- Link format ----------
  // [version, middle%, head%, hat, scarf, eyes, nose, mouth, arms, buttons, scene, to, msg, from]
  // → JSON → UTF-8 → base64url (safe in URLs, survives messengers).

  Snow.encode = function (s) {
    const data = [VERSION, s.sizes[1], s.sizes[2]];
    for (const part of Snow.PARTS) data.push(s.look[part]);
    data.push(s.to, s.msg, s.from);
    return toBase64Url(JSON.stringify(data));
  };

  /** Returns a snowman, or null if the text isn't a valid card. Never trusts the input. */
  Snow.decode = function (code) {
    try {
      const data = JSON.parse(fromBase64Url(code));
      if (!Array.isArray(data) || data[0] !== VERSION) return null;
      const s = Snow.newSnowman();
      s.sizes = [100, clampInt(data[1], 35, 92, 74), clampInt(data[2], 25, 85, 54)];
      Snow.PARTS.forEach((part, i) => {
        s.look[part] = clampInt(data[3 + i], 0, Snow.OPTIONS[part].length - 1, 0);
      });
      const textAt = 3 + Snow.PARTS.length;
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
