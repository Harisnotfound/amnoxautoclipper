# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Amnox Auto Clipper — a local-first Windows desktop app that turns YouTube videos into captioned **9:16**, **1:1**, and **16:9** clips with selectable clip counts, lengths, framing modes, and **3 free trial clips** (no cloud upload bottlenecks). Rendering happens on the person's own PC, not in the cloud.

Brand & Positioning: Local-first Windows app, marketed at **https://amnoxautoclipper.com/**. No human stock imagery; all visuals are product-centric (real app screenshots live under `assets/screens/`). The public site currently has **no download link** — it only offers an early-access waitlist and a placeholder account portal, since the installer is not yet publicly distributed and payment processing (Safepay) is still pending merchant approval.

## Build & Run

- **Local dev:** `python -m http.server <port>` (use a server, not `file://`, so assets load correctly), then open `http://localhost:<port>`.
- **Deploy:** upload the folder contents to the web root of the host serving `amnoxautoclipper.com`. All paths are relative; nothing assumes a GitHub Pages subpath or a local dev server.

## Key Constraints (preserve these)

- **No downloads yet:** do not reintroduce `.exe`/installer links, a navbar "Download" CTA, or "Works on 8 GB RAM Windows PCs" copy/badges. CTAs stay `#waitlist` (early access) and `#account` (account portal).
- **Clean URLs, no `.html` links:** subpages live at `<folder>/index.html` and are linked as `/privacy`, `/terms`, etc. (never `privacy.html`/`terms.html`). Add any new standalone page the same way, and use root-relative asset/link paths (`/styles.css`, `/assets/...`, `/`) inside it since it lives in a subfolder.
- **Contact addresses:** `support@amnoxautoclipper.com` for support, privacy, terms, license/activation and refund text; `hello@amnoxautoclipper.com` for general inquiries (currently just the footer link). Do not reintroduce `amnoxinfo@gmail.com`.
- **Assets to keep wired (do not rename or drop unless unused):**
  - `amnox-cinematic-bg.mp4`, `assets/bg-poster.webp`, `assets/amnox-mark.png`, `assets/amnox-mark.webp`
  - Legacy studio frames: `assets/frame-916.webp`, `assets/frame-11.webp`, `assets/frame-169.webp` (studio aspect-ratio switcher)
  - Real app captures: `assets/screens/app-main.webp`, `app-format.webp`, `app-captions.webp`, `app-processing.webp`, `app-results.webp`, `app-export.webp` (each with a `-640.webp` variant) — used in the hero, the studio pipeline rail, and the six-tab product showcase.
- **Keep pages & scripts cohesive:** update `index.html`, `styles.css`, `js/main.js`, and modularize any new animation/interaction code cleanly across `extras.js` / `extras2.js` / `extras3.js` without breaking `privacy/index.html` (`/privacy`) or `terms/index.html` (`/terms`).
- **Privacy & legal:** `privacy/index.html` (`/privacy`) and `terms/index.html` (`/terms`) are standalone legal pages, each served as a clean URL via a folder + `index.html`. They link back to the site with root-relative paths (`/styles.css`, `/assets/...`, `/`) since they live in a subfolder, and share the same icon/font links as the homepage. They hide the hero background (`body:has(.legal) .bg-video {display:none}`).
- **Performance budget:** respect `prefers-reduced-motion`; use GPU-composited properties (`transform`, `opacity`); lazy-load below-the-fold `.webp` assets; pause heavy canvas/scroll loops when offscreen or hidden; collapse any section that ends up empty.

## Trial & Pricing

- **3 free trial clips** — no credit card. The app lets you try before you choose a plan.
- Plan labels: `$3 / week` (weekly), `$10 / month` (monthly), `$25 one-time` (lifetime). A "Local PC (No Credit Drain)" badge sits next to pricing.
- Live checkout is **not wired yet** — it opens once Safepay merchant approval finishes. Until then, pricing cards open a quotation modal addressed to `support@amnoxautoclipper.com`.
- A compact 4-item FAQ next to pricing covers the free trial, license activation (one PC at a time, transferable after deactivation), refunds, and the Safepay checkout timeline — keep it in sync with `terms/index.html`.

## Script Files (order matters)

1. `js/main.js` — core: reveals, nav, studio/aspect switcher, pipeline rail, showcase tabs + preview toggle, Three.js scene, background video, FPS watchdog, empty-section pruning, and the `window.amnoxTrack` analytics shim.
2. `js/extras.js` — marquee, manifesto strip, side rail, floating shapes, footer wordmark (DOM-only, no GSAP).
3. `js/extras2.js` — hero spotlight/aurora parallax, cycling workflow line, entrance choreography (<700ms headline+CTA), GSAP scroll choreographies.
4. `js/extras3.js` — quotation modal (fires `pricing_select`), interactive clip builder demo, bento/pricing hover tilt, the `#auth-slot` / Google-login placeholder (fires `future_google_login_click`), the waitlist form (fires `waitlist_submit`), sparkle trail, confetti burst, FAQ/footer GSAP reveals.

## CSS Notes

- Design system: **"Hardware Lab"** — dark instrument-panel surfaces, single-hue cyan accent, no purple/violet/magenta/pink anywhere. Canonical tokens (`:root` in `styles.css`): `--bg:#090d12`, `--surface:#101720`, `--surface-2:#15202c`, `--text:#eef2f6`, `--muted:#8fa1b3`, `--accent:#22d3ee`, `--accent-hover:#06b6d4`, `--accent-ink:#090d12`, `--border:rgba(255,255,255,.08)`. The stylesheet's older variable names (`--acc`, `--warm`, `--panel`, `--line`, `--copy`) are kept as internal aliases pointing at these canonical tokens, so both naming schemes work — use the canonical names for anything new. There is no second/warm accent color anymore; every former amber CTA now uses `--accent`/`--accent-hover`.
- Headings `#f8fafc`, body copy `#94a3b8`, hairline borders `rgba(255,255,255,.08)` (`--line`) / `rgba(255,255,255,.18)` (`--line-strong`) — these are CSS custom properties in `:root`, change them there rather than hardcoding colors.
- Base heading tracking/leading: `letter-spacing:-.03em; line-height:1.05` on `h1,h2,h3`; the hero headline and the waitlist headline keep their own tighter, larger display overrides.
- Respect `prefers-reduced-motion: reduce` (shortens/eliminates animations; freezes `.rv`/`split` transitions).
- Lite mode (`.lite` class on `<html>`) strips heavy effects on phones, Save-Data, or low-end CPUs.
- All motion uses `transform`/`opacity` (GPU-composited); off-screen sections get `off` class to pause animations.
- `::after` pseudo-elements on `.btn` provide shine; `pointer-events:auto` on `.rv` reveals.

## JS Interaction Handlers (keep these wired)

- `.magnetic` buttons → subtle hover translate
- `.seg-ctl[data-group=format|fit]` → swap `frame-916.webp`/`frame-11.webp`/`frame-169.webp` in the studio panel
- `.sc-tabs button` → showcase tab swap across the six `assets/screens/*.webp` captures; fires `workflow_tab_click`
- `.sc-ctl-group .seg-ctl` (format/framing/caption-style preview toggle) → jumps the showcase to the captions tab and overlays a live `9:16 · Fill · Clean captions`-style label; also fires `workflow_tab_click`
- `.pc` (pricing cards) / `#qPlans button` → open/update quote modal; fires `pricing_select`
- `#quote .m-x` / `Escape` → close modal
- `#qCopy` → copy quotation to clipboard
- `.rail a` → scroll-section active state
- `#backTop` → scroll to top
- FAQ `<details>` (main FAQ and the compact pricing FAQ) → native toggle
- Builder range inputs + `seg-ctl[data-group=bf|bc]` → update demo output
- `#waitlistForm` → validates email, shows an instant inline confirmation, fires `waitlist_submit`
- `[data-burst]` → confetti burst (waitlist submit button)
- `#googleAuthBtn` → placeholder click, fires `future_google_login_click`
- `#auth-slot` / `window.AmnoxAuth` → future Google/social login mount point
- `.nav-cta.magnetic` / `.nav .nav-m-cta` → navigate to `#waitlist`

If any of these stop working after edits, run `code-review` with `--max-findings all` to surface broken selectors or unused handlers.
