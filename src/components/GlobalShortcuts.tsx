"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function GlobalShortcuts() {
  const router = useRouter();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/nouveau-projet");
      }
      // "g h" style deep-navigation (GitHub)
      if (!mod && e.key === "?" && e.shiftKey) {
        e.preventDefault();
        router.push("/faq");
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);
  return null;
}
