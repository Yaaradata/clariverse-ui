"use client";

import {
  Activity,
  ArrowLeft,
  BookOpen,
  CreditCard,
  Headphones,
  Inbox,
  LayoutDashboard,
  Moon,
  Sun,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useState } from "react";
import { rangeLabel } from "@/lib/hdfc-v5/format";
import type { PeriodsFile } from "@/lib/hdfc-v5/periods";
import { THEME_KEY, type ThemeName } from "@/lib/hdfc-v5/theme";
import type { AskFile, Evidence, Meta, View } from "@/lib/hdfc-v5/types";
import { AskBar } from "./AskBar";
import { HeaderPeriodFilter } from "./Pulse";
import { C, tint } from "./primitives";

export type ShellProps = {
  meta: Meta;
  ask: AskFile;
  askEvidence: Record<
    string,
    Pick<Evidence, "id" | "summary" | "place" | "created_at" | "themes">
  >;
  title: string;
  subtitle?: string;
  view?: View;
  drill?: boolean;
  /** When set, the period filter sits in the header, top right. */
  periods?: PeriodsFile;
  /** Where the user is, kept on screen in the sticky header while scrolling (e.g. "Cards · Business view"). */
  context?: string;
  /**
   * Drill-down and customer pages show the kept sample rows themselves, not bank-scale totals: they say so with a
   * small label. The number is how many rows the sample holds.
   */
  sampleRows?: number;
  children: ReactNode;
};

export function withFrom(href: string, from: View): string {
  return `${href}${href.includes("?") ? "&" : "?"}from=${from}`;
}

export function useFrom(fallback: View = "mds-office"): View {
  const sp = useSearchParams();
  const f = sp?.get("from");
  return f === "head-cx" || f === "mds-office" ? f : fallback;
}

function Nav({ view, collapsed }: { view: View; collapsed: boolean }) {
  const pathname = usePathname() ?? "";
  const items = [
    {
      href: "/hdfc-pulse/v5/mds-office",
      label: "MD's office / Head of CX",
      icon: Activity,
      exec: true,
    },
    {
      href: "/hdfc-pulse/v5/business/cards",
      label: "Cards: business view",
      icon: CreditCard,
    },
    {
      href: withFrom("/hdfc-pulse/v5/action-queue", view),
      label: "Action queue: escalation emails",
      icon: Inbox,
    },
    {
      href: "/hdfc-pulse/v5/my-view",
      label: "My view: pinned answers",
      icon: LayoutDashboard,
    },
    {
      href: "/hdfc-pulse/v5/service-delivery",
      label: "Service delivery: detail",
      icon: Wrench,
    },
    {
      href: "/hdfc-pulse/v5/glossary",
      label: "Glossary",
      icon: BookOpen,
    },
  ];
  return (
    <nav
      aria-label="LiSN screens"
      style={{ display: "flex", flexDirection: "column", gap: 4 }}
    >
      {items.map((it) => {
        const active = pathname === it.href.split("?")[0];
        const Icon = it.icon;
        return (
          <Link
            key={it.href}
            href={it.href}
            title={it.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: collapsed ? "10px 8px" : "9px 10px",
              justifyContent: collapsed ? "center" : "flex-start",
              borderRadius: 8,
              textDecoration: "none",
              color: active ? C.text : C.textSec,
              background: active ? C.brandSoft : "transparent",
              borderLeft: active
                ? `3px solid ${C.brand}`
                : "3px solid transparent",
              fontSize: 14,
              fontWeight: active ? 700 : 500,
              lineHeight: 1.3,
            }}
          >
            <Icon
              size={16}
              color={active ? C.brandInk : C.textMut}
              style={{ flexShrink: 0 }}
            />
            {collapsed ? null : <span>{it.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

/** Light / dark switch. The theme lives on <html data-lisn-theme> (set before first paint by the V2 layout). */
function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeName>("dark");
  useEffect(() => {
    // The saved choice wins on every page: re-apply it on mount and whenever something else rewrites
    // <html> (another dashboard's theme switcher, a hard reload, hydration), so moving between views
    // never drops a light theme back to dark.
    const html = document.documentElement;
    const saved = (): ThemeName | null => {
      try {
        const t = localStorage.getItem(THEME_KEY);
        return t === "light" || t === "dark" ? t : null;
      } catch {
        return null;
      }
    };
    const apply = () => {
      const t = saved();
      if (t && html.getAttribute("data-lisn-theme") !== t)
        html.setAttribute("data-lisn-theme", t);
      setTheme(
        html.getAttribute("data-lisn-theme") === "light" ? "light" : "dark",
      );
    };
    apply();
    const obs = new MutationObserver(apply);
    obs.observe(html, {
      attributes: true,
      attributeFilter: ["data-lisn-theme"],
    });
    return () => obs.disconnect();
  }, []);
  const next: ThemeName = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      data-testid="theme-toggle"
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      onClick={() => {
        document.documentElement.setAttribute("data-lisn-theme", next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          // private mode: the switch still applies for this visit
        }
        setTheme(next);
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: C.cardAlt,
        border: `1px solid ${C.borderLight}`,
        color: C.text,
        borderRadius: 999,
        padding: "5px 12px",
        fontSize: 14,
        cursor: "pointer",
      }}
    >
      {theme === "dark" ? (
        <Sun size={14} color={C.amber} />
      ) : (
        <Moon size={14} color={C.brandInk} />
      )}
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}

/** The last in-app page the exec was on, so Back returns there even in a fresh tab (sessionStorage is per tab). */
const PREV_KEY = "lisn-v4-prev";
const CUR_KEY = "lisn-v4-cur";

function readStore(k: string): string | null {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
}

/** Remember the page before this one: on every route change the current path becomes the previous one. */
function useTrackPrevious() {
  const pathname = usePathname() ?? "";
  const sp = useSearchParams();
  const qs = sp?.toString();
  useEffect(() => {
    const here = qs ? `${pathname}?${qs}` : pathname;
    const cur = readStore(CUR_KEY);
    if (cur === here) return;
    try {
      if (cur) sessionStorage.setItem(PREV_KEY, cur);
      sessionStorage.setItem(CUR_KEY, here);
    } catch {
      // storage blocked: Back falls back to the browser history
    }
  }, [pathname, qs]);
}

/** Parent page by route, for a page opened directly: a customer goes back to the list, a signal to the market view. */
function parentOf(pathname: string, from: View): string {
  const base = "/hdfc-pulse/v5";
  if (pathname.startsWith(`${base}/customer/`))
    return `${base}/priority?from=${from}`;
  if (pathname.startsWith(`${base}/signal/`))
    return `${base}/market?from=${from}`;
  return `${base}/${from}`;
}

function BackButton({ from }: { from: View }) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  return (
    <button
      type="button"
      data-testid="back"
      onClick={() => {
        const prev = readStore(PREV_KEY);
        const inApp =
          prev?.startsWith("/hdfc-pulse/v5") && prev.split("?")[0] !== pathname;
        // In-app history: step back to the page the exec came from (market, priority, a module...).
        if (inApp && window.history.length > 1) router.back();
        else if (inApp && prev) router.push(prev);
        else router.push(parentOf(pathname, from));
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: C.cardAlt,
        border: `1px solid ${C.borderLight}`,
        color: C.textSec,
        borderRadius: 8,
        padding: "6px 12px",
        fontSize: 14,
        cursor: "pointer",
      }}
    >
      <ArrowLeft size={14} /> Back
    </button>
  );
}

/** B11 item 7: views by login. Each role opens its own view; the senior views keep the summary, detail one click away. */
const ROLES = [
  { href: "/hdfc-pulse/v5/mds-office", label: "MD's office" },
  { href: "/hdfc-pulse/v5/head-cx", label: "Head of CX" },
  { href: "/hdfc-pulse/v5/business/cards", label: "Business head (Cards)" },
  { href: "/hdfc-pulse/v5/service-delivery", label: "Service-delivery head" },
];

function RoleSwitch() {
  const pathname = usePathname() ?? "";
  const sp = useSearchParams();
  const period = sp?.get("period");
  return (
    <nav
      aria-label="Role"
      data-testid="role-switch"
      style={{
        display: "inline-flex",
        background: C.cardAlt,
        border: `1px solid ${C.borderLight}`,
        borderRadius: 10,
        padding: 3,
        gap: 2,
        flexWrap: "wrap",
      }}
    >
      {ROLES.map((r) => {
        const on = pathname === r.href;
        return (
          <Link
            key={r.href}
            href={period ? `${r.href}?period=${period}` : r.href}
            scroll={false}
            aria-current={on ? "page" : undefined}
            style={{
              padding: "4px 10px",
              borderRadius: 7,
              fontSize: 13,
              fontWeight: on ? 700 : 500,
              color: on ? "#fff" : C.textSec,
              background: on ? C.brand : "transparent",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            {r.label}
          </Link>
        );
      })}
    </nav>
  );
}

function ShellInner({
  meta,
  ask,
  title,
  subtitle,
  view,
  drill,
  periods,
  context,
  sampleRows,
  children,
}: ShellProps) {
  const from = useFrom(view ?? "mds-office");
  const current: View = view ?? from;
  const [askOpen, setAskOpen] = useState(false);
  const [navHover, setNavHover] = useState(false);
  const pathname = usePathname() ?? "";
  useTrackPrevious();
  // The action queue lists its own 20 emails; a sample-size chip there would contradict it.
  const showSample = Boolean(sampleRows) && !pathname.endsWith("/action-queue");

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        color: C.text,
        fontFamily: "var(--font), system-ui, sans-serif",
      }}
    >
      <div
        className="lisn-layout"
        style={{ display: "flex", minHeight: "100vh" }}
      >
        {/* B11 item 9: the sidebar opens over the page instead of pushing it, so nothing jumps on a screen-share. */}
        <div
          className="lisn-sidebar-slot"
          style={{ width: 72, flexShrink: 0, zIndex: 20 }}
        >
          <aside
            className="lisn-sidebar"
            onMouseEnter={() => setNavHover(true)}
            onMouseLeave={() => setNavHover(false)}
            style={{
              width: navHover ? 280 : 72,
              transition: "width 0.2s ease",
              flexShrink: 0,
              borderRight: `1px solid ${C.border}`,
              background: C.surface,
              padding: "14px 8px",
              position: "sticky",
              top: 0,
              height: "100vh",
              overflow: "hidden",
              flexDirection: "column",
              gap: 14,
              zIndex: 20,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 6px",
                justifyContent: navHover ? "flex-start" : "center",
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: C.brandSoft,
                  border: `1px solid ${tint(C.brand, 0.33)}`,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <Headphones size={17} color={C.brandInk} />
              </div>
              {navHover ? (
                <div>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: 15,
                      letterSpacing: "0.02em",
                    }}
                  >
                    LiSN
                  </div>
                  <div style={{ fontSize: 12, color: C.textMut }}>
                    Customer Pulse · HDFC Bank
                  </div>
                </div>
              ) : null}
            </div>
            <Nav view={current} collapsed={!navHover} />
            <div style={{ marginTop: "auto" }}>
              {/* Back to the HDFC role page (user, 9 Dec); Ask LiSN stays in the header. */}
              <Link
                href="/role-based/hdfc"
                data-testid="back-to-roles"
                title="Back to roles"
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: navHover ? "flex-start" : "center",
                  gap: 10,
                  background: C.cardAlt,
                  border: `1px solid ${C.borderLight}`,
                  color: C.text,
                  borderRadius: 8,
                  padding: "10px",
                  fontSize: 14,
                  textDecoration: "none",
                  boxSizing: "border-box",
                }}
              >
                <ArrowLeft size={16} color={C.brandInk} />
                {navHover ? "Back to roles" : null}
              </Link>
            </div>
          </aside>
        </div>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* On a phone the header scrolls away instead of holding a fifth of the screen (review finding #44). */}
          <style>
            {
              "@media (max-width: 640px) { .lisn-header { position: static !important; } }"
            }
          </style>
          <header
            className="lisn-header"
            style={{
              position: "sticky",
              top: 0,
              zIndex: 10,
              background: C.header,
              backdropFilter: "blur(6px)",
              borderBottom: `1px solid ${C.border}`,
              padding: "10px 20px",
              display: "flex",
              alignItems: "center",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                fontSize: 14,
                color: C.textSec,
                lineHeight: 1.4,
                flex: "1 1 360px",
                minWidth: 0,
              }}
            >
              {context ? (
                <strong
                  data-testid="context"
                  style={{
                    color: C.text,
                    background: tint(C.brand, 0.14),
                    border: `1px solid ${tint(C.brand, 0.4)}`,
                    borderRadius: 8,
                    padding: "3px 10px",
                    marginRight: 10,
                    fontSize: 14.5,
                    whiteSpace: "nowrap",
                  }}
                >
                  {context}
                </strong>
              ) : null}
              <strong style={{ color: C.text }}>HDFC Bank</strong> · Customer
              Pulse · {meta.brief_label}, {meta.brief_time}
            </div>
            <RoleSwitch />
            {periods ? <HeaderPeriodFilter file={periods} /> : null}
            <ThemeToggle />
            <div style={{ flexBasis: "100%" }}>
              <AskBar
                ask={ask}
                periods={periods}
                open={askOpen}
                setOpen={setAskOpen}
              />
            </div>
          </header>

          <main
            style={{
              padding: "18px 20px 28px",
              maxWidth: 1760,
              width: "100%",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                flexWrap: "wrap",
              }}
            >
              {drill ? <BackButton from={from} /> : null}
              <div style={{ minWidth: 0 }}>
                <h1
                  style={{
                    fontSize: 26,
                    fontWeight: 750,
                    margin: 0,
                    letterSpacing: "-0.01em",
                    lineHeight: 1.2,
                  }}
                >
                  {title}
                </h1>
                {showSample && sampleRows ? (
                  <span
                    data-testid="sample-rows"
                    title={`Sample rows: ${sampleRows.toLocaleString("en-IN")} kept for drill-down. This page lists those rows, so its counts are of the sample, not bank-scale totals; the MD and Cards views show the bank-scale figures.`}
                    style={{
                      display: "inline-block",
                      marginTop: 6,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: C.textSec,
                      border: `1px dashed ${C.borderLight}`,
                      borderRadius: 999,
                      padding: "1px 10px",
                    }}
                  >
                    Sample: {sampleRows.toLocaleString("en-IN")} rows
                  </span>
                ) : null}
                {subtitle ? (
                  <div
                    style={{ fontSize: 14.5, color: C.textMut, marginTop: 4 }}
                  >
                    {subtitle}
                  </div>
                ) : null}
              </div>
            </div>
            {children}
            <footer
              style={{
                fontSize: 12.5,
                color: C.textDim,
                borderTop: `1px solid ${C.border}`,
                paddingTop: 12,
                lineHeight: 1.6,
              }}
            >
              {meta.scope_note} Window{" "}
              {rangeLabel(meta.window.start, meta.window.end)}. Every action is
              a recommendation routed to its owner; LiSN does not execute,
              authorise or decide. Runs inside the bank, on the bank&apos;s
              approved models.
            </footer>
          </main>
        </div>
      </div>
      <style>{`
        .lisn-sidebar { display: flex; }
        /* Four list cards on one row at any laptop or desktop zoom (2 Dec: 1920 at 150% is 1,280px wide);
           two per row only on a narrow window, one on a phone. */
        :root { --lisn-four: repeat(4, minmax(0, 1fr)); }
        @media (max-width: 1100px) { :root { --lisn-four: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 600px) { :root { --lisn-four: minmax(0, 1fr); } }
        @media (max-width: 720px) {
          .lisn-sidebar, .lisn-sidebar-slot { display: none !important; }
        }
      `}</style>
    </div>
  );
}

export function Shell(props: ShellProps) {
  return (
    <div className="lisn-v2" style={{ background: C.bg, color: C.text }}>
      <Suspense
        fallback={<div style={{ minHeight: "100vh", background: C.bg }} />}
      >
        <ShellInner {...props} />
      </Suspense>
    </div>
  );
}
