# Portfolio Customization Audit & Design Lock (Phase 1)

**Target Repository:** `/Users/MAYANKRAJ/Downloads/white-red-portfolio-main`  
**Stack:** Vite `8.3.0` (`base: './'`), React `19.3.0` (no StrictMode), TypeScript `~6.0.2`, `gsap` `3.15.0`, `lenis` `1.3.26`, `@fontsource/anton`, `@fontsource-variable/inter-tight`, `@fontsource/jetbrains-mono`, `oxlint` `1.81.0`.  
**Scope:** Audit and design baseline lock only. No UI, layout, or animation engine modifications have been made.

---

## 1. Existing Architecture

The application is a **scroll-scrubbed, single-page cinematic portfolio** built around a 4-layer fixed/scrolling depth sandwich:

- **`z-index: 0` (`.layer-back`)**: Fixed full-viewport container (`pointer-events: none`) holding every scene's behind-the-subject layer (`AboutBack`, `WorkBack`, `JourneyBack`, `ContactBack`, `SkillsBack`, `HeroBack`). Placed outside `<main>` because `.sticky` sections create isolated stacking contexts.
- **`z-index: 1` (`Stage` / `<canvas className="stage">`)**: Fixed full-viewport 2D canvas (`DPR <= 2`) painting the background-removed character frames (`000`–`239`) scrubbed by scroll position.
- **`z-index: 2` (`.layer-front`)**: Fixed full-viewport container (`pointer-events: none`) holding `SkillsFront` (the `z2 > 0` half of the 3D skill orbit) so orbit tags physically pass behind and in front of the character.
- **`z-index: 3` (`<main>`)**: Normal document flow containing 7 tall `<section className="scene">` blocks (`Hero`, `About`, `Work`, `Journey`, `Skills`, `Awards`, `Contact`), each wrapping a `position: sticky; top: 0; height: 100vh; overflow: hidden` `.sticky` viewport.
- **`z-index: 50` (`.hud`)**: Fixed top logo (`Lohitha®`), pill navigation (`About`–`Contact`), and bottom-right scroll percentage + 2px progress rail.
- **`z-index: 100` (`.preloader`) & `z-index: 200` (`.c-dot`, `.c-ring`)**: Split-curtain red preloader and desktop-only custom cursor.

**State & Performance Model:** Scroll-driven updates bypass React state entirely. `director.ts` computes scroll metrics in a single `gsap.ticker` loop and notifies subscribers (`onScene`, `onStage`), which mutate DOM styles and canvas pixels directly via refs. Only `Hud` active-pill highlighting (`setActive`) and `Preloader` completion (`setProgress`, `setReady`) trigger React state updates.

---

## 2. Important Files & Responsibilities

| File | Responsibility |
|---|---|
| `index.html` | Document metadata, `<meta name="theme-color" content="#FF1F1F">`, OG tags, title, `./favicon.svg`. |
| `vite.config.ts` | Vite config with `base: './'` and `@vitejs/plugin-react`. |
| `src/main.tsx` | Mounts `<App />` (no StrictMode) and imports `@fontsource/*` faces + `styles.css`. |
| `src/App.tsx` | Initializes `startDirector()`, runs `loadFrames(setProgress)` with a 1400ms minimum loader floor, starts `lenis` on `intro` event, and composes `.layer-back`, `Stage`, `.layer-front`, `<main>`, `Hud`, `Cursor`, `Preloader`. |
| `src/data.ts` | Central content store: `profile`, `about`, `projects`, `journey`, `skills`, `skillGroups`, `achievements`, `certs`. |
| `src/styles.css` | CSS custom properties, layer z-indices, typography, component styles, CSS 3D transforms, keyframe animations, and `@media (max-width: 1100px)` / `(max-width: 820px)` / `(prefers-reduced-motion: reduce)` rules. |
| `src/engine/director.ts` | Lenis instance, `gsap.ticker` loop, `SCENES` config (`from`, `to`, `x`, `k`, `label`), `ResizeObserver` section measurements, `SceneState` & `StageState` calculations, `scrollToId`. |
| `src/engine/frames.ts` | Fetches `public/frames/manifest.json`, selects `lg/` vs `sm/`, progressive stride loader (`8 → 4 → 2 → 1` + shot boundaries), `img.decode()`, `getFrame()` nearest-frame fallback, `shotOf()`. |
| `src/engine/hooks.ts` | `useScene(id, cb)` subscription hook, `words()`, `lerp()`, `cl()`, `range()`, `eOut()` (cubic), `eInOut()` (cubic). |
| `src/components/Stage.tsx` | Full-viewport `<canvas>` renderer, `scaleFor()` desktop/mobile math, fractional frame blending, mouse parallax, and diagonal blade wipe transition. |
| `src/components/Chrome.tsx` | `Preloader` (split red curtains + `000`–`100` counter + `intro` event), `Cursor` (dot + lerped ring + `[data-cursor]` labels), `Magnetic` (`gsap.quickTo` elastic), `Roll` (hover text roll), `Hud` (logo, pill nav, `.on-red` theme flip, progress rail). |
| `src/components/Odometer.tsx` | Ref-driven mechanical digit columns (`0–9,0`) with smoothstep snapping (`0.55–1` for ones place, `0.92–1` for higher places) and optional zero-padding (`pad`). |
| `src/components/TiltCard.tsx` | Cursor-driven 3D tilt (`±14deg`, `transformPerspective: 800`, `power3.out`) and `--gx`/`--gy` radial glare. |
| `src/scenes/Hero.tsx` | `HeroBack` (giant first name behind head, intro `rotateX(-80)` stagger, alternating scroll parallax) and `Hero` (masked title reveal, 3-line tagline with `--look` highlight sweep, `Magnetic` CTAs). |
| `src/scenes/About.tsx` | `AboutBack` (red radial/linear shade) and `About` (word-by-word blur/opacity manifesto with `RED_WORDS` set, 3 `TiltCard` + `Odometer` stat cards). |
| `src/scenes/Work.tsx` | `WorkBack` (3D perspective grid floor scrolling on Y) and `Work` (`01 / 03` counter, progress bar, 3D fly-through project `deck` with CSS-animated `Visual` mocks: `gauge`, `heatmap`, `outfit`). |
| `src/scenes/Journey.tsx` | `JourneyBack` (44vh outlined `Odometer` rolling `2021 → 2027`) and `Journey` (bottom-up SVG `pathLength={1}` timeline, 3D `rotateY(-55deg)` item reveals). |
| `src/scenes/Skills.tsx` | `SkillsBack` & `SkillsFront` (Fibonacci-sphere 3D skill orbit split at `z2 > 0` across `.layer-back` and `.layer-front`) and `Skills` (title + rotated red marquee tape). |
| `src/scenes/Awards.tsx` | `Awards` (4 `rotateX(-100deg)` flip-in `Odometer` coding counters + 3D `perspective(1600px)` certification cylinder). |
| `src/scenes/Contact.tsx` | `ContactBack` (red background clipped by the exact blade polygon math + giant `LET'S TALK`) and `Contact` (split email, link list, footer, `Back to top ↑`). |
| `public/frames/manifest.json` | Frame metadata: `{ w: 1600, h: 900, count: 240, shots: [{ from, to, box, cx }, ...] }`. |
| `public/frames/{lg,sm}/f000..f239.webp` | 240 transparent WebP frames per resolution tier (`lg` desktop, `sm` mobile). |
| `public/resume.pdf` | Static PDF linked by Hero CTA and Contact links. |

---

## 3. Current Animation Pipeline & Dependencies

### 3.1 Smooth Scrolling & GSAP Ticker Integration
- `startDirector()` (`src/engine/director.ts`) sets `history.scrollRestoration = 'manual'`, scrolls to `(0, 0)`, and instantiates `new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.4 })`.
- `lenis.stop()` keeps scrolling locked until `Preloader` dispatches `window.dispatchEvent(new Event('intro'))` (`-=0.75s` into the curtain split), which calls `lenis?.start()`.
- A single `gsap.ticker.add((time) => { lenis!.raf(time * 1000); tick() })` with `gsap.ticker.lagSmoothing(0)` drives both Lenis and all scroll/stage subscribers.
- `measure()` caches each scene's `top` (`r.top + window.scrollY`) and `h` (`r.height`) via `ResizeObserver(document.body)`, `window.resize`, and `document.fonts?.ready`.
- **Dependencies:** `Chrome.tsx` (`Cursor`, `Magnetic`), `Hero.tsx`, and `Skills.tsx` (`Orbit`) also attach to `gsap.ticker` or `gsap.to`/`quickTo`. Removing GSAP or changing `lagSmoothing(0)` would desync Lenis, cursor lerp, and canvas rendering.

### 3.2 Scroll-to-Scene & Scroll-to-Frame Mapping
For every scene `i`, `tick()` computes:
- `enter = clamp((y - (top - vh)) / vh)`
- `p = clamp((y - top) / Math.max(1, h - vh))`
- `exit = clamp((y - (top + h - vh)) / vh)`
- `vis = clamp(Math.min(enter * 1.6, 1 - exit * 2.2))`

Stage frame selection uses:
- `lead = 0.78 * vh`, `span = 0.62 * vh`.
- Active scene `idx`: last scene where `y >= metrics[i].top - lead`.
- Fractional frame: `sceneFrame(i, p) = from + (to - from) * clamp(p)`.
- Transition progress: `t = easeIO(clamp((y - (cur.top - lead)) / span))` (`easeInOutSine`). When `idx > 0 && t < 1`, `frameA = sceneFrame(idx - 1, 1)` and `frameB = sceneFrame(idx, pCur)`.

| Scene ID | Label | Frames (`from → to`) | Desktop `x` | Scale `k` | Section Height |
|---|---|---|---|---|---|
| `hero` | Hello | `0 → 59` (Shot 1) | `0.70` | `1.00` | `230vh` |
| `about` | About | `60 → 118` (Shot 2) | `0.27` | `1.00` | `280vh` |
| `work` | Work | `119 → 178` (Shot 3) | `0.77` | `0.86` | `460vh` |
| `journey` | Journey | `179 → 214` (Shot 4, 60%) | `0.26` | `1.00` | `240vh` |
| `skills` | Toolkit | `214 → 230` (Shot 4, 25%) | `0.50` | `0.98` | `280vh` |
| `awards` | Awards | `230 → 239` (Shot 4, 15%) | `0.75` | `1.00` | `320vh` |
| `contact` | Contact | `59 → 0` (Shot 1 reversed) | `0.50` | `1.00` | `240vh` |

### 3.3 Asset Loading & Preloader
- `frames.ts` fetches `manifest.json`, chooses `sm/` if `window.innerWidth < 820` or `navigator.connection?.saveData`, else `lg/`.
- Builds a deduplicated load order in strides `8 → 4 → 2 → 1`, injecting every shot's `[from, to]` boundaries early.
- Awaits only `essential = order.slice(0, Math.ceil(n / 4) + 8)` (68 frames for `n = 240`) with concurrency `8` and `img.decode()`. Streams the remaining frames in the background with concurrency `4`.
- `getFrame(i)` falls back up to `±39` frames within the same shot if frame `i` has not finished decoding.
- `App.tsx` enforces a minimum `1400ms` display time before setting `ready = true`; `Preloader` then waits `0.5s`, slides `.pl-line > *` up (`expo.in`, `0.8s`), splits `.pl-top` / `.pl-bot` (`expo.inOut`, `1.2s`), fires `intro` at `-=0.75s`, and hides.

### 3.4 Canvas Rendering, Positioning, Parallax & Blade Wipes (`Stage.tsx`)
- Canvas resolution: `round(innerWidth * dpr)` × `round(innerHeight * dpr)` where `dpr = min(devicePixelRatio || 1, 2)`.
- Render cache key: `` `${loadedCount}|${s.frameA.toFixed(2)}|${s.frameB.toFixed(2)}|${s.t.toFixed(4)}|${s.vw}|${s.vh}|${mouse.sx.toFixed(3)}|${mouse.sy.toFixed(3)}` `` — skips redraws when nothing changes, but forces redraw as `loadedCount` increments or mouse lerps.
- **Positioning & Scaling:**
  - Desktop (`vw >= 820`): `sc = (s.vh * k) / 900`.
  - Mobile (`vw < 820`): `x = 0.5`, `k = SCENES[i].k * 0.82`, `pw = sh.from === 119 ? 900 : sh.box[2]`, `sc = Math.min((s.vh * 0.74) / 900, (s.vw * 1.05) / pw) * (k / 0.82)`.
  - Anchor: `offX = xFrac * s.vw - sh.cx * 1600 * sc + dx + mouse.sx * 14`, `offY = s.vh - 900 * sc + mouse.sy * 6` (bottom-anchored).
  - Mouse parallax: `pointermove` normalized to `[-0.5, 0.5]`, lerped at `0.06` per tick (`±7px` X, `±3px` Y).
- **Fractional frame blending:** Draws `floor(fi + 1e-4)`, then if `frac > 0.03` and `i0 + 1 <= sh0.to`, draws `i0 + 1` at `globalAlpha * frac`.
- **Blade wipe (`s.t > 0.0001`):**
  - `skew = 0.2 * s.vh`, `e = -skew + (s.vw + skew * 2) * t`.
  - Outgoing shot clipped right of `(e + skew, 0) → (e - skew, H)`, `globalAlpha = 1 - t * 0.35`, `dx = +60 * t`.
  - Incoming shot clipped left of the same line, `dx = -60 * (1 - t)`.
  - Blade stroke: `3 * dpr` px, `shadowBlur = 24 * dpr`, `90px` gradient trail (`0 → 0.22` alpha). Color is `255,32,32` (red) for all transitions except entering `contact`, where it turns `255,255,255` (white) while `ContactBack` applies the exact same `clipPath` polygon to reveal the red background.

### 3.5 Custom Cursor, 3D Cards, Orbit, Statistics & Carousel
- **Custom Cursor (`Chrome.tsx`):** Disabled on `(pointer: coarse)`. Adds `has-cursor` to `<html>`. `8px` `.c-dot` tracks pointer directly; `42px` `.c-ring` lerps at `0.16` via `gsap.ticker`. Hovering `[data-cursor]` toggles `.big` (`92px`, solid red) and displays `data-cursor` text (`Top`, `Go`, `PDF`, `Code`, `Write`, `Open`, `Up`).
- **3D Project Deck (`Work.tsx`):** `perspective: 1500px`, `perspective-origin: 50% -10%`. Scroll `p` in `[0.06, 0.94]` maps to `q = base + eInOut(raw - base)` for dwell. `d = q - i`: upcoming cards (`d <= 0`) stack at `z = d * 300`, `y = d * 3.2vh`, `rotateX = d * -4deg`, `opacity = 1 + d * 0.38`; leaving cards (`d > 0`) fly out at `z = d * 900`, `y = -12d vh`, `rotateX = 28d deg`, `opacity = 1 - 1.8d`.
- **Skills Orbit (`Skills.tsx`):** `N = skills.length` points on a Fibonacci sphere (`y * 0.78`, `R = mobile ? vw * 0.46 : min(27vw, 46vh)`). Auto-spins (`dt * 0.00018`), scroll-spins (`p * 5`), mouse-tilts (`sx * 1.2`, `tilt = -0.28 + sy * 0.5`). `z2 > 0` renders in `.layer-front` (`z2` perspective `1 / (1.9 - z2 * 0.55) * 1.6`); `z2 <= 0` renders in `.layer-back`.
- **Animated Statistics (`About.tsx`, `Awards.tsx`, `Journey.tsx`):** Driven by `Odometer` (`set(v)`). `About` wraps 3 odometers in `TiltCard` (`max = 14deg`). `Awards` flips 4 alternating red/ink cards (`rotateX(-100deg → 0deg)`) staggered by `0.1` over `enter`.
- **Certification Carousel (`Awards.tsx`):** `cyl-stage` (`perspective: 1600px`) holds `.cyl` (`290×178px`) at `translateZ(-360px) rotateX(-14deg) rotateY(-(p * (360 - 360/N)) - (1 - enter) * 60deg)`. Each `.cert` sits at `rotateY((360/N) * i) translateZ(360px)` with `.cert-face` + `.cert-back` (`rotateY(180deg)`, `backface-visibility: hidden`).

---

## 4. Existing Sections, Interactions & Design Baseline

### 4.1 Design System & Typography Baseline
- **Colours:** `--red: #ff1f1f`, `--red-2: #e0000e`, `--ink: #0d0d0d`, `--paper: #ffffff`, `--mute: #5e5e5e`, `--line: rgba(13, 13, 13, 0.09)`.
- **Font Families:**
  - `--display`: `'Anton', 'Impact', sans-serif` (weight `400`, uppercase).
  - `--sans`: `'Inter Tight Variable', 'Inter', system-ui, sans-serif` (body weight `600`/`650`, manifesto `600`, `letter-spacing: -0.03em`).
  - `--mono`: `'JetBrains Mono', ui-monospace, monospace` (weights `400`/`500`, `12px`, `letter-spacing: 0.04em`, uppercase).
- **Type Scale & Spacing:**
  - `.hero-back .giant`: `min(18.5vw, 36vh)`, `line-height: 0.86`, `right: 3vw; top: 10.5vh`.
  - `.hero-title`: `clamp(56px, 7.6vw, 156px)`, `line-height: 0.88`, `letter-spacing: -0.005em`.
  - `.hero-desc`: `clamp(16px, 1.35vw, 23px)`, `line-height: 1.55`, `max-width: 31em`.
  - `.sec-title`: `clamp(48px, 5.6vw, 108px)`, `line-height: 0.9`.
  - `.manifesto`: `clamp(26px, 2.6vw, 50px)`, `line-height: 1.14`.
  - `.stat-num`: `clamp(44px, 4.4vw, 86px)`.
  - `.card h3`: `clamp(36px, 3.7vw, 70px)`, `line-height: 0.92`.
  - `.journey-back .year-odo`: `44vh`, `-webkit-text-stroke: 2px var(--red)`.
  - `.flip-num`: `clamp(40px, 3.8vw, 72px)`.
  - `.contact-words`: `min(36vh, 26vw)`, `line-height: 0.84`, `top: 10vh`.
  - `.mail`: `clamp(34px, 3.7vw, 74px)`, `line-height: 0.92`.
  - `.hud-top`: `padding: 22px 5vw`; `.logo`: `28px`.
  - `.btn`: `height: 58px; padding: 0 28px; border-radius: 999px`.

### 4.2 Section Layout & Responsive Breakpoints
- **Desktop Column / Position Baseline:**
  - `Hero`: `.hero-copy` at `left: 5vw; top: 26vh; width: min(47vw, 780px)`; character at `x = 0.70`.
  - `About`: `.about-col` at `left: 50vw; right: 5vw; top: 15vh; bottom: 7vh`; character at `x = 0.27`.
  - `Work`: `.work-head` at `left: 5vw; top: 11.5vh`; `.deck` at `left: 5vw; top: 23vh; width: min(56vw, 940px); height: 55vh`; `.card` `grid-template-columns: 1.08fr 1fr`, `padding: 30px`, `border-radius: 30px`; character at `x = 0.77, k = 0.86`.
  - `Journey`: `.journey-col` at `left: 50vw; right: 6vw; top: 13vh; bottom: 7vh`; `.year-odo` at `left: 26vw; top: 50%`; character at `x = 0.26`.
  - `Skills`: `.skills-head` at `left: 5vw; top: 13vh; width: min(30vw, 440px)`; `.tapes` at `bottom: 10vh`, rotated `-2deg`; character at `x = 0.50, k = 0.98`.
  - `Awards`: `.awards-col` at `left: 5vw; width: min(54vw, 920px); top: 12vh; bottom: 4vh`; character at `x = 0.75`.
  - `Contact`: `.contact-top` at `left: 5vw; top: 13vh`; `.contact-bottom` at `left: 5vw; right: 5vw; bottom: 3.5vh`; character at `x = 0.50`.
- **Breakpoints:**
  - `@media (max-width: 1100px)`: Tightens `.hud-nav button` (`8px 10px`), collapses `.card` to `1fr` and hides `.card .vis`.
  - `@media (max-width: 820px)` (synced with `director.ts` `vw < 820` & `frames.ts` `sm/`): Hides `.hud-nav`, switches copy to single-column `6vw` margins with `rgba(255,255,255,0.8–0.82)` blurred panels, centers `.hero-back .giant` (`24vw`, `top: 8.5vh`), hides `.work-bar`, stacks `.flips` `2×2`, scales `.cyl` to `0.7`, makes `.mail span` `#fff`.
  - `@media (prefers-reduced-motion: reduce)`: Disables CSS keyframe animations on `.grain`, `.heat-grid span`, `.g-fg`, `.pc`, `.sb-arrow`.

---

## 5. Asset Requirements for Replacing the Character

To preserve the exact framing, blade transitions, and depth sandwich when replacing the character:

1. **Source Video / Shot Structure (240 frames @ 1600×900 virtual space):**
   - **Shot 1 (`0–59`, 60 frames):** Standing, turns toward screen-left (used forward in `Hero`, reversed `59→0` in `Contact`).
   - **Shot 2 (`60–118`, 59 frames):** Sits down (`About`).
   - **Shot 3 (`119–178`, 60 frames):** Seated at desk/laptop (`Work`; note `Stage.tsx` hardcodes `sh.from === 119 ? 900 : sh.box[2]` for mobile width clamping).
   - **Shot 4 (`179–239`, 61 frames):** Standing/smiling (`Journey` `179–214`, `Skills` `214–230`, `Awards` `230–239`).
2. **Matting & Fringe Removal:**
   - Transparent WebP (`f000.webp`–`f239.webp`) in two directories: `public/frames/lg/` (full cropped size) and `public/frames/sm/` (half-size for `< 820px` / `saveData`).
   - Clean alpha with un-premultiplied white background so no white halo appears on `#ff1f1f` (`Contact` / `About` shade).
3. **`public/frames/manifest.json`:**
   - Must match `{ "w": 1600, "h": 900, "count": <N>, "shots": [{ "from": ..., "to": ..., "box": [x, y, w, h], "cx": <0..1> }, ...] }`.
   - `cx` is the person's horizontal center (`0..1` of `1600`), excluding wide desk/table props in Shot 3 so `offX` centers the person accurately.
4. **Hardcoded Frame References to Sync if Frame Counts Change:**
   - `SCENES` in `src/engine/director.ts` (`from`/`to` indices).
   - `Stage.tsx` line 33 (`sh.from === 119`) for Shot 3 mobile width clamping.
   - `Chrome.tsx` line 45 (`Loading 240 frames of motion`) and `index.html` line 10 (`240 frames of motion`).

---

## 6. Theme-Change Locations

The portfolio uses a single light/accent theme (`#ffffff` paper, `#ff1f1f` red, `#0d0d0d` ink). Changing the palette requires updating both CSS tokens and hardcoded RGBA/canvas values:

1. **CSS Tokens (`src/styles.css` `:root`):** `--red`, `--red-2`, `--ink`, `--paper`, `--mute`, `--line`.
2. **Hardcoded `rgba(255, 31, 31, ...)` in `src/styles.css`:**
   - Cursor ring (`.c-ring`, `.c-ring.big`), button shadow (`.btn-red`), live dot pulse (`@keyframes pulse`), hero highlight (`.hero-desc .hl`), about shade (`.about-back .shade`), stat shadow (`.stat`), work grid floor (`.work-back .floor`, `.work-word`), journey node shadow (`.tl-item.on .tl-node`), skills orbit tags/ellipse (`.orbit-front .o-tag`, `.orbit-back .o-tag`, `.orbit-ellipse`), awards rays/flips/cert-back (`.awards-back .rays`, `.flip`, `.cert-back`), mobile contact links (`.links` at `max-width: 820px`).
3. **Canvas Blade Color (`src/components/Stage.tsx` line 105):**
   - `const col = toContact ? '255,255,255' : '255,32,32'` — must match `--red` (or new accent RGB) for seamless transition into `ContactBack`.
4. **Browser/Meta Theme & Favicon:**
   - `index.html` (`<meta name="theme-color" content="#FF1F1F">`).
   - `public/favicon.svg` (inspect/update if accent-colored).

---

## 7. Risks to Animation Fidelity

1. **Changing `SCENES` frame ranges without updating `manifest.json` / `Stage.tsx`:** Causes `shotOf(i)` mismatches, broken blade transitions, or mobile Shot 3 cropping glitches (`sh.from === 119`).
2. **Overly long copy in `src/data.ts`:**
   - `profile.first` wider than ~8–9 characters may collide with `.hero-copy` or overflow mobile `24vw` `.hero-back .giant`.
   - `profile.tagline` > ~190 chars breaks the 3-line hero proportion; `about.manifesto` > ~35 words crowds `.stats`; `projects[i].desc` > 1–2 lines clips inside `55vh` `.card`s.
   - `About.tsx` `RED_WORDS` is a hardcoded `Set(['shipping.', 'products', 'AI', 'ML'])` — if the manifesto text changes, `RED_WORDS` must be updated to highlight matching words.
   - `JourneyBack` hardcodes `2021 + range(p, 0.05, 0.9) * 6` (`2021 → 2027`) — must be adjusted if the user's timeline span differs.
3. **React StrictMode:** Intentionally omitted in `src/main.tsx`. Enabling it would double-register `gsap.ticker` / `Lenis` / `window` listeners in dev.
4. **CSS Stacking Contexts:** Moving any `*Back` component inside `<main>` breaks the depth sandwich behind the canvas.
5. **White Halo on Dark/Red Backgrounds:** Poor alpha un-premultiplication in new character frames will visibly halo against `ContactBack` (`--red`) and `AboutBack`.

---

## 8. Recommended Implementation Sequence

1. **Phase 2 — Character & Résumé Assets:**
   - Process new character video/frames into `public/frames/{lg,sm}/fNNN.webp` + `public/frames/manifest.json`.
   - Replace `public/resume.pdf` and `public/favicon.svg` (if needed).
   - Update `SCENES` in `src/engine/director.ts` and `sh.from` check in `src/components/Stage.tsx` if shot boundaries differ.
2. **Phase 3 — Personal Content (`src/data.ts` & Hardcoded Strings):**
   - Populate `profile`, `about`, `projects` (and `Work.tsx` `Visual` mocks if project visuals should reflect the new projects), `journey`, `skills`, `achievements`, `certs`.
   - Update `index.html` meta/title, `Chrome.tsx` (`Preloader` & `Hud` logo name), `Hero.tsx` role title, `About.tsx` `RED_WORDS`, `Journey.tsx` year odometer range, and `Contact.tsx` copyright year if needed.
3. **Phase 4 — Colour Palette Customization:**
   - Update `--red`, `--red-2`, `--ink`, `--paper`, `--mute`, `--line` in `src/styles.css`, all hardcoded `rgba(255, 31, 31, ...)` occurrences, `Stage.tsx` blade RGB, and `index.html` `theme-color`.
4. **Phase 5 — Verification & Visual QA:**
   - Run `npm run lint` and `npm run build`.
   - Inspect desktop (`1600×900`) and mobile (`390×844`) across every section and mid-blade transition to verify framing, contrast, zero text overlap, and zero haloing.

---

## 9. Existing Build & Lint Commands

Verified against the current repository:

- **Dev server:** `npm run dev` (`vite`)
- **Lint:** `npm run lint` (`oxlint`) — currently passes with exit code `0` (**4 pre-existing warnings, 0 errors** across 18 files: `frames.ts:54` `no-unused-expressions`, `hooks.ts:7` `react/refs`, `Work.tsx:23` `react/purity`, `Chrome.tsx:172` `react/only-export-components`).
- **Typecheck & Production build:** `npm run build` (`tsc -b && vite build`) — currently passes cleanly (`dist/` built in ~505ms).
- **Preview build:** `npm run preview` (`vite preview`)
