// Anonymous statistics with GoatCounter: no cookies, no personal data, no third-party script.
// Each event is one tiny image request: https://www.goatcounter.com/help/pixel
// Nothing is sent from localhost, from a file on disk, from automated browsers, or with ?notrack.
(function () {
  const Snow = (window.Snow = window.Snow || {});
  const GC = 'https://kitkajn.goatcounter.com';

  const off =
    location.protocol === 'file:' ||
    /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname) ||
    /[?&]notrack\b/.test(location.search);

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
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return null;
        const n = parseInt(String(data.count).replace(/\D/g, ''), 10);
        return Number.isFinite(n) ? n : null;
      })
      .catch(() => null);
  };
})();
