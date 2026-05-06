import Link from "next/link";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import UserMenu from "./UserMenu";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const NAV = [
  { href: "/services", label: "Services" },
  { href: "/comment-ca-marche", label: "Process" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/developpeurs", label: "Développeurs" },
  { href: "/faq", label: "FAQ" },
];

export default async function Header() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  type HeaderProfile = { display_name: string | null; role: string };
  let profile: HeaderProfile | null = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("display_name, role")
      .eq("id", user.id)
      .maybeSingle<HeaderProfile>();
    profile = data;
  }

  const role = profile?.role ?? "client";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="container-xl flex h-14 items-center justify-between gap-4">
        <Link href="/" className="flex items-center shrink-0" aria-label="BYU — retour à l'accueil">
          <Logo />
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-0.5 text-[13.5px] text-fg2"
        >
          {NAV.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              className="px-3 py-1.5 rounded-byuXS hover:bg-elev hover:text-fg transition-colors"
            >
              {it.label}
            </Link>
          ))}
        </nav>

        <div className="flex-1 max-w-sm hidden md:block">
          <Link
            href="/nouveau-projet"
            className="flex items-center gap-2 bg-elev border border-border rounded-byuS px-3 py-1.5 hover:border-borderStrong transition-colors"
            aria-label="Décrire un projet"
          >
            <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden>
              <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" className="text-fg4" />
              <path d="m14 14 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="text-fg4" />
            </svg>
            <span className="text-[12.5px] text-fg4 font-mono">Décrire un projet…</span>
            <span className="ml-auto flex items-center gap-1">
              <span className="kbd" aria-hidden>⌘</span>
              <span className="kbd" aria-hidden>K</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <Link
                href={role === "dev" ? "/dev" : "/nouveau-projet"}
                className="btn-primary hidden sm:inline-flex"
              >
                {role === "dev" ? "Mes missions" : "Nouveau projet"}
              </Link>
              <UserMenu
                displayName={profile?.display_name ?? ""}
                email={user.email ?? ""}
                role={role}
              />
            </>
          ) : (
            <>
              <Link
                href="/connexion"
                className="hidden sm:inline-flex text-[13px] text-fg2 hover:text-fg px-2.5 py-1.5"
              >
                Connexion
              </Link>
              <Link href="/inscription" className="btn-primary hidden sm:inline-flex">
                Créer un compte
              </Link>
            </>
          )}
          <MobileMenu isAuthed={!!user} role={role} />
        </div>
      </div>
    </header>
  );
}
