"use client";

import {
  Activity,
  ArrowLeft,
  Clock,
  FileWarning,
  Headphones,
  LayoutGrid,
  ListChecks,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";

import { V3_CSS } from "@/components/natwest-v4/styles";
import { YaaraMark } from "@/components/natwest-v4/ui";
import type { Bundle } from "@/lib/natwest-bb/types";

import { AskBar } from "./Ask";
import { BBProvider, useBB } from "./state";
import { BB_CSS } from "./styles";

export const BASE = "/signal-brief-bb";

const NAV: [string, string, ReactNode][] = [
  [BASE, "Business Banking brief", <Activity key="a" size={16} />],
  [
    `${BASE}/pattern/a`,
    "Mettle applicants waiting",
    <Clock key="c" size={16} />,
  ],
  [
    `${BASE}/pattern/b`,
    "Profile review, then restricted",
    <FileWarning key="f" size={16} />,
  ],
  [`${BASE}/register`, "Patterns register", <ListChecks key="l" size={16} />],
  [`${BASE}/more`, "More views we can build", <LayoutGrid key="m" size={16} />],
];

/** The V4 rail: 72px of icons, 280px with labels on hover; "Back to roles" at the foot. */
function Rail() {
  const path = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  return (
    <aside
      className={`rail${open ? " open" : ""}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <div className="rail-brand">
        <span className="rail-logo">
          <Headphones size={17} />
        </span>
        {open ? (
          <div>
            <div className="rail-name">LiSN</div>
            <div className="rail-sub">NatWest Business Banking</div>
          </div>
        ) : null}
      </div>
      <nav aria-label="LiSN screens" className="rail-nav">
        {NAV.map(([href, label, icon]) => (
          <Link
            key={href}
            href={href}
            title={label}
            aria-label={label}
            aria-current={path === href ? "page" : undefined}
          >
            {icon}
            {open ? <span>{label}</span> : null}
          </Link>
        ))}
      </nav>
      <Link
        href="/role-based/natwest_bank"
        className="rail-back"
        data-testid="back-to-roles"
        title="Back to roles"
        aria-label="Back to roles"
      >
        <ArrowLeft size={16} />
        {open ? <span>Back to roles</span> : null}
      </Link>
    </aside>
  );
}

function Header() {
  const { b, period, setPeriod, theme, setTheme } = useBB();
  return (
    <header className="hdr">
      <div className="wrap hdr-in">
        <div className="hdr-l">
          <Link href={BASE} style={{ textDecoration: "none" }}>
            {b.meta.headerLeft}
          </Link>
          <span className="maker">
            <YaaraMark size={20} />
            {b.meta.maker}
          </span>
        </div>
        <div className="hdr-c">
          {b.meta.headerCentre}{" "}
          <span className="hdr-date">· {b.meta.dateLabel}</span>
        </div>
        <div className="hdr-r">
          {/* biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset */}
          <div className="seg" role="group" aria-label="Period">
            {b.meta.periods.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={period === p.id}
                onClick={() => setPeriod(p.id)}
              >
                {p.label}
              </button>
            ))}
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
        </div>
      </div>
      <div className="wrap askbar">
        <AskBar />
      </div>
    </header>
  );
}

function Themed({ children }: { children: ReactNode }) {
  const { b, theme } = useBB();
  return (
    <div className="v3" data-theme={theme}>
      <style>{V3_CSS + BB_CSS}</style>
      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="v3-area-cyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <div className="layout">
        <Rail />
        <div className="shell">
          <div className="banner">{b.meta.banner}</div>
          <Header />
          <main>
            <div className="wrap">{children}</div>
          </main>
          <footer className="foot">
            <div className="wrap foot-in">
              <span className="maker-line">
                <YaaraMark size={16} />
                LiSN by YaaraLabs
              </span>
              <p>{b.meta.footer}</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export function BBFrame({
  bundle,
  children,
}: {
  bundle: Bundle;
  children: ReactNode;
}) {
  return (
    <BBProvider bundle={bundle}>
      <Themed>{children}</Themed>
    </BBProvider>
  );
}
