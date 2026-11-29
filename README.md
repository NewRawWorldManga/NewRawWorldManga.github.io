# NewRawWorldManga

Static manga information and chapter website published from this repository with GitHub Pages.

## Publishing
- Source branch: `main`
- Site URL: https://newrawworldmanga.github.io/
- Main entry: `index.html`
- Chapter reader: `chapter.html?slug=<chapter-slug>`
- Public data: `data/content.json`, `data/manual-chapters.json`, `data/upcoming-chapters.json`, and `data/extra-chapters.json`

## Admin
The browser-based admin pages use a GitHub token to update this repository's JSON data and upload images. The token is stored in the current browser session and is removed when the admin logs out. Use a fine-grained token with access only to this repository and Contents read/write permission. Never put a token in public HTML or commit it to the repository.

## Ads
The public site currently uses first-party NewRawWorldManga promotions. Third-party provider code may be stored in `data/ads-config.json`, but is not executed until the provider and destination behavior have been independently verified.

## Automation
- `.github/workflows/build-chapter-pages.yml` generates static chapter pages and the sitemap when chapter data changes.
- GitHub Pages publishes the site from the repository's configured Pages source.
