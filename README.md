# ujindal.in

Minimal personal site built with Astro and hosted on GitHub Pages.

## Run locally

```bash
npm install
npm run dev
```

## Edit content

- **Bio & links**: `src/components/BioSection.astro` and `src/data/site.ts`
- **Notes**: add or edit `.md` files in `src/content/notes/`. The filename becomes the route (e.g., `beliefs.md` → `/beliefs`).
- **Blogs**: pulled automatically from `https://medium.com/feed/@jindalujjwal0720` at build time, merged with `src/data/medium-cache.json` so older posts never disappear. Run `npm run sync:medium` anytime to refresh the cache file.

## Deploy (GitHub Pages)

1. Push this repo to GitHub (`main` branch).
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. `public/CNAME` is already set to `ujindal.in`.
4. The workflow in `.github/workflows/deploy.yml` rebuilds on every push and daily at `06:00 UTC` so new Medium posts show up automatically.
