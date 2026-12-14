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
- Keep desktop graphics and retro controls in shared CSS tokens; persistent Rabbit Verse files use Lovable Cloud.
- Define application availability in the shared desktop app registry so desktop shortcuts and the Start menu stay consistent.
- Gate time-based app content through the registry's release date so shortcuts, the Start menu and windows share one availability rule.
- Serve desktop media (video, cover art) through CDN asset pointers imported as JSON, never as binaries committed to the repo.
- Synthesize interaction sounds through a lazy browser Web Audio controller with a shared mute gain; user gestures unlock playback without media downloads or autoplay.

- Rabbit Verse uses private Cloud storage and server-verified encrypted admin sessions; never ship administrative credentials to the browser.
- Keep the Rabbit Verse upload size validation and messages consistent with its Cloud bucket limit so accepted files can be stored.
- Public file lists and signed read URLs enforce release timestamps on the server; calendar dates use Brasília midnight for predictable releases.

- Render file-based desktop apps with the shared FileExplorer and registry files so folder navigation and release checks stay consistent.
