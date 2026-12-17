# NS Creations · website

React + Tailwind CSS, written in plain JavaScript (JSX).

## Run it
You need Node.js 20 or newer. In this folder:

```bash
npm install
npm run dev       # opens a local preview, usually at http://localhost:5173
npm run build     # makes the finished website in /dist (upload that folder to your host)
npm run preview   # previews the built /dist
```

## Change words, names, contacts
Everything is in `src/data/content.js`: collections, stories, film, services, reviews, phone, WhatsApp, address.
Still placeholders: studio email, Instagram handle, Nadeem's photo and bio, behind-the-scenes photos.

## Enquiries: email + Telegram + WhatsApp
The form sends to `/api/enquiry`, which runs in our own Cloudflare Worker (`worker/enquiry.js`). It sends each enquiry to the owner's email and Telegram at the same time.
- If one fails, the other still goes out. If both fail, or it takes over 10 seconds, the visitor gets a **Send on WhatsApp** button with the details filled in.
- Add these as **Secrets** in Cloudflare (`nscreations` Worker, Settings, Variables and Secrets). Never put them in the code:
  - `ENQUIRY_TO`: the owner's inbox. It must be a **Verified** destination address in Email Routing.
  - `TELEGRAM_BOT_TOKEN`: from @BotFather in Telegram.
  - `TELEGRAM_CHAT_ID`: the owner's chat with the bot. Without the two Telegram values, only email is sent.
- WhatsApp number: `whatsappNumber` and `whatsapp` in `src/data/content.js` (now +91 91755 22229). Change both together.
- `npm test` checks the sending code. `npm run dev` has no Worker, so the form shows the WhatsApp button there; use `npm run dev:worker` to try the whole thing.

## Add or change photos
Photos live in `public/media/photos/`. Each photo has 3 sizes, made from the originals in `../photos`:

| file | size | used for |
|---|---|---|
| `1234-lg.webp` | 1800px | full screen |
| `1234-sm.webp` | 900px | grid and thumbnails |
| `1234-blur.webp` | 96px, pre-blurred | soft backgrounds |

To add new photos, put the originals in `D:\backend\nscreations\photos` and run (needs Python 3 with `pip install pillow`):

```bash
python scripts/make-photos.py ../photos public/media/photos
```

Then add them to `src/data/content.js` with `p(1234)`.

## Why it's fast
- WebP images in 3 sizes: the grid loads the 900px versions; 1800px loads only when a photo is shown full screen.
- Soft backgrounds use tiny pre-blurred files instead of live blur effects.
- The enquiry form, story pages, collection viewer and extra animation features download only when needed.
- The film never downloads until someone scrolls to it.
- React is in its own file, so browsers keep it cached between visits.

## Files
- `src/components/HeroGrid.jsx`: the 9-collection grid and scroll camera
- `src/components/CategoryLibrary.jsx`: full-screen collection viewer
- `src/components/Films.jsx`: film previews and player
- `src/components/Sections.jsx`: homepage sections and Google reviews
- `src/components/Enquiry.jsx`: enquiry form (WhatsApp fallback)
- `worker/enquiry.js`: sends enquiries to email and Telegram
- `wrangler.jsonc`: Cloudflare settings
- `src/pages/Story.jsx`: story pages and photo viewer
- `src/index.css`: light (Summer Sage) and dark (Charcoal) colours
