# noodle-web

Noodle's front door at `noodle.tuttii.app` (`noodle/WEB.md`, option B, agreed 3 Dec 2026).
- Serves the web app's files (static assets): `build.sh` copies only what the app needs from `noodle/` into `dist/` (index.html,
  app.css, sw.js, js/, the JSON files, samples/, vendor/, privacy/, terms/, support/; never notes, tests or .md files).
- Passes `/v1/*`, `/s/*`, `/i/*` and `/.well-known/*` to the takes service (Worker `noodle-takes`) through the `TAKES` service binding
  (`src/index.js`). The takes service keeps its own deploy, by hand.
- Deploy: `.github/workflows/noodle-web.yml` on pushes to `main` that change the app, or by hand (Actions → Noodle web app → Run
  workflow). Needs the repository secret `CLOUDFLARE_API_TOKEN` (Workers Scripts Edit on the Tuttii account; with tuttii.app zone access
  once the custom domain is set here).
- Owners: Noodle app feedback (this folder, the workflow); Noodle security review (the takes side and moving the custom domain from
  noodle-takes to here: uncomment `routes` in `wrangler.toml` when it does).
- Check locally: `bash noodle-web/build.sh`, then `cd noodle-web && npx wrangler@4.40.0 deploy --dry-run`.
