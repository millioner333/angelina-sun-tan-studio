import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-2xl tracking-[0.3em] text-gold">ANGELINA</Link>
          <Link to="/" className="text-sm text-muted-foreground hover:text-primary">← На главную</Link>
        </div>
      </header>
      <main className="legal mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-5xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Редакция от {updated}</p>
        <div className="mt-10 space-y-4 leading-relaxed text-foreground/85 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_a]:text-primary [&_a]:underline">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
