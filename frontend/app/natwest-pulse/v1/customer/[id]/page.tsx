import { notFound } from "next/navigation";

import { CustomerTrail } from "@/components/natwest-pulse/PriorityView";
import { Shell } from "@/components/natwest-pulse/Shell";
import { loadBundle, loadCco } from "@/lib/natwest-pulse/load";
import { shellProps } from "@/lib/natwest-pulse/shellProps";
import { sliceBundle } from "@/lib/natwest-pulse/slice";

export const dynamicParams = false;

/** NW-D119: the fictional personas, plus every masked ref the Chief Customer Officer page lists. */
function customers() {
  const b = loadBundle();
  const own = new Set(b.v3.personas.map((p) => p.masked_id));
  return [
    ...b.v3.personas,
    ...loadCco().trails.filter((t) => !own.has(t.masked_id)),
  ];
}

export function generateStaticParams() {
  return customers().map((p) => ({ id: p.masked_id }));
}

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const b = loadBundle();
  const all = customers();
  const p = all.find((x) => x.masked_id === id);
  if (!p) notFound();
  const masked = p.persona === p.masked_id;
  const sliced = sliceBundle(b, { view: "customer" });
  return (
    <Shell
      {...shellProps(b)}
      sampleRows={b.periods.scale.sample_rows}
      title={`Customer signal trail: ${p.persona}`}
      subtitle={`Customer-level view. Shown to roles with customer-data access. · One customer, every product and channel · ${masked ? "Masked ref only" : "Fictional persona, masked id"}`}
      drill
    >
      <CustomerTrail
        b={{ ...sliced, v3: { ...sliced.v3, personas: all } }}
        id={id}
      />
    </Shell>
  );
}
