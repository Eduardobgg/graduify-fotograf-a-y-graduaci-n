import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { EmptyPage } from "@/components/graduify/empty-page";

export const Route = createFileRoute("/_authenticated/togas")({
  head: () => ({
    meta: [
      { title: "Togas | Graduify" },
      { name: "description", content: "Togas de Graduify, la aplicación para negocios de fotografía y paquetes de graduación." },
      { property: "og:title", content: "Togas | Graduify" },
      { property: "og:description", content: "Togas de Graduify para negocios de fotografía y paquetes de graduación." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return <EmptyPage title="Togas" icon={GraduationCap} />;
}
