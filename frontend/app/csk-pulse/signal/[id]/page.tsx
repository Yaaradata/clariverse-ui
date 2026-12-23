import { SignalScreen } from "@/components/csk/Signal";
import { loadCsk } from "@/lib/csk/load";

export const dynamicParams = false;

export function generateStaticParams() {
  return loadCsk().signals.map((s) => ({ id: s.id }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <SignalScreen id={(await params).id} />;
}
