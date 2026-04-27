// Self-hosted font system for the saas-starter scaffold.
//
// Why this file exists:
//   - Agents kept hallucinating font names that don't exist on next/font/google
//     (e.g. `Clash_Display`, `Geist`, `Satoshi`) — those are Fontshare/Vercel
//     fonts, not Google Fonts. The TS error "Cannot find name 'Clash_Display'"
//     killed builds and Next.js silently fell back to system fonts.
//   - Even when a real Google Font name was used, occasional build-time CDN
//     hiccups left the deployed app on system fonts.
//   - Cinematic runs need landing + frontend agents to share one typography
//     voice. With every agent free-styling next/font/google calls, runs ended
//     up with three different fonts on three different surfaces.
//
// How to use it:
//   - Set `spec.font_pairing` in the planner spec to one of FONT_PAIRING_KEYS.
//     Both landing AND frontend agents read the SAME pairing — never call
//     next/font/google or next/font/local directly.
//   - The root `app/layout.tsx` reads `activeFontPairing()` and applies all
//     three CSS variables (--font-display / --font-body / --font-mono) on the
//     <html> element. Tailwind's `font-display`, `font-body`, `font-mono`
//     utilities resolve through these variables automatically.
//   - Override per-run with `MOONSHIFT_FONT_PAIRING=<key>` (e.g. for a forced
//     consistency pass), but the planner-driven default should be enough.
//
// Storage layout: every woff2 is in `public/fonts/<family-slug>/<weight>.woff2`.
// All variants are latin subset only, woff2-only, ~50KB each. The set covers
// both serif/sans/mono and modern/editorial/brutalist aesthetic ranges.

import localFont from "next/font/local";

// ---------------------------------------------------------------------------
// Font family loaders (one per unique family). Variables are exposed as CSS
// custom properties so consumers reference them via `var(--font-foo)` in
// globals.css and Tailwind theme tokens.
// ---------------------------------------------------------------------------

const inter = localFont({
  src: [
    { path: "../public/fonts/inter/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/inter/700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const manrope = localFont({
  src: [
    { path: "../public/fonts/manrope/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/manrope/700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-manrope",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const dmSans = localFont({
  src: [
    { path: "../public/fonts/dm-sans/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/dm-sans/700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-dm-sans",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const spaceGrotesk = localFont({
  src: [
    { path: "../public/fonts/space-grotesk/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/space-grotesk/700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-space-grotesk",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const bricolage = localFont({
  src: [
    { path: "../public/fonts/bricolage-grotesque/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/bricolage-grotesque/700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-bricolage",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const playfair = localFont({
  src: [
    { path: "../public/fonts/playfair-display/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/playfair-display/700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-playfair",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const instrumentSerif = localFont({
  src: [
    { path: "../public/fonts/instrument-serif/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/instrument-serif/400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const lora = localFont({
  src: [
    { path: "../public/fonts/lora/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/lora/700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-lora",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const jetbrainsMono = localFont({
  src: [
    { path: "../public/fonts/jetbrains-mono/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/jetbrains-mono/700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-jetbrains-mono",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

const dmMono = localFont({
  src: [
    { path: "../public/fonts/dm-mono/400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/dm-mono/500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-dm-mono",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

// ---------------------------------------------------------------------------
// Curated pairings. Each pairing names the three roles every UI surface
// needs: a display family for headlines, a body family for prose, and a mono
// family for code/numerals/utility tags.
//
// Adding a new pairing:
//   1. Download the woff2 (latin subset, regular + bold) into
//      public/fonts/<slug>/{400,700}.woff2.
//   2. Add a localFont(...) loader above.
//   3. Add an entry below + add the key to FONT_PAIRING_KEYS / aestheticToPairing.
//   4. Update agents/_shared/landing-tonality.md if the new pairing's mood
//      isn't covered by the existing aesthetic mapping.
// ---------------------------------------------------------------------------

export interface FontPairing {
  /** Stable id used by spec.font_pairing and agent prompts. */
  key: FontPairingKey;
  /** Human-readable name for documentation + UI. */
  label: string;
  /** One-line mood description so agents can pick a fitting brand voice. */
  description: string;
  /** className concatenation that exposes all three CSS variables. Apply on <html>. */
  className: string;
  /** Display family CSS-variable name (e.g. "var(--font-playfair)"). */
  displayVar: string;
  /** Body family CSS-variable name. */
  bodyVar: string;
  /** Mono family CSS-variable name. */
  monoVar: string;
}

export const FONT_PAIRING_KEYS = [
  "editorial-modern",
  "geometric-tech",
  "brutalist-mono",
  "sophisticated-serif",
  "friendly-modern",
  "bold-editorial",
] as const;

export type FontPairingKey = (typeof FONT_PAIRING_KEYS)[number];

export const FONT_PAIRINGS: Record<FontPairingKey, FontPairing> = {
  "editorial-modern": {
    key: "editorial-modern",
    label: "Editorial Modern",
    description:
      "Playfair Display headlines + Inter body. High-contrast serif for refined SaaS, fintech, and editorially-inclined products.",
    className: `${playfair.variable} ${inter.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-playfair)",
    bodyVar: "var(--font-inter)",
    monoVar: "var(--font-jetbrains-mono)",
  },
  "geometric-tech": {
    key: "geometric-tech",
    label: "Geometric Tech",
    description:
      "Space Grotesk headlines + Inter body. Crisp geometric sans for developer tools, infra, AI, and modern SaaS.",
    className: `${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-space-grotesk)",
    bodyVar: "var(--font-inter)",
    monoVar: "var(--font-jetbrains-mono)",
  },
  "brutalist-mono": {
    key: "brutalist-mono",
    label: "Brutalist Mono",
    description:
      "JetBrains Mono everywhere with DM Mono accents. Stark, type-forward voice for technical products, terminals, and crypto.",
    className: `${jetbrainsMono.variable} ${dmMono.variable} ${inter.variable}`,
    displayVar: "var(--font-jetbrains-mono)",
    bodyVar: "var(--font-jetbrains-mono)",
    monoVar: "var(--font-dm-mono)",
  },
  "sophisticated-serif": {
    key: "sophisticated-serif",
    label: "Sophisticated Serif",
    description:
      "Instrument Serif headlines + Manrope body. Soft, premium voice for design tools, lifestyle, and mature consumer SaaS.",
    className: `${instrumentSerif.variable} ${manrope.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-instrument-serif)",
    bodyVar: "var(--font-manrope)",
    monoVar: "var(--font-jetbrains-mono)",
  },
  "friendly-modern": {
    key: "friendly-modern",
    label: "Friendly Modern",
    description:
      "DM Sans display + body with DM Mono accents. Warm geometric voice for approachable consumer products and startup tooling.",
    className: `${dmSans.variable} ${dmMono.variable}`,
    displayVar: "var(--font-dm-sans)",
    bodyVar: "var(--font-dm-sans)",
    monoVar: "var(--font-dm-mono)",
  },
  "bold-editorial": {
    key: "bold-editorial",
    label: "Bold Editorial",
    description:
      "Bricolage Grotesque headlines + Lora body serif. High-personality voice for content-heavy products, blogs, and creator tooling.",
    className: `${bricolage.variable} ${lora.variable} ${jetbrainsMono.variable}`,
    displayVar: "var(--font-bricolage)",
    bodyVar: "var(--font-lora)",
    monoVar: "var(--font-jetbrains-mono)",
  },
};

/**
 * Map planner aesthetic keywords to a pairing. The planner emits
 * `design_direction.aesthetic` as a free-form string; we normalise to
 * lowercase and substring-match against this table. Anything that doesn't
 * match falls through to the geometric-tech default — the most neutral
 * SaaS-appropriate voice.
 */
const aestheticToPairing: Array<{ keywords: string[]; pairing: FontPairingKey }> = [
  { keywords: ["editorial", "magazine", "longform", "publication"], pairing: "bold-editorial" },
  { keywords: ["serif", "elegant", "refined", "sophisticated", "premium", "luxury"], pairing: "sophisticated-serif" },
  { keywords: ["brutalist", "raw", "industrial", "stark", "monospace", "terminal", "crypto", "hacker"], pairing: "brutalist-mono" },
  { keywords: ["geometric", "tech", "developer", "infra", "ai", "minimal", "clean", "neo-noir"], pairing: "geometric-tech" },
  { keywords: ["friendly", "warm", "approachable", "playful", "consumer"], pairing: "friendly-modern" },
  { keywords: ["editorial-modern", "newspaper", "story", "narrative"], pairing: "editorial-modern" },
];

const DEFAULT_PAIRING: FontPairingKey = "geometric-tech";

/**
 * Resolve the active font pairing from env or planner spec. Resolution order:
 *   1. MOONSHIFT_FONT_PAIRING (per-run override, highest priority)
 *   2. NEXT_PUBLIC_FONT_PAIRING (build-baked override)
 *   3. NEXT_PUBLIC_FONT_PAIRING_AESTHETIC (auto-mapped from spec aesthetic)
 *   4. DEFAULT_PAIRING (geometric-tech)
 *
 * Returns the full FontPairing object, never throws — unknown values fall
 * back to the default with a console warning so misconfiguration is loud
 * but doesn't break the build.
 */
export function activeFontPairing(): FontPairing {
  const explicit =
    process.env.MOONSHIFT_FONT_PAIRING ??
    process.env.NEXT_PUBLIC_FONT_PAIRING;
  if (explicit) {
    const k = explicit.toLowerCase().trim() as FontPairingKey;
    if (FONT_PAIRING_KEYS.includes(k)) return FONT_PAIRINGS[k];
    console.warn(`[fonts] unknown FONT_PAIRING="${explicit}", using default`);
  }
  const aesthetic = process.env.NEXT_PUBLIC_FONT_PAIRING_AESTHETIC;
  if (aesthetic) {
    const lower = aesthetic.toLowerCase();
    for (const row of aestheticToPairing) {
      if (row.keywords.some((kw) => lower.includes(kw))) {
        return FONT_PAIRINGS[row.pairing];
      }
    }
  }
  return FONT_PAIRINGS[DEFAULT_PAIRING];
}

/**
 * Map a free-form aesthetic string to a pairing key. Pure function exposed
 * for the planner / orchestrator so the resolution logic is not duplicated.
 */
export function pairingForAesthetic(aesthetic: string | null | undefined): FontPairingKey {
  if (!aesthetic) return DEFAULT_PAIRING;
  const lower = aesthetic.toLowerCase();
  for (const row of aestheticToPairing) {
    if (row.keywords.some((kw) => lower.includes(kw))) return row.pairing;
  }
  return DEFAULT_PAIRING;
}
