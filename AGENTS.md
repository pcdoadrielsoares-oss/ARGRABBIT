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

## Application rules
- Keep desktop graphics and retro controls in shared CSS tokens; unpublished HQ PDFs use private Lovable Cloud storage.
- Define application availability in the shared desktop app registry so desktop shortcuts and the Start menu stay consistent.
- Gate time-based app content through the registry's release date so shortcuts, the Start menu and windows share one availability rule.
- Serve desktop media (video, cover art) through CDN asset pointers imported as JSON, never as binaries committed to the repo.
- Synthesize interaction sounds through a lazy browser Web Audio controller with a shared mute gain; user gestures unlock playback without media downloads or autoplay.

- HQS replaces Rabbit Verse and has no administrative UI or keyboard entry; PDFs are supplied by the owner through chat.
- HQS public metadata never contains a PDF URL; server functions and private Storage SELECT policies both enforce Brasília-midnight release timestamps before signing read URLs.
- Keep the small initial HQ catalog in hqs.functions.ts; move growing catalog metadata to Cloud rows when expanding it to avoid growing server modules.
- Use the original PDF first page for HQ cover CDN pointers and display the title beneath each cover.

- Render file-based desktop apps with the shared FileExplorer and registry files so folder navigation and release checks stay consistent.
