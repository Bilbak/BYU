import { redirect } from "next/navigation";

/** Ancienne URL : le tunnel de commande vit désormais sur /commander. */
export default async function NouveauProjetPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  redirect(kind ? `/commander?service=${encodeURIComponent(kind)}` : "/commander");
}
