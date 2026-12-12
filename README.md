# Lohitha — Cinematic Scroll Portfolio

A scroll-scrubbed, award-style portfolio. The background is your video, cut out frame-by-frame
(240 frames, background removed) and painted on a canvas that moves **with your scroll** — not playing.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
```
Deploy: drag the `dist/` folder onto Netlify, or `npx vercel` in this folder (framework: Vite).

## Edit content
Everything (name, projects, journey, skills, certs, links) lives in `src/data.ts`.
Update your LinkedIn URL there.

Want to build your own from your résumé + an AI video? See [MASTER_PROMPT.md](MASTER_PROMPT.md).

## How it works
- `src/engine/director.ts` – Lenis smooth scroll + one rAF loop; maps scroll → video frame per section,
  plus which pose plays where (`SCENES`: frames, screen position, size).
- `src/components/Stage.tsx` – canvas renderer + the red "blade" wipe between video shots.
- `public/frames/` – cut-out WebP frames (`lg` desktop, `sm` mobile) + `manifest.json`.
- `src/scenes/*` – one file per section, each with a front layer and a `…Back` layer that sits
  *behind* the girl (depth sandwich).

| Section | Video | Signature component |
|---|---|---|
| Hero | turns to look at the text | giant name behind her head, magnetic buttons, highlight that sweeps as she reads |
| About | sits down | soft red shade, word-by-word blur reveal, odometer stats in 3D tilt cards |
| Work | types on laptop | 3D fly-through project deck, perspective grid floor |
| Journey | stands | colossal rolling year 2021→2027, self-drawing timeline with 3D flips |
| Toolkit | smiles | 3D skill orbit that passes behind AND in front of her, marquee tape |
| Awards | smiles | flip-in counters, 3D certification ring |
| Contact | turns back to face you | red background wiped in by the blade, giant LET'S TALK behind her |
