import { Html, Head, Main, NextScript } from "next/document";

// Runs before first paint — sets data-theme from localStorage / OS preference so
// there is never a flash of the wrong theme. Defaults to dark.
const NO_FLASH_SCRIPT = `
(function () {
  try {
    var t = localStorage.getItem('theme');
    if (t !== 'light' && t !== 'dark') {
      t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.style.colorScheme = t;
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function Document() {
  return (
    <Html lang="en" data-theme="dark">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_SCRIPT }} />

        {/* Fonts are self-hosted from our own origin via next/font in _app.tsx —
            no request to Google, so no visitor IP leaves the site for a font. */}

        {/* Site-wide base styles only. The /classic design's own rules live in
            components/site/classicStyles.ts and are rendered by that page. */}

        <style dangerouslySetInnerHTML={{ __html: `
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          img, video { max-width: 100%; display: block; }
          input, button, textarea, select { font: inherit; }

          

          html {
            /* No native scroll-behavior here on purpose: Lenis is the single
               smooth-scroll owner. A native smooth scroll-behavior stacks a
               second easing curve on top of Lenis per-frame scrolling, which
               causes laggy/janky momentum on long jumps. */
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }

          /* ════════════════ DESIGN TOKENS ════════════════ */
          /* SINGLE-ACCENT SYSTEM — one teal accent, one identity, both themes.
             Five source colours per theme (bg / text / muted / border / accent);
             every elevation / hover / disabled / focus state is a lightness step
             or an alpha of those five, and intermediate solid shades are derived
             with color-mix() in oklab, never a new hex. There is exactly ONE
             accent hue anywhere on the site — no second colour for success,
             error, prompts, or nav. Error states read as emphasised neutral text
             on a faint neutral panel. The terminal window dots are monochrome in
             both themes (see the override block near the end of this stylesheet).

             DARK — bg #101418 · text #E4E7EA (14.4:1) · muted #9AA3AA (7.2:1)
             · border #2C333A (1.45:1, dividers only) · accent #4FA8A0 (6.6:1).
             Accent fill takes a near-black label (#0B0E10 on #4FA8A0 = 6.9:1). */
          :root, [data-theme="dark"] {
            --bg: #101418;
            --surface: rgba(228, 231, 234, 0.05);
            --surface-2: rgba(228, 231, 234, 0.09);
            --surface-solid: color-mix(in oklab, #101418 88%, #2C333A);
            --border: #2C333A;
            --border-strong: color-mix(in oklab, #2C333A 55%, #9AA3AA); /* ~1.45:1 divider → ~3.3:1 for interactive edges */
            --text: #E4E7EA;
            --text-muted: #9AA3AA;
            --primary: #4FA8A0;
            --accent: #4FA8A0;
            --glow: rgba(79, 168, 160, 0.35);
            --gradient: var(--accent);
            --nav-bg: rgba(16, 20, 24, 0.55);
            --nav-bg-scrolled: rgba(16, 20, 24, 0.95);
            --card-shadow: rgba(0, 0, 0, 0.55);
            --overlay: rgba(0, 0, 0, 0.72);
            /* Label colour on an accent fill (buttons, active pills): near-black
               in dark (#0B0E10 on #4FA8A0 = 6.9:1; white on #4FA8A0 fails). */
            --on-gradient: #0B0E10;
            /* Error styling — neutral, no hue. Emphasised text + faint text tint. */
            --danger: #E4E7EA;
            --danger-bg: rgba(228, 231, 234, 0.10);
            --danger-border: rgba(228, 231, 234, 0.28);
            --panel-solid: color-mix(in oklab, #101418 88%, #2C333A);
            --ok: #4FA8A0;
            /* Terminal hero (dark window — a couple of lightness steps above the page) */
            --term-bg: color-mix(in oklab, #101418 82%, #2C333A);
            --term-bar: color-mix(in oklab, #101418 70%, #2C333A);
            --term-border: #2C333A;
            --term-bar-border: rgba(255, 255, 255, 0.06);
            --term-title: #9AA3AA;
            --term-text: #E4E7EA;
            --term-out: #9AA3AA;
            --term-green: #4FA8A0; /* the "$" prompt — the accent, not green */
            --term-accent: #4FA8A0;
            --term-err: #E4E7EA;   /* error line — neutral bright text, no red */
            color-scheme: dark;
          }

          /* LIGHT — bg #F7F9FA · text #14181C (16.9:1) · muted #5C6670 (5.5:1)
             · border #DCE1E4 (1.2:1, dividers only) · accent #2E7D76 (4.6:1).
             Accent fill takes a WHITE label (#fff on #2E7D76 = 4.9:1; near-black
             on #2E7D76 fails). */
          [data-theme="light"] {
            --bg: #F7F9FA;
            --surface: rgba(255, 255, 255, 0.72);
            --surface-2: rgba(20, 24, 28, 0.05);
            --surface-solid: #ffffff;
            --border: #DCE1E4;
            --border-strong: color-mix(in oklab, #5C6670 65%, #DCE1E4); /* ~1.2:1 divider → ~3.7:1 for interactive edges */
            --text: #14181C;
            --text-muted: #5C6670;
            --primary: #2E7D76;
            --accent: #2E7D76;
            --glow: rgba(46, 125, 118, 0.28);
            --gradient: var(--accent);
            --nav-bg: rgba(247, 249, 250, 0.62);
            --nav-bg-scrolled: rgba(247, 249, 250, 0.95);
            --card-shadow: rgba(20, 24, 28, 0.12);
            --overlay: rgba(20, 24, 28, 0.45);
            --on-gradient: #ffffff; /* white label on the accent fill in light */
            --danger: #14181C;
            --danger-bg: rgba(20, 24, 28, 0.05);
            --danger-border: rgba(20, 24, 28, 0.18);
            --panel-solid: #ffffff;
            --ok: #2E7D76;
            /* Terminal hero (white card on the near-white page, border-defined —
               kept at #fff so the accent "$" clears 4.5:1 on it). */
            --term-bg: #ffffff;
            --term-bar: color-mix(in oklab, #ffffff 90%, #14181C);
            --term-border: #DCE1E4;
            --term-bar-border: rgba(20, 24, 28, 0.08);
            --term-title: #5C6670;
            --term-text: #14181C;
            --term-out: #5C6670;
            --term-green: #2E7D76; /* the "$" prompt — the accent, not green */
            --term-accent: #2E7D76;
            --term-err: #14181C;   /* error line — neutral text, no red */
            color-scheme: light;
          }

          /* Radius scale — deliberate, not uniform:
             control = near-square (inputs, small icon buttons)
             panel   = cards, panels, modals, buttons, the terminal window
             full pill (999px) is reserved for tags/chips only; 50% for dots. */
          :root {
            --radius-control: 3px;
            --radius-panel: 8px;
          }

          html { background-color: var(--bg); }

          body {
            font-family: var(--font-body), sans-serif;
            background-color: transparent;
            color: var(--text);
            overflow-x: clip;
            -webkit-overflow-scrolling: touch;
          }

          /* Theme switch is instant (snappy) — no global per-element transition,
             which previously animated every element on toggle and caused lag. */

          /* No stray light/UA outline on mouse focus; violet ring for keyboard. */
          * { -webkit-tap-highlight-color: transparent; }
          *:focus { outline: none; }
          *:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }

          ::-webkit-scrollbar { width: 7px; }
          ::-webkit-scrollbar-track { background: var(--bg); }
          ::-webkit-scrollbar-thumb { background: var(--primary); border-radius: var(--radius-control); }

          section[id] { scroll-margin-top: 72px; }

          [dir="rtl"] .ltr-only { display: none; }
          [dir="ltr"] .rtl-only { display: none; }

          /* ════════════════ MODAL (privacy / terms) ════════════════ */
          .modal-overlay {
            position: fixed; inset: 0; z-index: 1000;
            display: flex; align-items: center; justify-content: center;
            padding: 24px;
            background: var(--overlay);
            animation: fadeIn 0.18s ease both;
          }
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

          /* The panel is a pure CLIP container: it owns the radius and never
             scrolls, so the inner scrollbar can't spill past the rounded corner
             onto the backdrop. Only .modal-scroll below scrolls. */
          .modal-panel {
            display: flex; flex-direction: column;
            width: min(720px, 100%); max-height: min(85vh, 760px);
            overflow: hidden;
            border-radius: var(--radius-panel);
            border: 1px solid var(--border);
            background: var(--panel-solid);
            box-shadow: 0 24px 70px var(--card-shadow);
          }
          @media (prefers-reduced-motion: reduce) {
            .modal-overlay { animation: none; }
          }

          /* Fixed header — stays put while the body scrolls under it. */
          .modal-head {
            flex: 0 0 auto;
            display: flex; align-items: center; justify-content: space-between; gap: 16px;
            padding: 20px 24px;
            border-bottom: 1px solid var(--border);
            background: var(--surface);
          }
          .modal-title {
            margin: 0; font-size: 1.15rem; font-weight: 600;
            color: var(--text); font-family: var(--font-mono), monospace;
          }
          [dir="rtl"] .modal-title { font-family: var(--font-arabic), sans-serif; }
          .modal-x {
            flex: 0 0 auto;
            display: inline-flex; align-items: center; justify-content: center;
            width: 34px; height: 34px; border-radius: var(--radius-control);
            background: var(--bg); color: var(--text-muted);
            border: 1px solid var(--border); cursor: pointer;
            transition: color 0.18s ease, border-color 0.18s ease, background 0.18s ease;
          }
          .modal-x:hover { color: var(--text); border-color: var(--primary); background: var(--surface-2); }
          .modal-x:focus-visible, .modal-scroll:focus-visible, .legal-link:focus-visible {
            outline: 2px solid var(--primary); outline-offset: 2px;
          }

          /* The only scrolling region. min-height:0 lets it shrink inside the
             flex column instead of pushing the panel taller. */
          .modal-scroll {
            flex: 1 1 auto; min-height: 0;
            overflow-y: auto; overscroll-behavior: contain;
            padding: 24px;
            scrollbar-width: thin; scrollbar-color: var(--border-strong) transparent;
          }
          /* Own scrollbar styling — overrides the site's global 7px rule so the
             track sits flush inside the panel edge. */
          .modal-scroll::-webkit-scrollbar { width: 10px; }
          .modal-scroll::-webkit-scrollbar-track { background: transparent; }
          .modal-scroll::-webkit-scrollbar-thumb {
            background: var(--border-strong); border-radius: 999px;
            border: 3px solid transparent; background-clip: content-box;
          }
          .modal-scroll::-webkit-scrollbar-thumb:hover { background: var(--primary); background-clip: content-box; }

          /* ── legal document body ── */
          .legal-updated {
            margin: 0 0 18px; font-size: 0.78rem; letter-spacing: 0.04em;
            text-transform: uppercase; color: var(--text-muted);
            font-family: var(--font-mono), monospace;
          }
          [dir="rtl"] .legal-updated { text-transform: none; letter-spacing: normal; font-family: var(--font-arabic), sans-serif; }
          .legal-intro { margin: 0 0 8px; color: var(--text); line-height: 1.75; }
          .legal-section { margin-top: 26px; }
          .legal-h {
            margin: 0 0 10px; font-size: 0.97rem; font-weight: 600; color: var(--primary);
            font-family: var(--font-mono), monospace;
          }
          [dir="rtl"] .legal-h { font-family: var(--font-arabic), sans-serif; }
          .legal-p { margin: 0 0 10px; color: var(--text-muted); line-height: 1.8; font-size: 0.92rem; }
          .legal-ul { margin: 10px 0 0; padding-inline-start: 20px; display: flex; flex-direction: column; gap: 8px; }
          .legal-ul li { color: var(--text-muted); line-height: 1.75; font-size: 0.92rem; }
          .legal-ul li::marker { color: var(--primary); }
          [dir="rtl"] .legal-intro, [dir="rtl"] .legal-p, [dir="rtl"] .legal-ul li {
            font-family: var(--font-arabic), sans-serif;
          }

          /* ── footer legal links ── */
          .legal-links { display: flex; align-items: center; justify-content: center; gap: 10px; }
          .legal-link {
            background: none; border: none; padding: 2px 4px; cursor: pointer;
            font-size: 0.8rem; color: var(--text-muted);
            border-radius: var(--radius-control); transition: color 0.18s ease;
            font-family: inherit;
          }
          .legal-link:hover { color: var(--primary); text-decoration: underline; text-underline-offset: 3px; }
          .legal-sep { color: var(--text-muted); opacity: 0.5; font-size: 0.8rem; }

          @media (max-width: 560px) {
            .modal-overlay { padding: 12px; }
            .modal-panel { max-height: 88vh; border-radius: var(--radius-panel); }
            .modal-head { padding: 16px 18px; }
            .modal-scroll { padding: 18px; }
          }

          @media (min-width: 1100px) {
            section[id] { scroll-margin-top: 40px; }
          }
        `}}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
