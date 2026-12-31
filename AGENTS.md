# SmithX Academy

## Build and verify

- One root npm package builds the VitePress site in `docs/`. Use Node.js 26 LTS and `npm ci`; `npm run docs:dev` generates content before starting the server.
- Fast content check: `npm run docs:sync && npm run docs:check`. The check alone fails on a fresh checkout because downloadable lab files are not tracked. `npm run docs:build` runs both steps and checks VitePress rendering and links.
- The docs checks validate metadata, routes, quizzes, and download presence, not the commands inside labs. For shell script edits use `bash -n <script>`; runtime lab checks need a disposable k3d cluster and the expected context.

## Authoring

- Edit `content/courses/<id>/` for metadata, setup, concepts, quiz, and evidence; edit `labs/<id>/<labPath>/README.md` for runnable instructions. The generator inlines the lab README but drops its `## Checkpoint` body. Put learner-facing evidence requirements in `lessons.json` too.
- Regenerate and include changes to tracked `docs/courses/`, `docs/.vitepress/{catalog.generated,lab-files}.json`, and legacy Argo CD redirects under `docs/{beginner,intermediate,senior}/`. Do not hand-edit those outputs. `docs/public/lab-files/` and `docs/.vitepress/dist/` are ignored build artifacts.
- Published courses need at least one lesson per level, a README at each `labPath`, and zero-based quiz answers. Drafts have catalog entries but no published lessons or downloads. See `docs/getting-started/authoring.md` for the schema.
- `scripts/sync-docs.mjs` copies eligible files from the whole published lab tree into the public site, not just the files listed by a lesson. Keep secrets and learner evidence outside that tree. If a download is missing, check the generator's extension allowlist and the lesson or level's `sharedPaths`.

## GitHub Pages and Argo CD

- Keep the SHA-256-aware checkout in `.github/workflows/deploy-docs.yml`: initialize SHA-256, fetch the exact triggering SHA, and detach. A default SHA-1 checkout cannot fetch this upstream.
- The pinned Argo CD repo-server cannot read that upstream's SHA-256 refs. Use the SHA-1 learner-repository procedure in `content/courses/argocd/setup.md`, not a direct fork. Run local lab commands from `labs/argocd`; Argo CD Git source paths are repo-relative and start with `labs/argocd/`.
- Pages deploys only from `main` with GitHub Actions as the Pages source. To test links with the deployed base locally, run `DOCS_BASE=/academy/ npm run docs:build`. Keep legacy redirects and the localStorage migration in `docs/.vitepress/theme/composables/progress.ts` intact when changing routes or progress keys.
