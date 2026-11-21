import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { site } from "@/config/site";
import { Logo } from "@/components/Logo";
import { isAdmin } from "@/lib/admin-auth";
import { logoutAction } from "./actions";

export const metadata: Metadata = {
  title: "Painel administrativo",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const logged = await isAdmin();
  return (
    <div className="min-h-screen bg-mist text-navy-900">
      <header className="bg-navy-950 text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/admin" className="flex items-center gap-3">
            <Logo light />
            <span className="font-serif text-lg">Painel · {site.name}</span>
          </Link>
          <div className="flex items-center gap-5 text-sm">
            <Link href="/" target="_blank" className="text-white/70 hover:text-white">
              Ver site
            </Link>
            {logged && (
              <form action={logoutAction}>
                <button type="submit" className="rounded-full border border-white/30 px-4 py-1.5 font-semibold hover:bg-white hover:text-navy-900">
                  Sair
                </button>
              </form>
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-10">{children}</div>
    </div>
  );
}
