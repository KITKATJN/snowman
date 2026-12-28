// Anonymous statistics with GoatCounter: no cookies, no personal data, no third-party script.
// Each event is one tiny image request: https://www.goatcounter.com/help/pixel
// Nothing is sent from localhost, from a file on disk, or from automated browsers.
// Open the site once with ?notrack to stop counting your own visits on that device
// (it's remembered), and with ?track to count them again.
(function () {
  const Snow = (window.Snow = window.Snow || {});
  const GC = 'https://kitkajn.goatcounter.com';
  const KEY = 'snowman-notrack';

  function remembered() {
    try {
      if (/[?&]notrack\b/.test(location.search)) localStorage.setItem(KEY, '1');
      if (/[?&]track\b/.test(location.search)) localStorage.removeItem(KEY);
      return localStorage.getItem(KEY) === '1';
    } catch (e) {
      return /[?&]notrack\b/.test(location.search); // storage blocked: only this visit
    }
  }

  const off =
    location.protocol === 'file:' ||
    /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname) ||
    remembered();

  function send(params) {
    if (off) return;
    const q = new URLSearchParams(params);
    if (navigator.webdriver) q.set('b', '153'); // marks test robots, GoatCounter filters them out
    q.set('rnd', Math.random().toString(36).slice(2));
    const img = new Image();
    img.src = GC + '/count?' + q.toString();
  }

  /** A page visit. The card itself (after #) is never sent. */
  Snow.trackView = function () {
    send({
      p: location.pathname,
      t: document.title,
      r: document.referrer,
      s: [screen.width, screen.height, window.devicePixelRatio || 1].join(','),
    });
  };

  /** An event, e.g. Snow.track('built'). Event names never start with "/". */
  Snow.track = function (name) {
    send({ p: name, t: name, e: 'true' });
  };

  /**
   * How many visitors triggered this event, from the public counter
   * (needs "Allow adding visitor counts on your website" in GoatCounter settings).
   * Cached by GoatCounter for up to 4 hours. Resolves to a number, or null.
   */
  Snow.fetchCount = function (name) {
    return fetch(GC + '/counter/' + encodeURIComponent(name) + '.json')
      .then((r) => (r.status === 404 ? { count: '0' } : r.ok ? r.json() : null)) // 404: nobody yet
      .then((data) => {
        if (!data) return null;
        const n = parseInt(String(data.count).replace(/\D/g, ''), 10);
        return Number.isFinite(n) ? n : null;
      })
      .catch(() => null);
  };
})();
