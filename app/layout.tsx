import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import { activeFontPairing } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "PetBid",
  description: "Browse, bid on, and adopt pets from local shelters and owners in one polished marketplace.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Resolve once at render-time. The pairing is a static (build-baked)
  // decision, but reading via `activeFontPairing()` keeps the override
  // chain (env vars, planner aesthetic) honoured without bringing logic
  // into the layout itself.
  const fonts = activeFontPairing();
  // Bridge family-specific CSS vars (e.g. --font-inter, --font-space-grotesk)
  // exposed by next/font/local to ROLE-specific vars (--font-body /
  // --font-display / --font-mono) the rest of the app references through
  // Tailwind's font-body / font-display / font-mono utilities. This is
  // what makes a single `font-display` className resolve to whichever
  // family the active pairing assigned to the display role.
  const roleVars = {
    "--font-display": fonts.displayVar,
    "--font-body": fonts.bodyVar,
    "--font-mono": fonts.monoVar,
  } as CSSProperties;
  return (
    <html lang="en" className={fonts.className} style={roleVars}>
      <body className="font-body">{children}</body>
    </html>
  );
}
