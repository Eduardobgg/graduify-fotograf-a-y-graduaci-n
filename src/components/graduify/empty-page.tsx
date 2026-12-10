import type { LucideIcon } from "lucide-react";

export function EmptyPage({ title, icon: Icon }: { title: string; icon: LucideIcon }) {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-8 md:px-10 md:py-10">
      <h1 className="text-3xl font-semibold md:text-4xl">{title}</h1>
      <div className="mt-6 h-px w-full bg-border" />
      <div className="empty-state flex flex-col items-center justify-center gap-6">
        <div className="empty-symbol" aria-hidden="true"><Icon /></div>
        <p className="font-display text-xl font-medium text-muted-foreground">Próximamente</p>
      </div>
    </section>
  );
}
