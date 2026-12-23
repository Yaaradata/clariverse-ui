"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { use, useEffect } from "react";
import { useRouter } from "next/navigation";

import { SWEDBANK_DASHBOARD_THEME } from "@/lib/role-based-dashboard/swedbank-compliance-theme";
import { CSK_INDUSTRY_ID, CSK_ROLE_HREF } from "@/lib/role-based-dashboard/cskIndustry";
import { NATWEST_BANK_INDUSTRY_ID, NATWEST_ROLE_HREF } from "@/lib/role-based-dashboard/natwestBankIndustry";
import { SWEDBANK_BANK_INDUSTRY_ID, SWEDBANK_ROLE_HREF } from "@/lib/role-based-dashboard/swedbankBankIndustry";
import { HDFC_PULSE_ROLE_HREF } from "@/lib/role-based-dashboard/hdfcBankIndustry";
import {
  INDUSIND_BANK_INDUSTRY_ID,
  INDUSIND_PULSE_ROLE_HREF,
} from "@/lib/role-based-dashboard/indusindBankIndustry";
import {
  HDFC_BANK_INDUSTRY_ID,
  HDFC_HEAD_OF_CX_ROLE_ID,
  resolveIndustryAndRole,
} from "@/lib/role-based-dashboard/registry";
import {
  KIDDE_GLOBAL_INDUSTRY_ID,
  KIDDE_GLOBAL_PRESIDENT_ROLE_ID,
  KIDDE_GLOBAL_REGIONAL_GM_ROLE_ID,
} from "@/lib/role-based-dashboard/kiddeGlobalIndustry";
import {
  NEOGROUP_HEAD_CLIENT_EXPERIENCE_ROLE_ID,
  NEOGROUP_INDUSTRY_ID,
} from "@/lib/role-based-dashboard/neogroupIndustry";

const RoleDashboardView = dynamic(
  () => import("@/components/role-based-dashboard/RoleDashboardView").then((mod) => mod.RoleDashboardView),
  { loading: () => null }
);

/** Client-only: avoids Turbopack SSR/HMR swapping Neo ↔ Nuvama pulse copy. */
const NeoGroupClientExperienceDashboard = dynamic(
  () =>
    import("@/components/role-based-dashboard/neogroupClientExperienceDashboard").then(
      (m) => m.NeoGroupClientExperienceDashboard
    ),
  {
    ssr: false,
    loading: () => (
      <div style={{ minHeight: "100vh", backgroundColor: "#010101" }} />
    ),
  }
);

/** Client-only: recharts + URL demo flags mismatch SSR HTML otherwise. */
const KgsCommercialFireDashboard = dynamic(
  () =>
    import("@/components/role-based-dashboard/kgs/KgsCommercialFireDashboard").then(
      (m) => m.KgsCommercialFireDashboard
    ),
  {
    ssr: false,
    loading: () => (
      <div style={{ minHeight: "100vh", backgroundColor: "#010101" }} />
    ),
  }
);

/** Client-only KGS v2 — Regional GM Asia ex China. */
const KgsAsiaRegionalDashboard = dynamic(
  () =>
    import("@/components/role-based-dashboard/kgs-v2/KgsAsiaRegionalDashboard").then(
      (m) => m.KgsAsiaRegionalDashboard
    ),
  {
    ssr: false,
    loading: () => (
      <div style={{ minHeight: "100vh", backgroundColor: "#010101" }} />
    ),
  }
);

const accent = "#5332FF";
const textSec = "#e8e9e9";

type PageProps = {
  params: Promise<{ industryId: string; roleId: string }>;
};

function resolveParam(value: string | string[] | undefined): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

export default function RoleBasedRoleDashboardPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const industryId = resolveParam(resolvedParams.industryId);
  const roleId = resolveParam(resolvedParams.roleId);

  // Legacy HDFC contact route → dedicated Head of CX role
  const isLegacyHdfcContact =
    industryId === HDFC_BANK_INDUSTRY_ID && roleId === "head_contact";

  // Placeholder Kidde Head of CX → President, Global Commercial Fire
  const isLegacyKiddeHeadCx =
    industryId === KIDDE_GLOBAL_INDUSTRY_ID && roleId === "head_cx";

  const normalizedRoleId = isLegacyHdfcContact
    ? HDFC_HEAD_OF_CX_ROLE_ID
    : isLegacyKiddeHeadCx
      ? KIDDE_GLOBAL_PRESIDENT_ROLE_ID
      : industryId === "credit_cards" && roleId === "head_cards_v3"
        ? "head_cards"
        : industryId === "ecommerce" &&
            (roleId === "head_cx_retail_v2" || roleId === "head_cx_retail_v3")
          ? "head_cx_retail"
          : roleId;

  const pulseHref =
    industryId === HDFC_BANK_INDUSTRY_ID
      ? HDFC_PULSE_ROLE_HREF[roleId]
      : industryId === INDUSIND_BANK_INDUSTRY_ID
        ? INDUSIND_PULSE_ROLE_HREF[roleId]
        : industryId === NATWEST_BANK_INDUSTRY_ID
          ? NATWEST_ROLE_HREF[roleId]
          : industryId === SWEDBANK_BANK_INDUSTRY_ID
            ? SWEDBANK_ROLE_HREF[roleId]
            : industryId === CSK_INDUSTRY_ID
              ? CSK_ROLE_HREF[roleId]
              : undefined;

  useEffect(() => {
    if (pulseHref) {
      router.replace(pulseHref);
      return;
    }
    if (industryId === HDFC_BANK_INDUSTRY_ID && roleId === "head_contact") {
      router.replace(
        `/role-based/${HDFC_BANK_INDUSTRY_ID}/${HDFC_HEAD_OF_CX_ROLE_ID}`,
      );
      return;
    }
    if (isLegacyKiddeHeadCx) {
      router.replace(
        `/role-based/${KIDDE_GLOBAL_INDUSTRY_ID}/${KIDDE_GLOBAL_PRESIDENT_ROLE_ID}`,
      );
      return;
    }
    if (industryId === "credit_cards" && roleId === "head_cards_v3") {
      router.replace(`/role-based/credit_cards/head_cards`);
    }
    if (
      industryId === "ecommerce" &&
      (roleId === "head_cx_retail_v2" || roleId === "head_cx_retail_v3")
    ) {
      router.replace(`/role-based/ecommerce/head_cx_retail`);
    }
  }, [industryId, roleId, router, pulseHref, isLegacyKiddeHeadCx]);

  if (!industryId || !roleId || pulseHref) {
    return (
      <div style={{ padding: "60px 40px", maxWidth: 560, margin: "0 auto", minHeight: "100vh", backgroundColor: "#010101" }} />
    );
  }

  const resolved = resolveIndustryAndRole(industryId, normalizedRoleId);

  if (!resolved) {
    return (
      <div style={{ padding: "60px 40px", maxWidth: 560, margin: "0 auto", minHeight: "100vh", backgroundColor: "#010101" }}>
        <p style={{ color: textSec, marginBottom: 20, lineHeight: 1.55, fontSize: 16 }}>
          No dashboard for industry &quot;{industryId}&quot; and role &quot;{roleId}&quot;.
        </p>
        <Link href="/role-based" style={{ color: accent, marginRight: 16, fontSize: 15 }}>
          All industries
        </Link>
        {industryId ? (
          <Link href={`/role-based/${industryId}`} style={{ color: accent, fontSize: 15 }}>
            Roles in this industry
          </Link>
        ) : null}
      </div>
    );
  }

  const { industry, role } = resolved;
  const onExit = () => router.push(`/role-based/${industry.id}`);

  // Bypass RoleDashboardView so nuvamapage never enters this route's module graph.
  if (
    industry.id === NEOGROUP_INDUSTRY_ID &&
    role.id === NEOGROUP_HEAD_CLIENT_EXPERIENCE_ROLE_ID
  ) {
    return (
      <NeoGroupClientExperienceDashboard
        onExit={onExit}
        firmName="Neogroup"
      />
    );
  }

  // Client-only KGS shell — same pattern as Neo; avoids recharts SSR hydration mismatch.
  if (
    industry.id === KIDDE_GLOBAL_INDUSTRY_ID &&
    role.id === KIDDE_GLOBAL_PRESIDENT_ROLE_ID
  ) {
    return <KgsCommercialFireDashboard onExit={onExit} />;
  }

  if (
    industry.id === KIDDE_GLOBAL_INDUSTRY_ID &&
    role.id === KIDDE_GLOBAL_REGIONAL_GM_ROLE_ID
  ) {
    return <KgsAsiaRegionalDashboard onExit={onExit} />;
  }

  return (
    <RoleDashboardView
      industry={industry}
      role={role}
      theme={SWEDBANK_DASHBOARD_THEME}
      unifiedNavigation={industry.id !== "fastag"}
      onExit={onExit}
    />
  );
}
