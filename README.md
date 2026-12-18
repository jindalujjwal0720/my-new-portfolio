# my-new-portfolio

Personal portfolio of Ujjwal Jindal, built with Astro and deployed on GitHub Pages.

- **Live:** https://ujindal.in
- **Repo:** https://github.com/jindalujjwal0720/my-new-portfolio

## Run locally

```bash
npm install
npm run dev
```

## Edit content

- **Bio & links:** `src/components/BioSection.astro` and `src/data/site.ts`
- **Notes:** add or edit `.md` files in `src/content/notes/`. The filename becomes the route (e.g., `now.md` -> `/now`).
- **Blogs:** pulled automatically from `https://medium.com/feed/@jindalujjwal0720` at build time, merged with `src/data/medium-cache.json`. Run `npm run sync:medium` anytime to refresh the cache.

## Publish updates

Push to `main` and `.github/workflows/deploy.yml` builds and deploys automatically. It also rebuilds daily at `06:00 UTC` so new Medium articles appear without touching code.
