# The design page on the web

The customer's design page is written in this branch as part of the app: `www/design.html`, `www/css/design.css`,
`www/js/page/`, and the engine and the 3D scene it shares with the app.

The project that puts it on the web (Next.js as plain files, a small Cloudflare Worker) is on the branch
**`web-static`**, folder `web/`, with its own README. Cloudflare builds that branch: a push to `main` never changes what
customers see.

After a change to the page:

```
NODE_PATH=/opt/node-tools/node_modules node tools/web-sample.cjs <folder>
node tools/web-page.mjs <web folder of a worktree of web-static> <node_modules with three, esbuild, subset-font> <folder>
```

then commit and push `web-static`. More: `docs/archive/handover/app-link.md`.
