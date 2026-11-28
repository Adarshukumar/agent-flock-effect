<div align="center">

<img src="src/assets/hero.png" alt="Flock — a crew of agents for every div" width="880" />

# FLOCK

### a crew of cursor agents for every `div` on your page

Wrap any element in `<Swarm>` and watch a swarm of tiny agents fly in,
drag out its frame, sweep it with a scan line and **type its text in, one character at a time** — then get out of the way.

<br />

[![npm](https://img.shields.io/npm/v/agent-flock-effect?color=1b3dff&label=npm&logo=npm)](https://www.npmjs.com/package/agent-flock-effect)
[![license](https://img.shields.io/badge/license-MIT-1b3dff)](LICENSE)
[![size](https://img.shields.io/badge/gzipped-~6KB-1b3dff)](#performance)
[![Live demo](https://img.shields.io/badge/live-demo-1b3dff?logo=githubpages&logoColor=white)](https://adarshukumar.github.io/agent-flock-effect/)
[![stars](https://img.shields.io/github/stars/Adarshukumar/agent-flock-effect?color=1b3dff)](https://github.com/Adarshukumar/agent-flock-effect/stargazers)

</div>

---

<div align="center">

<video src="src/assets/demo.mp4" width="880" autoplay loop muted playsinline controls></video>

*30 seconds on the live site — the crew builds the hero, then the whole page, one box at a time.*
<br />
<sub>Can't see the video? <a href="src/assets/demo.gif">watch the GIF</a> or <a href="https://adarshukumar.github.io/agent-flock-effect/">open the live site</a>.</sub>

</div>

## Why Flock exists

Maybe it's just a wrapper. But every `div` deserves a crew. Somebody has to drag the frame,
somebody has to type the words, and somebody has to leave before you notice they were there.

Flock is a tiny, dependency-free animation engine (plus a thin React binding) that builds your page
**live** — agents swoop in from off-screen, box your elements out one after another, and type the
text in as they go. It's the antithesis of "the page loaded all at once, flat, silent."

```console
$ npm install agent-flock-effect
```

## Features

- **One wrapper, zero config** — `<Swarm>` around anything and it works.
- **Framework-free core** (`createSwarm` / `swarm`) with a thin **React / Next.js / Vite** binding.
- **Three trigger modes** — `visible` (build on scroll into view), `mount`, or `manual` (you call `play()`).
- **Character-by-character typing** powered by the CSS Highlight API.
- **Shared overlay canvas** — one canvas for the whole page; when nothing is being built, nothing is drawn.
- **`prefers-reduced-motion` respected** — everything renders instantly, no motion.
- **Themeable** — `auto` (reads the background behind each element), `light`, `dark`, or your own ink/paper/accent.
- **Tiny** — ~6 KB gzipped, zero dependencies, tree-shakeable.
- **TypeScript first** — full types, `forwardRef` handle, `useSwarm` hook.

## Quick start (React)

```tsx
import { Swarm } from "agent-flock-effect";

export default function Page() {
  return (
    <Swarm>
      <div>
        <h1>this is a div</h1>
        <p>and it built itself, apparently.</p>
      </div>
    </Swarm>
  );
}
```

Mark exactly what gets built with `data-swarm` (otherwise every direct child is built):

```tsx
<Swarm selector="[data-swarm]" theme="dark" speed={1.2}>
  <h1 data-swarm="Title">HELLO</h1>
  <p data-swarm="Body">Shipped by agents, reviewed by humans.</p>
</Swarm>
```

## Vanilla JS

```html
<div id="poster">
  <h1 data-swarm>HELLO</h1>
  <p data-swarm>No framework required.</p>
</div>

<script type="module">
  import { swarm } from "agent-flock-effect/vanilla";

  swarm(document.getElementById("poster"), { theme: "auto", trigger: "visible" });
</script>
```

## The `useSwarm` hook

For full control (`manual` triggers, replay buttons, cleanup):

```tsx
import { useRef } from "react";
import { useSwarm } from "agent-flock-effect";

export function Panel() {
  const ref = useRef<HTMLDivElement>(null);
  const swarm = useSwarm(ref, { trigger: "manual", speed: 0.9 });

  return (
    <>
      <button onClick={() => swarm.replay()}>Replay</button>
      <div ref={ref}>
        <div data-swarm-label="div">this is a div</div>
      </div>
    </>
  );
}
```

`useSwarm` returns a stable `{ play, replay, reveal, destroy }` object — callbacks (`onStart` / `onComplete`) are always read live, so no stale closures.

## API

### `<Swarm>` props / `SwarmOptions`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `selector` | `string` | `[data-swarm]`, else direct children | Which elements inside the root get built |
| `trigger` | `"visible" \| "mount" \| "manual"` | `"visible"` | When building starts |
| `speed` | `number` | `1` | Playback speed — `2` is twice as fast |
| `theme` | `"auto" \| "light" \| "dark" \| Partial<SwarmColors>` | `"auto"` | `auto` reads the background behind each element |
| `labels` | `boolean` | `true` | Show the `Label  W×H` tag on each frame |
| `names` | `boolean` | `true` | Show the name tag next to each cursor |
| `namePrefix` | `string` | `"agent"` | Prefix for agent names (`agent-01`, `agent-02`…) |
| `scan` | `boolean` | `true` | Sweep a scan line over taller elements |
| `typing` | `boolean` | `true` | Type text in character by character |
| `font` | `string` | system monospace | Font for the tags |
| `respectReducedMotion` | `boolean` | `true` | Instantly show everything for reduced-motion users |
| `rootMargin` | `string` | `"0px 0px -6% 0px"` | IntersectionObserver margin for `visible` |
| `onStart` | `() => void` | — | First element started building |
| `onComplete` | `() => void` | — | Everything built and typed |
| `as` | `ElementType` | `"div"` | Element type the wrapper renders as |

### Controller (`SwarmHandle` / `SwarmController`)

| Method | What it does |
| --- | --- |
| `play()` | Start building (for `trigger: "manual"`). Safe to call twice. |
| `replay()` | Hide everything again and build from scratch. |
| `reveal()` | Skip to the end — show everything now. |
| `destroy()` | Stop, reveal, and remove every trace of the effect. |

## How it works

Flock's engine ([`src/lib/swarm/core.ts`](src/lib/swarm/core.ts)) is a framework-free state machine. For every element in scope, in strict order:

1. **A box agent** flies in from off-screen and drags the element's frame out — four corners, like a window being resized by an invisible hand.
2. **A scan line** sweeps tall elements as they fill.
3. **A text-box agent** drags a selection box around each piece of text.
4. **An I-beam typist** types the text back in, one character at a time, via the CSS Highlight API.

Technical notes:

- **One shared overlay canvas** for the entire page — frames, carets, cursors and tags are all drawn there. When the swarm is idle, the canvas draws nothing (zero rAF churn).
- **Build order is deterministic** per root; the next element starts when the current frame is 75% along (`NEXT_AT`), with a lookahead of 2 box agents already flying in.
- **Colour auto-detection** — `theme: "auto"` walks up the DOM, reads the nearest opaque background behind each element, and picks light or dark ink.
- **Accessibility** — `respectReducedMotion` bypasses the animation entirely; the DOM text is real, selectable text from the first frame.
- **Memory hygiene** — `destroy()` cancels observers, timers and the canvas loop, and restores text nodes.

## Examples

Every card on the [live site](https://adarshukumar.github.io/agent-flock-effect/#examples) replays the effect on demand — profile card, chat thread, pricing panel:

<div align="center">
  <img src="src/assets/examples.png" alt="Flock examples — profile card, chat thread, pricing" width="880" />
</div>

## Performance

- ~6 KB gzipped runtime, **zero dependencies**
- Canvas overlay — no layout thrash, no per-node DOM wrappers
- `IntersectionObserver` — below-the-fold elements build only when scrolled to
- `document.fonts.ready` race (1.4 s cap) so measured text width is accurate

## Development

```bash
git clone https://github.com/Adarshukumar/agent-flock-effect.git
cd agent-flock-effect
npm ci
npm run dev      # vite dev server with HMR
npm run build    # tsc -b && vite build → dist/
npm run preview  # serve the production build locally
npm run lint     # eslint
```

Project structure:

```
├── api/                    # Vercel serverless functions (not used on GitHub Pages)
│   ├── db-client.js
│   └── db-wake.js
├── public/                 # static assets + .nojekyll (Pages)
├── src/
│   ├── lib/swarm/
│   │   ├── core.ts         # framework-free engine (createSwarm / swarm)
│   │   ├── react.tsx       # <Swarm>, useSwarm, forwardRef handle
│   │   ├── vanilla.ts      # framework-free entry point
│   │   └── index.ts        # exports
│   ├── App.tsx             # the landing page / docs / examples
│   ├── Chrome.tsx          # nav, marquee, footer
│   ├── Code.tsx            # code blocks, GitHub icon
│   ├── Docs.tsx            # docs section
│   ├── Examples.tsx        # live replayable examples
│   ├── styles.css / polish.css
│   └── assets/             # README assets (demo video, screenshots)
├── .github/workflows/      # GitHub Pages deployment
└── vite.config.ts          # base: '/agent-flock-effect/' for project Pages
```

## Deploying to GitHub Pages

This repo ships with a ready-to-use Pages setup (`.github/workflows/deploy.yml`):

1. Repo → **Settings → Pages → Source** → select **GitHub Actions** (not "Deploy from a branch" —
   branch mode serves the raw TSX and the page renders blank).
2. Push to `main` — the workflow runs `npm ci && npm run build` and publishes `dist/`.
3. Done: **https://adarshukumar.github.io/agent-flock-effect/**

Key details that make Pages work:

| Piece | Why |
| --- | --- |
| `base: '/agent-flock-effect/'` in `vite.config.ts` | Project pages live in a sub-path; absolute `/assets/…` URLs would 404 |
| `actions/upload-pages-artifact` + `deploy-pages` | Official, supported Pages deployment from `dist/` |
| `public/.nojekyll` | Skips Jekyll so `_`-files and hashes pass through |

> **Note:** GitHub Pages is static-only. The `api/` serverless functions (Supabase wake/client)
> don't run there — the landing page doesn't call them, but if you wire up the DB, host the app on Vercel instead (a `vercel.json` is included).

## FAQ

**Does it work with Next.js?** Yes — `"use client"` the component or use `useSwarm` in an effect. It reads `window`, so SSR is guarded (`useIsoLayoutEffect`).

**Can I rebuild the README assets?** The demo video is a real capture of the production build (`npm run build` → served statically → recorded with Playwright). Run the same through any screen recorder.

**The page was blank on GitHub Pages.** See [Deploying to GitHub Pages](#deploying-to-github-pages) — it was a Pages source-mode mismatch, not a code bug.

## Contributing

PRs welcome. Keep the core dependency-free, keep bundles honest, and don't break `prefers-reduced-motion`.

```bash
npm run lint && npm run build
```

## License

[MIT](LICENSE) © 2026 Adarsh Kumar

<div align="center">
  <sub>Built with a swarm of very small agents. <a href="https://adarshukumar.github.io/agent-flock-effect/">Visit the live site →</a></sub>
</div>
