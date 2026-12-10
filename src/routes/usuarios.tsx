import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { EmptyPage } from "@/components/graduify/empty-page";

export const Route = createFileRoute("/usuarios")({
  head: () => ({
    meta: [
      { title: "Usuarios | Graduify" },
      { name: "description", content: "Usuarios de Graduify, la aplicación para negocios de fotografía y paquetes de graduación." },
      { property: "og:title", content: "Usuarios | Graduify" },
      { property: "og:description", content: "Usuarios de Graduify para negocios de fotografía y paquetes de graduación." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return <EmptyPage title="Usuarios" icon={Users} />;
}
