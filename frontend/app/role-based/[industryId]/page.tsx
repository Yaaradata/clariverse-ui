"use client";

import Link from "next/link";
import { use } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";

import { useRoleBasedUi } from "@/components/role-based-dashboard/RoleBasedChrome";
import { CSK_ROLE_HREF } from "@/lib/role-based-dashboard/cskIndustry";
import { NATWEST_ROLE_HREF } from "@/lib/role-based-dashboard/natwestBankIndustry";
import { SWEDBANK_ROLE_HREF } from "@/lib/role-based-dashboard/swedbankBankIndustry";
import { HDFC_PULSE_ROLE_HREF, HDFC_PULSE_VERSIONS } from "@/lib/role-based-dashboard/hdfcBankIndustry";
import { INDUSIND_PULSE_ROLE_HREF } from "@/lib/role-based-dashboard/indusindBankIndustry";
import { getIndustryById, roleDisplayName } from "@/lib/role-based-dashboard/registry";

const accent = "#5332FF";

type PageProps = {
  params: Promise<{ industryId: string }>;
};

function resolveParam(value: string | string[] | undefined): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

export default function RoleBasedIndustryRolesPage({ params }: PageProps) {
  const { isDarkMode } = useRoleBasedUi();
  const resolvedParams = use(params);
  const industryId = resolveParam(resolvedParams.industryId);
  const industry = getIndustryById(industryId);

  const prefetchFastagRole = industryId === "fastag";

  const pageBg = isDarkMode ? "#010101" : "#F5F5F5";
  const cardBg = isDarkMode ? "#1a1a1a" : "#FAFAFA";
  const border = isDarkMode ? "#2a2a2a" : "#D6D9D8";
  const text = isDarkMode ? "#ffffff" : "#1a1a1a";
  const textSec = isDarkMode ? "#e8e9e9" : "#4b5563";
  const textMut = isDarkMode ? "#b9b9ba" : "#6b7280";

  if (!industryId) {
    return (
      <div
        className="container mx-auto px-6 py-10"
        style={{ maxWidth: 1000, backgroundColor: pageBg, minHeight: "calc(100vh - 140px)" }}
      />
    );
  }

  if (!industry) {
    return (
      <div className="container mx-auto px-6 py-16" style={{ backgroundColor: pageBg, minHeight: "calc(100vh - 140px)" }}>
        <p style={{ color: textSec, marginBottom: 20, fontSize: 16, lineHeight: 1.5 }}>Unknown industry &quot;{industryId}&quot;.</p>
        <Link href="/role-based" style={{ color: accent, marginRight: 16, fontSize: 15 }}>
          All industries
        </Link>
      </div>
    );
  }

  const IndIcon = industry.icon;

  return (
    <div
      className="container mx-auto px-6 py-10"
      style={{ maxWidth: 1000, backgroundColor: pageBg, minHeight: "calc(100vh - 140px)" }}
    >
      <Link
        href="/role-based"
        style={{
          background: "none",
          border: "none",
          color: textMut,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 15,
          marginBottom: 28,
          textDecoration: "none",
          width: "fit-content",
        }}
      >
        <ArrowLeft size={16} /> Back to industries
      </Link>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 36 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: `${accent}18`,
            border: `1px solid ${accent}30`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <IndIcon size={24} color={accent} />
        </div>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 800, color: text, margin: 0 }}>{industry.name}</h1>
          <p style={{ fontSize: 15, color: textMut, margin: "4px 0 0" }}>Select your role</p>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 14 }}>
        {industry.roles
          .filter((role) => !("unlisted" in role && role.unlisted))
          .map((role) => {
          const Icon = role.icon;
          const roleHref =
            HDFC_PULSE_ROLE_HREF[role.id] ??
            INDUSIND_PULSE_ROLE_HREF[role.id] ??
            NATWEST_ROLE_HREF[role.id] ??
            SWEDBANK_ROLE_HREF[role.id] ??
            CSK_ROLE_HREF[role.id] ??
            `/role-based/${industry.id}/${role.id}`;
          const isNetworkHealth = industry.id === "ecommerce" && role.id === "network_health";
          const cardStyle = {
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: 14,
            padding: "20px 22px",
            cursor: "pointer",
            transition: "all 0.2s",
            display: "flex",
            gap: 16,
            alignItems: "center",
            textDecoration: "none",
            color: "inherit",
          } as const;

          const cardBody = (
            <>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  background: `${accent}14`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon size={20} color={accent} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: text, marginBottom: 4 }}>{roleDisplayName(role)}</div>
                <div style={{ fontSize: 15, color: textSec, lineHeight: 1.55 }}>{role.sub}</div>
              </div>
              <ChevronRight size={18} color={textMut} />
            </>
          );

          const versions = HDFC_PULSE_VERSIONS[role.id];
          if (versions) {
            const tabBase = {
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.04em",
              textTransform: "uppercase" as const,
              padding: "4px 10px",
              borderRadius: 6,
              textDecoration: "none",
              lineHeight: 1,
            };
            return (
              <div
                key={role.id}
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 14,
                  padding: "14px 14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <Link href={versions[0].href} style={{ ...cardStyle, padding: "6px 8px", border: "none", background: "transparent" }}>
                  {cardBody}
                </Link>
                <div
                  data-testid="lisn-versions"
                  aria-label="LisN version"
                  style={{
                    display: "flex",
                    gap: 2,
                    alignSelf: "flex-end",
                    background: isDarkMode ? "#010101" : "#F5F5F5",
                    border: `1px solid ${border}`,
                    borderRadius: 8,
                    padding: 3,
                  }}
                >
                  {versions.map((v, i) => (
                    <Link
                      key={v.href}
                      href={v.href}
                      title={v.title}
                      style={{
                        ...tabBase,
                        background: i === 0 ? accent : "transparent",
                        color: i === 0 ? "#ffffff" : textMut,
                      }}
                    >
                      {v.label}
                    </Link>
                  ))}
                </div>
              </div>
            );
          }

          if (isNetworkHealth) {
            const tabBase = {
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.04em",
              textTransform: "uppercase" as const,
              padding: "4px 10px",
              borderRadius: 6,
              textDecoration: "none",
              lineHeight: 1,
            };
            return (
              <div
                key={role.id}
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: 14,
                  padding: "14px 14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <Link
                  href={roleHref}
                  prefetch={prefetchFastagRole}
                  style={{
                    ...cardStyle,
                    padding: "6px 8px",
                    border: "none",
                    background: "transparent",
                  }}
                >
                  {cardBody}
                </Link>
                <div
                  role="tablist"
                  aria-label="Network Health version"
                  style={{
                    display: "flex",
                    gap: 2,
                    alignSelf: "flex-end",
                    background: isDarkMode ? "#010101" : "#F5F5F5",
                    border: `1px solid ${border}`,
                    borderRadius: 8,
                    padding: 3,
                  }}
                >
                  <Link
                    href={roleHref}
                    role="tab"
                    aria-selected="true"
                    style={{ ...tabBase, background: accent, color: "#ffffff" }}
                  >
                    v1
                  </Link>
                  <Link
                    href={`${roleHref}?v=2`}
                    role="tab"
                    aria-selected="false"
                    style={{ ...tabBase, background: "transparent", color: textMut }}
                  >
                    v2
                  </Link>
                </div>
              </div>
            );
          }

          return (
            <Link
              key={role.id}
              href={roleHref}
              prefetch={prefetchFastagRole}
              onMouseEnter={() => {
                if (prefetchFastagRole) {
                  void import("@/components/role-based-dashboard/FastagIntelligenceDashboard");
                }
              }}
              style={cardStyle}
            >
              {cardBody}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
