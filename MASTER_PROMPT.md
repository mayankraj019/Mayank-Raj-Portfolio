# MASTER PROMPT: Cinematic Scroll Portfolio (Red & White)

**Attach two files:** your résumé (PDF) and your AI-generated video. Then paste everything below the line.

**Video recipe:** about 10 s, plain white background, waist-up framing, 4 shots of about 2.5 s each:
1. Standing, turns to look sideways (toward screen-left).
2. Sits down on a chair.
3. Types on a laptop at a desk.
4. Stands and smiles at the camera.

---

You are a senior creative developer. Build an award-level, scroll-driven personal portfolio from the attached **video** and **résumé**. Follow this spec exactly; do not simplify, skip or substitute anything. Work step by step, and after building, take screenshots at every section and transition and fix every issue before you deliver.

## 0. Stack & files
- Vite + React + TypeScript, `gsap` (ticker only), `lenis` (smooth scroll), `@fontsource/anton`, `@fontsource-variable/inter-tight`, `@fontsource/jetbrains-mono`. No three.js; all 3D is CSS 3D. Vite `base: './'`. No React StrictMode.
- Structure:
  - `src/data.ts`: ALL content.
  - `src/engine/director.ts`: scroll engine.
  - `src/engine/frames.ts`: frame loader.
  - `src/engine/hooks.ts`
  - `src/components/{Stage,Chrome,Odometer,TiltCard}.tsx`
  - `src/scenes/{Hero,About,Work,Journey,Skills,Awards,Contact}.tsx`
  - `src/styles.css`
  - `public/frames/{lg,sm}/fNNN.webp`, `public/frames/manifest.json`, `public/resume.pdf` (copy of the attached résumé)

## 1. Video → transparent frames (Python)
1. Extract every frame: `ffmpeg -i video.mp4 -start_number 0 full/f%03d.png`.
2. Detect shot cuts with ffmpeg `select='gte(scene,0)',metadata=print`. The frames with the highest scene scores (about 0.3) are the cuts. Expect 4 shots.
3. For each frame, combine two masks:
   - **Person mask:** `rembg` with model `u2net_human_seg` (`only_mask=True`).
   - **Props mask:** pixels whose max channel distance from the background colour (sample the corners, about 247) is above 14, ramped to 1 by 40. Apply `binary_opening(3)`, keep connected blobs larger than 4000 px, then dilate by 4. This keeps the chair, table and laptop.
   - `alpha = max(personMask, propsMask)`, then a Gaussian blur of 0.8.
4. Remove the white fringe:
   - Un-premultiply against white: `rgb = (rgb − (1−a)·247)/a` where `a > 0.05`.
   - Erode the alpha: `alpha = 0.35·alpha + 0.65·MinFilter(3)(alpha)`.
   - Remap: `alpha = clip((alpha−0.14)/0.86)^1.4`.
   - For edge pixels (`alpha < 0.95`), multiply alpha by `1 − 0.8·clip((lum−150)/70)`.
5. Resize to a 1600×900 virtual space. For each shot, compute the union bounding box of `alpha > 6`, crop every frame of that shot to it, and save as WebP (q80, `alpha_quality` 90) to `lg/`, plus a half-size copy (q78) to `sm/`.
6. In `manifest.json`, write `{w:1600, h:900, count, shots:[{from, to, box:[x,y,w,h], cx}]}`. `cx` is the person's horizontal centre (0..1), measured as the alpha-weighted mean x of the top 45% of rows. In the laptop shot, measure the person only, not the table.
7. Composite 4 frames on bright red and check them visually. There must be no white halo around the hair.

## 2. Scroll engine (`director.ts`)
- Lenis: `{ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 }`.
  - Drive it from `gsap.ticker` with `lagSmoothing(0)`.
  - Keep it stopped until the preloader finishes.
  - Set `history.scrollRestoration = 'manual'`.
- Define `SCENES = [{id, from, to, x, k, label}]`:
  - `from`/`to`: video frames, where `to < from` plays in reverse.
  - `x`: the person's horizontal position (0..1 of the viewport).
  - `k`: size multiplier.

  Map the shots like this (shot 1 = S1, and so on):

  | id | label | frames | x | k |
  |---|---|---|---|---|
  | hero | Hello | S1 start→end | 0.70 | 1.0 |
  | about | About | S2 | 0.27 | 1.0 |
  | work | Work | S3 | 0.77 | 0.86 |
  | journey | Journey | S4 first 60% | 0.26 | 1.0 |
  | skills | Toolkit | S4 next 25% | 0.50 | 0.98 |
  | awards | Awards | S4 last 15% | 0.75 | 1.0 |
  | contact | Contact | S1 reversed (end→start), so the person turns back to face the viewer | 0.50 | 1.0 |

- Section heights: hero 230vh, about 280vh, work 460vh, journey 240vh, skills 280vh, awards 320vh, contact 240vh. Each section has a `position: sticky; top: 0; height: 100vh; overflow: hidden` inner.
- Run one rAF tick. Cache each section's `top` and `height` with a ResizeObserver. For each scene, compute:
  - `enter = clamp((y−(top−vh))/vh)`
  - `p = clamp((y−top)/(h−vh))`
  - `exit = clamp((y−(top+h−vh))/vh)`
  - `vis = clamp(min(enter·1.6, 1−exit·2.2))`
- Notify subscribers. Components mutate the DOM through refs only, with no React re-renders while scrolling.
- Frame selection:
  - `lead = 0.78vh`, `span = 0.62vh`.
  - The active scene is the last one where `y ≥ top − lead`.
  - The frame value is **fractional**: `from + (to−from)·p`.
  - Transition: `t = easeInOutSine(clamp((y−(top−lead))/span))` between the previous scene's last frame and the next scene's first frame.

## 3. Stage (canvas)
- Fixed full-viewport canvas, DPR capped at 2.
- Draw a frame with `scale = vh·k/900`, bottom-anchored (`offY = vh − 900·scale`), `offX = x·vw − cx·1600·scale` plus a mouse parallax of ±14px (lerp 0.06). Draw the cropped image at `box` × scale.
- **Fractional frames:** draw `floor(f)`, then `floor(f)+1` on top at `globalAlpha = frac` (within the same shot). This gives silky motion.
- Redraw only when a key string of the inputs changes. Include the loaded-frame count in the key so the first frame appears as soon as it loads.
- **Blade transition (the only transition used anywhere):**
  - `skew = 0.2vh`, `e = −skew + (vw+2·skew)·t`.
  - Clip the outgoing shot to the polygon to the right of the line from `(e+skew, 0)` to `(e−skew, H)`. Draw it at alpha `1 − 0.35t`, shifted `+60t` px.
  - Clip the incoming shot to the left of that line, shifted `−60(1−t)` px.
  - Draw the blade: a 3px red line (white when entering Contact) with a 24px glow, plus a 90px gradient trail.
- **Mobile (< 820px):** `x = 0.5`, scale `= min(vh·0.74/900, vw·1.05/boxWidth)`.
- Loader: fetch the manifest. Use `sm/` on screens under 820px wide, otherwise `lg/`. Load in stride order 8 → 4 → 2 → 1, with shot boundaries first and `img.decode()` on each. The preloader waits only for the first quarter of frames; the rest stream in the background. A missing frame falls back to the nearest loaded frame in the same shot.

## 4. Layers (this is what makes the 3D depth)
- **z0:** fixed `.layer-back` (pointer-events none). Holds every scene's "behind the person" element.
- **z1:** the canvas.
- **z2:** fixed `.layer-front`. Holds the front half of the skills orbit.
- **z3:** `<main>` with the sections.
- **z50:** HUD.
- **z90+:** cursor and preloader.

Because sticky creates a stacking context, back elements must live in the fixed back layer, never inside a section.

## 5. Design system
- Colours: `--red #ff1f1f`, `--ink #0d0d0d`, `--paper #fff`, `--mute #5e5e5e`, `--line rgba(13,13,13,.09)`. Pure white page, single theme.
- Fonts:
  - Anton, uppercase, for all display text and numbers.
  - Inter Tight for body text (manifesto weight 600, letter-spacing −0.03em).
  - JetBrains Mono 11–12px, uppercase, letter-spacing .04em, for labels such as `(01) — About me` (number in red).
- Section label pattern: `(0N) — Name`, mono, grey, number red.
- Clean, minimal. One strong idea per section. No grids, no grain, no clocks, no frame counters, no extra captions.

## 6. Global UI
- **Preloader:** two red halves (top and bottom). In the centre, a white Anton counter `000`→`100` (min(26vw, 40vh)) tweened to the load progress, with mono lines above and below. On finish:
  - the lines slide up;
  - the halves split apart (expo.inOut, 1.2s);
  - an `intro` event fires;
  - Lenis starts.
- **HUD:**
  - Left: logo of the first name in Anton 28px with a red ®.
  - Right: a pill nav, white 62% with backdrop blur, showing the scene labels. The active item has a red fill. Clicking scrolls with Lenis (2.2s, easeOutQuart).
  - Bottom-right: mono progress % and a 2px red vertical rail.
  - On Contact (only after the blade passes `t > 0.6`), the HUD turns white and the active pill becomes white with red text.
- **Cursor** (desktop only):
  - an 8px red dot with a white ring;
  - a 42px ring that lerps behind at 0.16;
  - over `[data-cursor]` elements the ring grows to 92px, fills red and shows the label (Go, PDF, Open, Write).
- **Buttons:**
  - pill height 58px;
  - magnetic (gsap quickTo, elastic, strength 0.35);
  - on hover a fill slides up (red button → black fill; outline button → red fill);
  - "roll" text: duplicated text that translates −50% on hover.

## 7. Sections (exact)

### HERO
- Back layer: the giant first name in Anton, red, `min(18.5vw, 36vh)`, right-aligned at `right: 3vw; top: 10.5vh`, behind the person's head like a magazine cover.
  - Intro: letters rise from yPercent 115 / rotateX −80 (stagger .07, expo.out 1.6s).
  - Scroll: tiny alternating vertical parallax; fades out on exit.
- Front, `left: 5vw; top: 26vh; width: min(47vw, 780px)`:
  - "Hi, I'm **Full Name** —" (grey; name in ink).
  - Title "FULL-STACK" / "DEVELOPER." (or the résumé role) in Anton `clamp(56px, 7.6vw, 156px)`, line-height .88, second line red. Each line is masked and slides up on intro.
  - A **three-line** description (about 190 characters, max-width 31em, `clamp(16px, 1.35vw, 23px)`) with a red highlighter underline whose width grows with scroll progress (the person "reads" it).
  - Buttons: red "See my work ↘" and outline "Download résumé".

### ABOUT
- Back: a soft red **shade**, not a circle: `radial-gradient(60vw 90vh at 22vw 70vh, rgba(255,31,31,.30), rgba(255,31,31,.10) 55%, transparent 80%)` plus a faint left-to-right linear wash. Fades and slides in on enter.
- Front column `left: 50vw; right: 5vw; top: 15vh; bottom: 7vh`, laid out with space-between:
  - A manifesto paragraph of about 4–6 lines (`clamp(26px, 2.6vw, 50px)`) that reveals word by word with scroll: opacity .1→1, translateY .25em→0, blur 4px→0. Keywords are red.
  - Three glass stat cards (white 78%, blur, radius 24, red shadow) that **3D-tilt** toward the cursor (±14°, moving radial glare). Each has a mechanical **odometer** (digit columns 0–9,0 that roll; lowest digit snaps with smoothstep .55–1) driven by scroll: CGPA, problems solved, a rank.

### WORK
- Back: a red perspective grid floor (rotateX 68°, 90px cells, lines rgba(255,31,31,.35), masked to fade upward) whose lines move with scroll.
- Front:
  - Header: label, an Anton counter "01 / 03", and a 140px progress bar.
  - A **3D deck** at `left: 5vw; top: 23vh; width: min(56vw, 940px); height: 55vh; perspective: 1500px`.
  - Cards: white, radius 30, two columns.
    - Left: number and category, the project name in Anton `clamp(36px, 3.7vw, 70px)`, a one-line description, 4 tech chips, a red "View on GitHub ↗".
    - Right: a red visual panel with a CSS mock of the project (animated gauge, heatmap grid or chat bubbles).
  - Scroll mapping, with a dwell on each card: `q = i + easeInOut(frac)`, `d = q − i`.
    - Upcoming cards: `z = d·300, y = d·3.2vh`, fading.
    - Leaving cards: `z = d·900, y = −12d vh, rotateX = 28d`, opacity `1 − 1.8d`.
    - Entry: the deck comes up from below with rotateY −25°.

### JOURNEY
- Back: a colossal **outlined** year (Anton 44vh, transparent fill, 2px red stroke) behind the person, rolling as an odometer from the start year to the graduation year with scroll.
- Front, right column:
  - Label and title "LEARNING / OUT LOUD." (red second line).
  - A timeline: grey 1px track plus a red SVG line that draws from the bottom up (`pathLength=1`, dashoffset). It has 3 items (newest at the top): year (mono red), title (Anton), organisation. Items reveal from the bottom with rotateY −55°→0, and the active node fills red.

### TOOLKIT
- About 16 skills on a Fibonacci sphere orbiting the person (`R = min(27vw, 46vh)`, y squashed .78, tilt −0.28 rad). It auto-spins, also spins with scroll ×5, and follows the mouse.
- Chips with `z < 0` render in the BACK layer (red text, white 75%, red border, fainter). Chips with `z > 0` render in the FRONT layer (red pill, white text, glow). The person sits truly inside the orbit.
- Front:
  - Title "EVERYTHING / IN ORBIT." top-left.
  - One red marquee tape at `bottom: 10vh`, rotated −2°, Anton uppercase, with skills separated by ✦, moving with scroll.

### AWARDS
- No back decoration.
- Left column:
  - 4 flip-in counter cards in a row (alternating red/black, Anton numbers with odometer roll and suffix +/★) for coding platforms from the résumé. They flip in with rotateX −100→0, staggered.
  - Below them, a **certifications cylinder**: N cards (290×178) at `rotateY(360/N·i) translateZ(360px)`, the container at `translateZ(−360px) rotateX(−14deg) rotateY(−p·(360−360/N))`, perspective 1600.
  - Each card has a front face (white, every third card red, title, issuer, ✓ seal) and a back face (light red gradient, rotateY 180), both with backface hidden, so it reads as a **full ring from the first frame**.

### CONTACT
- The person is S1 reversed, so they turn to face the viewer.
- Back: a full red background revealed by the **same blade** (`clip-path` polygon using the identical `e`/`skew` math as the canvas, hidden before the Contact scene). Giant white "LET'S" / "TALK" in Anton `min(36vh, 26vw)`, line-height .84, centred at `top: 10vh` behind the person; fades and rises on enter.
- Front:
  - Bottom-left: the email in Anton `clamp(34px, 3.7vw, 74px)`, split over two lines (`name` / `@domain`, the domain in ink), with a white underline that wipes on hover.
  - Bottom-right: a stacked list of links (GitHub, LinkedIn, Résumé) with hairline separators and ↗ icons that rotate on hover.
  - Footer: © year and full name, and "Back to top ↑".
  - **No phone number.**

## 8. Motion rules
- Every text block fades and translates in on `enter`, and fades out fast on exit (`opacity × max(0, 1 − exit·2.4)`) so sections never overlap.
- Easing: easeOutCubic for reveals; expo for the intro.

## 9. Mobile
Under 820px:
- Hide the nav.
- Single column, `left/right: 6vw`.
- Text sits on white 80% blurred panels over the person.
- The giant name sits at `top: 8.5vh`, 24vw.
- Hide the card visuals; show 2×2 counters; scale the cylinder to 0.7.
- The email is fully white.

## 10. Content
Pull everything from the résumé into `data.ts`: name, role, a 3-line tagline, the manifesto, 3 stats, 3 projects (short one-line descriptions, 4 chips each), 3 journey items, about 16 skills, coding counts and certifications, plus email, GitHub, LinkedIn and résumé links. Keep the copy short and confident.

## 11. Quality bar
Before delivering:
- Typecheck and build.
- Run headless Chromium at 1600×900 and 390×844, and take screenshots at scroll positions inside every section **and in the middle of every blade transition**.
- Check for: white halos, overlapping text, leftover content from the previous section, the giant name colliding with the copy, the cylinder not being a ring, and nav readability on red.

Fix everything found, then deliver the project folder and the run commands (`npm install`, `npm run dev`).
