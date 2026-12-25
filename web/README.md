# SuryaX design page

The customer's solar design page, a Next.js project. Until SuryaX 6.15.2 it holds only the setup check at `/`: it says whether the two
environment variables are set and whether Arka's database answers with them, never their values. From 6.15.2 each
design opens at `/d/<code>` from the link SuryaX puts in the WhatsApp message.

Environment variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, the same two values as the suryax
repository's secrets. Run here with `npm install` and `npm run dev`. The phone app's build on GitHub ignores this
folder. No page is listed in a search engine (`X-Robots-Tag` and the page's robots tag).

Since 19 Dec 2026 the page is a static export: `npx next build` writes plain files into `out/`. The host needs no
Next.js runtime, and the setup check is worked out when the site is built (change a value on the host, then deploy
again).

Host from 25 Dec 2026: Cloudflare Workers, plain files only (`wrangler.jsonc`), connected to this repository. In the
dashboard the way to a new Pages project led back to the Workers screen. Worker `suryax-design` (the name in
`wrangler.jsonc` must be the same), branch `web-static`, root directory `web`, build command `npx next build`, deploy
command `npx wrangler deploy`, preview builds off. The two values above go under **Settings, Build, Build variables and
secrets**: they are read when the site is built, not under the Worker's own Variables and Secrets. The branch `web-static`
is the one the customers' page is made from: a push to `main` never changes the page. From 6.15.2 a customer's design is
read by the page in the browser.
