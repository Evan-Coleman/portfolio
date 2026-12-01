# ecoleman.dev

Personal portfolio and blog for Evan Coleman. A static site built with Astro, with no client-side JavaScript frameworks.

## Stack

- Astro 7 (static output), content collections for posts and projects
- `@astrojs/rss` for the feed, sitemap, self-hosted fonts
- Plain CSS design tokens in `src/styles/global.css`

## Commands

```sh
npm install
npm run dev     # local dev server (drafts and hidden projects are visible)
npm run build   # production build into dist/
```

## Where to edit

- `src/data/site.ts`: name, role, email, links, availability
- `src/data/resume.ts`: roles, skills, education (feeds the home page and `/resume`)
- `src/content/posts/`: blog posts
- `src/content/projects/`: project write-ups
- Files prefixed with `_` in the content folders are ignored by the collections.

## Writing a post

Copy `src/content/posts/hello-again.md` and edit the frontmatter:

- `title`, `description`, `date` (required)
- `updated` (optional), `tags` (list)
- `draft: true` keeps the post out of production builds; it still shows in `npm run dev`. Remove the line or set it to `false` to publish.

## Adding a project

Copy `src/content/projects/_template.md` to a new file without the underscore. Fields: `title`, `summary`, `year`, `role`, `stack`, `links`, `order`. Projects are hidden from the production site until `published: true` is set.

## Deployment

GitHub Pages, via `.github/workflows/deploy.yml`, on every push to `gh-pages`.
In the repository, go to Settings → Pages → Source and select "GitHub Actions". The old site was served straight from the branch, so this must be changed once.

Cloudflare Pages also works: build command `npm run build`, output directory `dist`.

## Static files

- `public/CNAME` holds the custom domain.
- The résumé files under `/res/` are generated, not static (see below).

## Résumé downloads

Two versions are generated from `src/data/resume.ts` at build time so the web pages and downloads always stay in sync:

- **Concise (1 page)** at `/resume`: served as `/res/Evan-Coleman-Resume.pdf`, `.docx`, and `.txt` (plus `/res/resume.pdf`, `.docx`, `.txt`). The build fails if the PDF runs past one page.
- **Detailed (2 pages)** at `/resume/detailed`: served as `/res/Evan-Coleman-Resume-Detailed.pdf`, `.docx`, and `.txt` (plus `/res/resume-detailed.pdf`, `.docx`, `.txt`). The build fails unless the PDF renders on two pages.

Shared helpers and format renderers live in `src/lib/resume-export.ts`, `src/lib/resume-pdf.ts`, `src/lib/resume-docx.ts`, and `src/lib/resume-txt.ts`.

To make a private copy with a phone number and personal email, run `RESUME_PHONE="..." RESUME_EMAIL="..." npm run build` locally and take the files from `dist/res/`. Never commit those files, and never set these variables in CI.
