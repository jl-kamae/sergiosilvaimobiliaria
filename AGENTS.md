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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Put `createServerFn` modules outside `src/server/` (use `src/lib/*.functions.ts`). The
  import-protection plugin denies `**/server/**` in the client environment, so a server fn
  imported by a route component fails the build from that folder.
- Keep role/permission predicates in `src/lib/roles.ts` with no server or network imports, so
  tests can assert who may do what without booting the app.
- Keep the public property showcase in a dedicated presentation component using published rows and local asset pointers; distinguish illustrative photos from real listings so a visual redesign cannot misrepresent demonstration data.
- Anonymous settings reads must use explicitly granted public columns; private assistant configuration stays staff-only, and future chat/analytics ingestion must not restore unrestricted anonymous inserts.
- Staff-only CRUD uses authenticated server functions and RLS; derive property ownership from the verified caller, never form data, so public requests cannot create or reassign properties.
- Team accounts are administrator-created with hosted public signup disabled; never bootstrap roles during reads, and enforce the membership cap transactionally in the database.
- Property photo storage remains private; the public photo handler verifies a published property through anonymous RLS before privileged file download, so draft photographs cannot be fetched publicly.
