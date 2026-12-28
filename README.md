# ☃️ Snowman card · Снеговик-открытка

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
- **Phone first.** Touch, mouse and pen all work through Pointer Events. "Send" opens the
  phone's share sheet (Telegram, WhatsApp…) or copies the link. "Save picture" makes a
  1080×1350 image for Stories or a chat.
- **Safe with strangers' links.** Card links are untrusted input: they are validated and
  clamped, and the text is inserted with `textContent`, never as HTML.
- **Russian and English**, chosen from the browser language (`?lang=en` / `?lang=ru` to force).

```
index.html     page and screens
style.css      layout and look
js/i18n.js     texts in ru / en
js/state.js    snowman data and the link format
js/draw.js     all drawing: scene, snowman, rolling ball, falling snow
js/app.js      screens, input, rolling physics, sharing, picture export
```

## Run it locally

Any static web server works, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from the disk also works, but a
shared link would then point to your disk, so test sharing on a real address.

## Put it online for free (GitHub Pages)

1. Push this folder to a GitHub repository.
2. Repository → **Settings → Pages** → Source: *Deploy from a branch*, branch `main`, folder `/`.
3. After a minute the game is live at `https://<user>.github.io/<repo>/`.
4. In `index.html`, change `og:image` to the full address (`https://<user>.github.io/<repo>/og.jpg`):
   messengers need a full address to show the preview picture.
