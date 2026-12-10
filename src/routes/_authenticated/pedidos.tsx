import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { EmptyPage } from "@/components/graduify/empty-page";

export const Route = createFileRoute("/_authenticated/pedidos")({
  head: () => ({
    meta: [
      { title: "Pedidos | Graduify" },
      { name: "description", content: "Pedidos de Graduify, la aplicación para negocios de fotografía y paquetes de graduación." },
      { property: "og:title", content: "Pedidos | Graduify" },
      { property: "og:description", content: "Pedidos de Graduify para negocios de fotografía y paquetes de graduación." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return <EmptyPage title="Pedidos" icon={ClipboardList} />;
}
