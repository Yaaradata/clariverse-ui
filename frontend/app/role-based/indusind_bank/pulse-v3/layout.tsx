import type { Metadata } from "next";
import { JetBrains_Mono, Outfit } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";

import { THEME_BOOT, THEME_CSS } from "@/lib/indusind-v3/theme";

const HEADPHONES_ICON =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎧</text></svg>";

/** IndusInd pulse V3: the IndusInd V2 screens with the HDFC V4 (B11) changes. Never indexed. */
export const metadata: Metadata = {
  title: "LisN · IndusInd Bank",
  description:
    "Customer Pulse: what customers are saying, where it is heading and who needs to act.",
  icons: { icon: HEADPHONES_ICON },
  robots: { index: false, follow: false, nocache: true },
};

// Fonts are bundled at build time (next/font), so the demo runs offline from a local build.
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-outfit-local",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-mono-local",
  display: "swap",
});

/** The light and dark palettes, and the saved theme applied before first paint. */
export default function V3Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{THEME_CSS}</style>
      <script
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static boot script, no user input
        dangerouslySetInnerHTML={{ __html: THEME_BOOT }}
      />
      <div
        className={`${outfit.variable} ${mono.variable}`}
        style={
          {
            display: "contents",
            "--font": "var(--font-outfit-local), 'Outfit'",
            "--mono": "var(--font-mono-local), 'JetBrains Mono'",
          } as CSSProperties
        }
      >
        {children}
      </div>
    </>
  );
}
