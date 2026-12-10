import { createFileRoute } from "@tanstack/react-router";
import { House } from "lucide-react";
import { EmptyPage } from "@/components/graduify/empty-page";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Inicio | Graduify" },
      { name: "description", content: "Inicio de Graduify, la aplicación para negocios de fotografía y paquetes de graduación." },
      { property: "og:title", content: "Inicio | Graduify" },
      { property: "og:description", content: "Inicio de Graduify para negocios de fotografía y paquetes de graduación." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return <EmptyPage title="Inicio" icon={House} />;
}
