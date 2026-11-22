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
    <div className="min-h-screen overflow-x-hidden bg-mist text-navy-900">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-950 text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5">
          <Link href="/admin" className="flex min-w-0 shrink-0 items-center gap-3 [&_img]:h-7 sm:[&_img]:h-9">
            <Logo light />
            <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:block" />
            <span className="whitespace-nowrap font-serif text-lg sm:hidden">Painel</span>
            <span className="hidden whitespace-nowrap font-serif text-lg sm:inline">Painel · {site.name}</span>
          </Link>
          <div className="flex shrink-0 items-center gap-3 whitespace-nowrap text-xs sm:gap-5 sm:text-sm">
            <Link href="/" target="_blank" className="shrink-0 whitespace-nowrap text-white/70 hover:text-white">
              Ver site
            </Link>
            {logged && (
              <form action={logoutAction}>
                <button type="submit" className="shrink-0 whitespace-nowrap rounded-full border border-white/30 px-4 py-1.5 font-semibold hover:bg-white hover:text-navy-900">
                  Sair
                </button>
              </form>
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-5 sm:py-10">{children}</div>
    </div>
  );
}
