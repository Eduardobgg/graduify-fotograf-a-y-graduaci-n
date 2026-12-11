<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application structure
- Keep shared desktop and mobile navigation in AppShell around Outlet; all six sections have individual leaf routes so navigation and metadata stay consistent.
- Keep empty-section presentation in EmptyPage and navigation definitions in one shared module; this prevents visual drift without adding application data.
- Define all visual colors in src/styles.css as semantic OKLCH tokens; components use these tokens rather than literal colors.

- Keep all six application screens under the client-only _authenticated gate, with public auth and registro routes; browser-held sessions cannot be checked during SSR.
- Use the lazy environment-configured client in src/lib/supabase.ts throughout app-owned authentication and reads; generated integration files remain untouched.
- Use the existing perfiles policies and es_admin RPC as the database authority for roles; never trust user metadata for authorization or create replacement tables.
- Subscribe to auth identity transitions once in the root; sign-out cancels and clears protected queries before clearing the session.
- Keep group and payment operations in authenticated server functions with a bearer attacher that reuses the existing browser client; this preserves session behavior and database RLS.
- Define module-specific database types outside generated integration files; existing schema can be used without altering generated files or database definitions.
- Share one paginated Query-backed group dataset across lists and details, invalidate it after writes, and obtain balances from saldo_grupo; this keeps indicators consistent with the database.
- Keep /pedidos as a redirect to /grupos and use a separate unnested group-detail leaf; this preserves old links without nesting detail content inside the list.
