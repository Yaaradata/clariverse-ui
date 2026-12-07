import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PatternPage } from "@/components/natwest-v4/Story";
import { loadV3 } from "@/lib/natwest-v4/load";

export function generateStaticParams() {
  return Object.keys(loadV3().stories).map((id) => ({ id }));
}

export default async function Pattern({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!loadV3().stories[id]) notFound();
  return (
    <Suspense>
      <PatternPage id={id} />
    </Suspense>
  );
}
