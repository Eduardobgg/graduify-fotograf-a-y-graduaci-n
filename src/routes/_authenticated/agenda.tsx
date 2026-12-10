import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import { EmptyPage } from "@/components/graduify/empty-page";

export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({
    meta: [
      { title: "Agenda | Graduify" },
      { name: "description", content: "Agenda de Graduify, la aplicación para negocios de fotografía y paquetes de graduación." },
      { property: "og:title", content: "Agenda | Graduify" },
      { property: "og:description", content: "Agenda de Graduify para negocios de fotografía y paquetes de graduación." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return <EmptyPage title="Agenda" icon={CalendarDays} />;
}
