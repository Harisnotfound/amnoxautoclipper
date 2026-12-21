# Amnox Auto Clipper — Website

Static site (HTML/CSS/JS), built for **https://amnoxautoclipper.com/**. Three.js and GSAP load from cdnjs. Fonts from Google Fonts. No build step, no backend, no paid services.

## Run locally
    cd Amnox-Website-Litte
    python -m http.server <port>
Open `http://localhost:<port>` in a browser (use a server, not `file://`, so assets load correctly).

## Deploy to the custom domain
Upload the folder contents to the web root of the host serving `amnoxautoclipper.com` (the folder holding `index.html` must be the site root). All asset paths are relative, so there are no GitHub Pages subpath or local-server assumptions baked in.

## Early access / accounts (no downloads yet)
There is no installer link or download CTA on the site. Every call to action points to:
- `#waitlist` — an email-capture form with an instant on-page confirmation and a `support@amnoxautoclipper.com` fallback link. Wire a real backend by setting `WAITLIST_ENDPOINT` in `js/extras3.js` to a free form endpoint (Formspree, Getform, EmailJS, a Google Form POST, etc.); until then the form just confirms locally.
- `#account` — an account portal placeholder with a `#auth-slot` hook. Mount Google/social login with `window.AmnoxAuth.mount(node)` or by listening for the `amnox:auth-slot` DOM event. The visible "Continue with Google" button is a non-functional placeholder for now; it only fires the `future_google_login_click` analytics event.

## Analytics hook
`window.amnoxTrack(name, data)` (defined in `js/main.js`) dispatches a `amnox:track` CustomEvent and forwards to `window.dataLayer` if present. No PII is sent — just an event name and small bits of metadata (plan, tab label, format/framing/caption choice). Events fired today: `waitlist_submit`, `pricing_select`, `workflow_tab_click`, `future_google_login_click`. Wire a real analytics provider by listening for `amnox:track`, or by loading GA4/Plausible and letting the `dataLayer.push` calls flow through — no other code changes needed.

## Files
`index.html`, `styles.css`, `js/main.js`, `js/extras.js`, `js/extras2.js`, `js/extras3.js`, `privacy/index.html` (served at `/privacy`), `terms/index.html` (served at `/terms`), `amnox-cinematic-bg.mp4`, `assets/` (logo + legacy frames), `assets/screens/` (real app captures used across the hero, studio pipeline and showcase).

## Performance notes
- Auto "lite" mode (class `lite` on `<html>`) for phones, touch devices, Save-Data and low-end CPUs: no WebGL, no heavy scroll-scrub effects, no backdrop blur. The compressed background video plays on all devices. A built-in FPS watchdog switches slow desktops to lite mode.
- Full effects on capable desktops: video + Three.js are loaded lazily AFTER the page is interactive.
- Images are WebP, with 640px variants served to small screens (`srcset`). Background video is re-encoded and small.
- Animations of off-screen sections are paused automatically; empty/blank sections are hidden at load.

## Clean URLs
Legal pages are served without a `.html` extension: `privacy/index.html` → `/privacy`, `terms/index.html` → `/terms`. Any static host that serves `folder/index.html` at `/folder` works out of the box (GitHub Pages, Netlify, Vercel, most Apache/Nginx configs). Each page's own asset/link paths are root-relative (`/styles.css`, `/assets/...`, `/`) so they still resolve correctly from inside a subfolder.

## Contact addresses
- `support@amnoxautoclipper.com` — support, privacy, terms, license/activation and refund questions, and pricing quote requests.
- `hello@amnoxautoclipper.com` — general inquiries (footer contact link).
