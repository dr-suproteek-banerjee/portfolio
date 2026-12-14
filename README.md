# Dr. Suproteek Banerjee · Portfolio and résumé

A static portfolio and web résumé in English, Japanese, Simplified Chinese, Spanish, German and French. English is the default. Every language has a shareable URL and a downloadable PDF generated from the corresponding web résumé. The language menu works without JavaScript. Visitors can read and download without an account.

## Local development

Requires Node.js 22 or newer. Building the site requires no dependencies or secrets.

```sh
npm run build
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000 for the portfolio or http://localhost:8000/resume/ for the English résumé.

## Vercel

Import this GitHub repository in Vercel and select the repository root. The included `vercel.json` sets the build command and output folder. Vercel projects can build on each push to the production branch.

Set `PUBLIC_SITE_URL` to your production origin if you use a custom domain. The build otherwise uses Vercel’s production URL, when available, for canonical URLs, language alternates and the sitemap.

## Editing the résumé

- `content/` contains portfolio text shared with each résumé, including project, education, proficiency and experience copy.
- `content/resume/` contains the additional résumé text for each language.
- `scripts/build.mjs` defines the shared layout, project links and experience dates.
- `public/resumes/` contains the generated print-ready PDFs used for the direct downloads.

After editing résumé content, regenerate and commit the affected PDFs. Install the Japanese and Simplified Chinese Noto Sans CJK fonts, or equivalent system fonts, before printing. This optional process runs locally and is separate from the Vercel build.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run print:resumes
npm run build
```
