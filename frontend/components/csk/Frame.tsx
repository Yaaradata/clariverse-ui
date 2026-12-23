"use client";

import {
  ArrowLeft,
  ListChecks,
  MessageCircleQuestion,
  Sunrise,
  Swords,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import type { Bundle } from "@/lib/csk/types";

import { CskProvider, useCsk } from "./state";
import { CSS } from "./styles";
import { BASE } from "./ui";

const NAV: [string, string, ReactNode][] = [
  [BASE, "Morning brief", <Sunrise key="a" size={18} />],
  [
    `${BASE}/signal/missing-role`,
    "Follow a question",
    <MessageCircleQuestion key="b" size={18} />,
  ],
  [`${BASE}/players`, "Player by player", <Users key="c" size={18} />],
  [`${BASE}/teams`, "CSK and the others", <Swords key="d" size={18} />],
  [`${BASE}/actions`, "Who does what", <ListChecks key="e" size={18} />],
];

function Shell({ children }: { children: ReactNode }) {
  const { b, theme, setTheme } = useCsk();
  const path = usePathname() ?? "";
  const on = (href: string) =>
    href.includes("/signal/") ? path.includes("/signal/") : path === href;
  return (
    <div className="csk" data-theme={theme}>
      <style>{CSS}</style>
      <aside className="rail">
        <div className="brand">
          <b>LiSN</b>
          <span>Chennai Super Kings</span>
        </div>
        <nav aria-label="Screens">
          {NAV.map(([href, label, icon]) => (
            <Link
              key={href}
              href={href}
              aria-current={on(href) ? "page" : undefined}
            >
              {icon}
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <Link href="/role-based/csk" className="back">
          <ArrowLeft size={18} />
          <span>Back to roles</span>
        </Link>
      </aside>
      <div className="shell">
        {b.state === "test" ? (
          <div className="testbar" role="alert">
            Test data. These are not real fan posts. Do not present.
          </div>
        ) : null}
        {b.state === "sample" ? (
          <div className="testbar smpbar" role="note">
            Sample fan data. Not real posts. Auction and match facts are public.
          </div>
        ) : null}
        <header className="top">
          <div>
            <b>Auction brief</b>
            <span>
              {b.fan
                ? `${b.state === "loaded" ? "Fan posts" : "Sample posts"} from 1 Dec to ${b.fan.cutoff}`
                : `Public facts to ${b.facts.asOf} · fan posts not loaded yet`}
            </span>
          </div>
          {/* biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset */}
          <div className="seg" role="group" aria-label="Theme">
            {(["light", "dark"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={theme === t}
                onClick={() => setTheme(t)}
              >
                {t === "light" ? "Light" : "Dark"}
              </button>
            ))}
          </div>
        </header>
        <main>{children}</main>
        <footer>
          LiSN by YaaraLabs. LiSN flags and recommends; people decide. Nothing
          is posted or sent.
        </footer>
      </div>
    </div>
  );
}

export function CskFrame({
  bundle,
  children,
}: {
  bundle: Bundle;
  children: ReactNode;
}) {
  return (
    <CskProvider bundle={bundle}>
      <Shell>{children}</Shell>
    </CskProvider>
  );
}
