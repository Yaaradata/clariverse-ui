/** NatWest Group industry on the role-based landing page — isolated from registry.tsx to avoid circular imports. */
export const NATWEST_BANK_INDUSTRY_ID = "natwest_bank" as const;

/** The one role: Head of Customer Experience, opening the NatWest customer pulse (app/natwest-pulse/v1). */
export const NATWEST_HEAD_CX_ROLE_ID = "natwest_head_cx" as const;

/** v3 (docs/spec, 27 Nov): the Group Executive brief, opening /signal-brief. */
export const NATWEST_GROUP_EXEC_ROLE_ID = "natwest_group_exec" as const;

/** v4 (fixes for 8 Dec): the Group Executive demo, opening /signal-brief-v4. v3 above stays as a fallback. */
export const NATWEST_GROUP_EXEC_V4_ROLE_ID = "natwest_group_exec_v4" as const;

/** NW-D104: the Chief Customer Officer, opening /natwest-pulse/v1/cco (Head of CX skin, its own instruments). */
export const NATWEST_CCO_ROLE_ID = "natwest_cco" as const;

export const NATWEST_ROLE_HREF: Record<string, string> = {
  [NATWEST_HEAD_CX_ROLE_ID]: "/natwest-pulse/v1/mds-office",
  [NATWEST_CCO_ROLE_ID]: "/natwest-pulse/v1/cco",
  [NATWEST_GROUP_EXEC_ROLE_ID]: "/signal-brief",
  [NATWEST_GROUP_EXEC_V4_ROLE_ID]: "/signal-brief-v4",
};

/** The group's name as shown: header text only, no logo, no brand colour. */
export const NATWEST_BANK_NAME = "NatWest" as const;

export const NATWEST_ROLE_COPY = [
  {
    id: NATWEST_HEAD_CX_ROLE_ID,
    name: "Head of Customer Experience",
    sub: "Customer pulse across channels · Cora leakage · Ombudsman watch · Consumer Duty outcomes",
  },
  {
    id: NATWEST_CCO_ROLE_ID,
    name: "Chief Customer Officer",
    sub: "What to decide this week · Consumer Duty outcomes by group · where we stand against peers · Ombudsman exposure · cost of failure demand · Ask LisN.",
  },
  {
    id: NATWEST_GROUP_EXEC_ROLE_ID,
    name: "Group Executive",
    sub: "One-minute brief · Promises across brands · Retail Banking · Cards · Ask LisN",
  },
  {
    id: NATWEST_GROUP_EXEC_V4_ROLE_ID,
    name: "Group Executive (v4)",
    sub: "One-minute brief · Needs you · Promises across brands · Retail Banking · Cards · Ask LiSN",
  },
] as const;
