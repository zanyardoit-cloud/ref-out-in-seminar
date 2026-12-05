# DEPLOY.md — how this deck was published, and how to redo it

## What was done
Repo `ref-out-in-seminar` created on GitHub (account zanyardoit-cloud), `dist/` pushed,
GitHub Pages enabled on the default branch. Live at:
https://zanyardoit-cloud.github.io/ref-out-in-seminar/

## Redo it from scratch (all free)
1. `git init` in this folder, add everything except `node_modules/`.
2. `gh repo create ref-out-in-seminar --public --source=. --push`
3. Enable Pages: repo → Settings → Pages → Source: deploy from a branch → main / (root).
4. Wait ~1 minute, open the URL shown on the Settings → Pages page.

## Alternatives (if GitHub is unavailable)
- **Cloudflare Pages:** dash.cloudflare.com → Workers & Pages → Create → Pages → Upload assets → drag the `dist/` folder.
- **Netlify Drop:** app.netlify.com/drop → drag the `dist/` folder. Instant URL.
Both are free and need no account for a single upload (Netlify asks for a free account to keep the site).

## Never push
- tokens, keys, personal data beyond the name + supervisor already on the title slide.
- the game project itself (this repo contains only the deck).