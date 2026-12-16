# SuryaX design page

The customer's solar design page, a Next.js project hosted on Netlify (`netlify.toml` at the root of the repository
sets this folder as the base). Until SuryaX 6.15.2 it holds only the setup check at `/`: it says whether the two
environment variables are set and whether Arka's database answers with them, never their values. From 6.15.2 each
design opens at `/d/<code>` from the link SuryaX puts in the WhatsApp message.

Environment variables (Netlify): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, the same two values as the suryax
repository's secrets. Run here with `npm install` and `npm run dev`. The phone app's build on GitHub ignores this
folder. No page is listed in a search engine (`X-Robots-Tag` and the page's robots tag).
