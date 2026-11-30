# Broton Exports – Angular website

Animated single-page site for Broton Exports & Imports Pvt. Ltd. (Kerala spices).
Built with **Angular 17.3**, the newest Angular release that supports **Node.js v20.11.0**
(Angular 18+ needs Node 20.11.1 or later).

## Requirements
- Node.js 20.11.0 or newer (`.nvmrc` pins 20.11.0; with nvm run `nvm use`)
- npm 10

## Run locally
```bash
npm install
npm start          # http://localhost:4200
```

## Build
```bash
npm run build      # output: dist/broton-angular/browser
```

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. On vercel.com → **Add New → Project** → import the repo.
3. Vercel detects Angular automatically (settings are also in `vercel.json`). Click **Deploy**.
4. To use brotonexports.com: Project → Settings → Domains → add the domain and follow the DNS instructions.

Or from the command line: `npx vercel` (preview) then `npx vercel --prod`.

## Hero video
The landing page plays a real aerial container-port video:
- `src/assets/video/port-1600.mp4` (desktop, ~6.9 MB) and `port-960.mp4` (mobile, ~3.4 MB), 30 s loop, no audio
- `src/assets/video/port-poster.jpg` is shown while the video loads

Source: "Bustling Aerial View of Cargo Container Port" from Pexels
(https://www.pexels.com/video/bustling-aerial-view-of-cargo-container-port-29928090/), free to use under
the Pexels License. Trimmed to 24 s–54 s and re-encoded for the web.

To use your own footage, replace the two MP4 files (H.264, keep them under ~8 MB) and the poster with the same names.

## Photos
All product photos and the About photo are in `src/assets/img/` (1280px JPEGs, 85–420 KB each).
They come from Wikimedia Commons under CC0, public-domain, CC BY or CC BY-SA licences. The photographer
and licence of each one are listed in `src/app/credits.ts` and shown under "Photo credits" in the footer.
Keep that credits list on the site if you keep these photos (CC BY / CC BY-SA require attribution).

To replace a photo with your own, save it in `src/assets/img/` and set its file name in `src/app/data.ts`
(`photo: '...'` for a product, `PHOTOS.about` for the About section), then remove its entry from `credits.ts`.

## Where to edit
- Company details, products, steps, shipping routes: `src/app/data.ts`
- Colours (cardamom green, white & black tokens at the top), fonts and CSS animations: `src/styles.css`
- Full-screen video hero: `src/app/sections/hero.ts`; global routes map: `src/app/sections/routes.ts`, `src/app/sections/route-map.ts` (dotted map in `src/app/dots.ts`)
- Shipment tracker and line-art port: `src/app/sections/logistics.ts`
- Photo slot component: `src/app/sections/photo.ts`
- Logo / favicon: `src/assets/logo.png`, `src/assets/favicon.svg`
