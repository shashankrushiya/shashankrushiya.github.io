# Shashank Rushiya: SDET portfolio

Single-page site, live at [shashankrushiya.github.io](https://shashankrushiya.github.io/).

The page is a quality-control hold tag. Visitors make a real release decision, then compare it with mine. Further down, they can break the page and watch its own checks catch it.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

## Test it

The tests run against the built site, so build first.

```bash
npm run build
npx playwright install chromium   # first time only
npm test
```

They cover the contact links, résumé download, page index, release decision, breakable checks, WCAG AA (axe), keyboard use, reduced motion and the page without JavaScript. Each runs at desktop, mobile and 320px sizes.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data/portfolio.ts` | Facts, links, work history and verdict wording |
| `src/components/case-studies.tsx` | The three case studies |
| `src/components/hold-tag.tsx` | The release decision |
| `src/components/self-checks.tsx` | The "Break this page" section |
| `src/lib/page-checks.ts` | The checks that run in the visitor's browser |
| `tests/` | The Playwright suite and a small server for `out/` |

To update the résumé, replace the PDF in `public/` and keep `site.resume` pointing at it.

## Deployment

A push to `main` builds the site, runs the tests and deploys `out/` to GitHub Pages. If a test fails, nothing is deployed. Pull requests build and test without deploying.
