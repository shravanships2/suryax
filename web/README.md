# SuryaX design page

The page a customer opens from the design link: his roof in 3D, the sun, the units a year, and the approval
(SuryaX 6.20.0; `docs/design-link-solution.md` on `main` says how it all works together).

**The page is not written here.** It is the app's own (`www/design.html`, `www/css/design.css`, `www/js/page/`, and the
engine it shares with the app, all on `main`), so the preview in the app and the page of the customer are one. This
project puts it on the web. After a change to it, on `main`:

```
NODE_PATH=/opt/node-tools/node_modules node tools/web-sample.cjs <folder>          # the sample design and the card of the chat
node tools/web-page.mjs <this folder> <node_modules with three, esbuild, subset-font> <folder>
```

That writes `public/d/index.html`, `public/p/*` (each file with a mark of its content in its name) and `page.json`.
Then commit and push this branch: **the push puts the page on the web**. A push to `main` never changes it.

| Address | What |
| --- | --- |
| `/d/<code>` | The design of a code. `worker.js` answers every code with the same page; the page asks Arka for the design (`design_page`, no login) |
| `/d/sample` | A sample house, from `public/p/sample.*.json` |
| `/setup` | The setup check: the two values (set or not, never what they are), Arka's database, the design link in it |
| `/config.js` | Written at the build from the two values: Arka's address and its publishable key, which is meant for pages |
| `/` | A line for whoever comes without a code |

An old design keeps opening: the page reads every version of a design it ever wrote (`v` in `www/js/engine/link.js`).
Never change what an old version means.

**Host**: Cloudflare Workers, plain files and the small script `worker.js` (`wrangler.jsonc`), connected to this
repository. Worker `suryax-design` (the name in `wrangler.jsonc` must be the same), branch `web-static`, root directory
`web`, build command `npx next build`, deploy command `npx wrangler deploy`, preview builds off. The two values
`SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (the same as the suryax repository's secrets) stand under **Settings,
Build, Build variables and secrets**: they are read when the site is built, not under the Worker's own Variables and
Secrets. Nothing secret is in this project.

Run here: `npm install`, `SUPABASE_URL=https://arka.test SUPABASE_PUBLISHABLE_KEY=sb_publishable_test npx next build`,
`npx wrangler dev --port 8799`.
No page is listed in a search engine (`X-Robots-Tag` and the page's robots tag).
