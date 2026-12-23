/** Chennai Super Kings industry: isolated from registry.tsx to avoid circular imports. */
export const CSK_INDUSTRY_ID = "csk" as const;

/** One role: the auction brief for marketing and digital, opening /csk-pulse. */
export const CSK_AUCTION_ROLE_ID = "csk_marketing_digital" as const;

export const CSK_ROLE_HREF: Record<string, string> = {
  [CSK_AUCTION_ROLE_ID]: "/csk-pulse",
};
