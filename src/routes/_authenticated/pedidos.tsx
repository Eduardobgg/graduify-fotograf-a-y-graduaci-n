import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/pedidos")({
  beforeLoad: () => { throw redirect({ to: '/grupos', replace: true }); },
  head: () => ({
    meta: [
      { title: "Pedidos ahora es Grupos | Graduify" },
      { name: "description", content: "Los pedidos de Graduify ahora se consultan en Grupos." },
      { property: "og:title", content: "Pedidos ahora es Grupos | Graduify" },
      { property: "og:description", content: "Los pedidos de Graduify ahora se consultan en Grupos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
