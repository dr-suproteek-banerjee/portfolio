# Dr. Suproteek Banerjee · Portfolio

A static portfolio in English, Japanese, Simplified Chinese, Spanish, German and French. Every language has its own HTML page and shareable URL. The language menu and project details work without JavaScript.

## Local development

Requires Node.js 22 or newer. No dependencies or secrets are needed.

```sh
npm run build
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. The build checks each translation for missing or empty content before generating the site.

## Vercel

Import this GitHub repository in Vercel and select the repository root. The included `vercel.json` sets the build command and output folder. Vercel projects can build on each push to the production branch.

Set `PUBLIC_SITE_URL` to your production origin if you use a custom domain. The build otherwise uses Vercel’s production URL, when available, for canonical URLs, language alternates and the sitemap.

## Editing

- `content/` contains the six translations.
- `scripts/build.mjs` defines the shared layout, project links, and experience dates.
- `public/` contains the styles, portrait and original English and Japanese résumé PDFs.
