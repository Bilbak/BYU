import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import Link from "next/link";

export const metadata: Metadata = { title: "Connexion" };

export default async function ConnexionPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const { redirect } = await searchParams;
  const redirectTo = redirect?.startsWith("/") && !redirect.startsWith("//") ? redirect : undefined;
  return (
    <section className="min-h-screen flex items-center justify-center px-4 py-24">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[600px] rounded-full bg-violet/8 blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="h-8 w-8 rounded-byuS bg-violet flex items-center justify-center">
              <span className="font-display font-black text-white text-[13px]">B</span>
            </div>
            <span className="font-display font-black text-[18px] text-fg">BYU</span>
          </Link>
          <h1 className="font-display font-black text-[32px] text-fg tracking-[-0.02em]">Connexion</h1>
          <p className="mt-2 text-[14px] text-fg-3">
            Pas encore de compte ?{" "}
            <Link href={redirectTo ? `/inscription?redirect=${encodeURIComponent(redirectTo)}` : "/inscription"} className="text-violet hover:underline">S'inscrire</Link>
          </p>
        </div>
        <LoginForm redirectTo={redirectTo} />
      </div>
    </section>
  );
}
