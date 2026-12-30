# ☃️ Snowman card · Снеговик-открытка

**Play: https://kitkatjn.github.io/snowman/**

Roll three snowballs with your finger, dress the snowman up, write a greeting and send it to a
friend as a link. The friend watches the snowman build itself, reads the card, and can build one
back.

*Слепи снеговика пальцем, наряди его, напиши поздравление и отправь другу ссылкой. Друг увидит,
как снеговик собирается сам, прочитает открытку и сможет слепить своего в ответ.*

## How it works

- **No server, no accounts, no tracking.** The whole card is stored in the link itself, after the
  `#` (`js/state.js`). A snowman is just 10 small numbers plus 3 short texts, so a short greeting
  makes a link of about 150 characters. The part after `#` is never sent to the web server, so
  the message isn't stored anywhere except in the link.
- **Drawn in code.** Everything on screen is drawn with the Canvas 2D API (`js/draw.js`):
  snowballs, hats, scarves, the tree, the moon, the northern lights. There are no image files
  except the link preview, so the game loads instantly even on mobile data.
- **Lots to wear.** 16 hats (from a bucket to a sombrero, ushanka, kokoshnik or viking helmet),
  9 scarves, outfits (bow tie, poncho, flower lei, hero cape, tutu…), things to hold (broom,
  sparkler, balloon, cocoa…), and 8 cities behind the snow: Paris, Barcelona, Berlin, London,
  Moscow, Tokyo, New York and Rome (`js/wardrobe.js`, `js/cities.js`). Link indexes only ever grow
  at the end, and old links (format version 1) still open.
- **Alive.** The snowman blinks, jumps for joy once it's built, and every few seconds (or when you
  poke it) does a trick: hops, wiggles, pops apart and drops back together, raises its hat,
  sneezes its carrot off, or throws its arms up.
- **Phone first.** Touch, mouse and pen all work through Pointer Events. "Send" opens the
  phone's share sheet (Telegram, WhatsApp…) or copies the link. "Save picture" makes a
  1080×1350 image for Stories or a chat.
- **Safe with strangers' links.** Card links are untrusted input: they are validated and
  clamped, and the text is inserted with `textContent`, never as HTML.
- **Russian, English, German and Spanish**, chosen from the browser language or the switcher in
  the corner (remembered on the device; `?lang=de` etc. forces one).
- **Anonymous stats** with [GoatCounter](https://www.goatcounter.com) (`js/stats.js`): no cookies,
  no third-party script, one tiny image request per event. Events: `built`,
  `built-skipped-rolling`, `sent`, `image-saved`, `card-opened`, `card-reply`. The card text is never
  sent. Nothing is counted on localhost, from a file, or from test robots. Open the site once with
  `?notrack` to stop counting your own visits on that device (`?track` undoes it).
  The intro shows the public count of `built` once it reaches 100 (real people, no padding).

```
index.html     page and screens
style.css      layout and look
js/i18n.js     texts in ru / en / de / es
js/state.js    snowman data and the link format
js/draw.js     all drawing: scene, snowman, rolling ball, falling snow
js/wardrobe.js extra hats, outfits and things to hold
js/cities.js   city skylines with famous landmarks
js/stats.js    anonymous counting with GoatCounter
js/app.js      screens, input, rolling physics, sharing, picture export
```

## Run it locally

Any static web server works, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from the disk also works, but a
shared link would then point to your disk, so test sharing on a real address.

## Hosting

The game is a static site on GitHub Pages (Settings → Pages → Deploy from a branch: `main`, `/`).
Every push to `main` goes live in about a minute. If the address ever changes, update `og:url` and
`og:image` in `index.html`: messengers need full addresses to show the preview picture.
