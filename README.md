# Broton Kerala Spice Exports – Scroll Film Website

Angular 17 standalone application for the Broton spice-export brand website.

## Cinematic opening

The opening section uses the supplied Kling footage, assembled into `src/assets/video/broton-scroll-film.mp4`:

- Original 30-second Broton/Kerala-to-world clip.
- The supplied container-roof lift clip inserted after the open-container reveal.
- The original ship and underwater ending retained after the inserted container sequence.
- 1920 × 1080, 24 fps, H.264 MP4, approximately 29.3 seconds.

The film is muted and controlled by scroll position. Scroll down to scrub forward and scroll up to scrub backward. Product hotspots appear over the open-container scene and the export-readiness message appears during the container sequence. The enquiry form is overlaid on the underwater ending. The rest of the existing Broton website sections and contact behaviour are retained.

## Run locally

Requirements: Node.js 20.9+.

```bash
npm ci
npm start
```

Open the local URL printed by Angular CLI (normally `http://localhost:4200`).

## Production build

```bash
npm run build
```

## Notes

- The MP4 is a large asset; use a CDN or object storage for production hosting if bandwidth or repository size is a concern.
- The video retains the source footage's Kling watermark. Use a properly licensed watermark-free export if required for publication.
- The enquiry form opens WhatsApp or the visitor's email app; it does not submit to a server.
- The film falls back to its poster frame for users who prefer reduced motion.
