# BIOL 2401 Resource Guide

An English progressive web app for Dr. Victor Garcia Martinez, Lone Star College-North Harris. Browse 12 chapters, search learning outcomes, and filter slides, video, audio, infographics, optional practice, and protected class activities.

## Run locally

Requires Node.js 22 or later. No third-party runtime or build dependencies.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:4173. After editing source files, stop the server and run `npm run dev` again. `npm run build` produces `dist/`; `npm run preview` serves that output. `npm run check` verifies the generated catalog against the original Markdown.

## Publish to Netlify

Project links:

- GitHub: https://github.com/victogarcia4/biol2401-resources-index
- Production PWA: https://dr-garcia-biol2401-resources.netlify.app/
- Netlify project: https://app.netlify.com/projects/dr-garcia-biol2401-resources

Netlify is connected directly to this repository. Each push to `main`, including a pull request merged into `main`, triggers a production build and publishes the result to the PWA URL above. The build runs `npm run build && npm run check`; failed builds do not replace the currently published site. GitHub Actions also checks pushes and pull requests independently.

To update the PWA, edit the source files, commit, and push to `main`. You can also edit and commit files directly on GitHub. To update the resource list, edit the source Markdown named below; the Google Doc is not synchronized automatically.

The connection uses a read-only repository deploy key and a GitHub push webhook. No Netlify API token is stored in the repository or in GitHub Actions. Production build settings are versioned in `netlify.toml`. Pull request branches are checked by GitHub Actions; the configured push webhook does not request pull request preview deployments.

The Netlify CLI remains available for an explicit manual deployment with an authorized Netlify login:

```sh
npm run build
npm run check
npx netlify-cli deploy --prod --dir=dist --no-build --site=970f7b3c-80aa-4d68-b0cc-41b74c90fdb9
```

Connect this folder's GitHub repository to Netlify. The included `netlify.toml` configures:

- Build command: `npm run build && npm run check`
- Publish directory: `dist`
- Node.js: 24

Alternatively, run `npm run build` and upload the **dist folder** to Netlify Drop. No environment variables, backend, database or API keys are needed. HTTPS is required for installation and offline use; localhost is supported for development.

## Commit to GitHub

The project includes `.gitignore` and a CI workflow. The original Markdown and provided portrait/logo are intentionally retained. Generated output and browser review artifacts are excluded.

```sh
git init -b main
git add .
git commit -m "Build BIOL 2401 PWA resource guide"
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

The project is versioned in the GitHub repository linked above.

## Update resources

Edit `BIOL 2401 _ Anatomy & Physiology I Resource Guide.md`, then run:

```sh
npm run build
npm run check
```

Keep the existing `# Chapter NN: Title` headings, `## Extra activities` sections, bold SLO links, slide labels and media labels. The source Google Doc is not synchronized automatically. Export future revisions to this Markdown file before rebuilding. The parser rejects malformed objectives and the check verifies that every source link is retained.

## Accessibility and privacy

The app targets WCAG 2.2 AA and includes semantic navigation, native disclosure controls, keyboard focus, a skip link, live result counts, responsive layouts, reduced-motion support, and a native modal with reading preferences. The footer includes ADA/Section 504 support information and the college accessibility services link. Automated checks do not establish ADA compliance; screen-reader, device and human review remain necessary. See `docs/ACCESSIBILITY.md` and `docs/VALIDATION.md`.

The index stores reading preferences locally. It does not collect scores, analytics or student information. External resources may collect their own data. Protected class activity links retain their original access requirements.

## Offline and installation

The service worker saves the app shell, catalog, icons, portrait, logo and full text index after the first successful online load. External lessons, media, protected activities and textbook content are not downloaded. Install from the browser's install menu or the Install app button when supported. On iOS, use Share → Add to Home Screen.

A content-derived cache version changes with each build. Updates install in the background and activate after existing app tabs close; reopen the app to use the new offline copy. Network requests prefer current files when online. Keep HTTPS enabled.

## Sources and ownership

- [Resource source](https://docs.google.com/document/d/1GoCfk6nvYFYOBjo7RTolLrW0AgTkrm_aLEIX1Oxa0Nw/edit)
- [LSC brand guide](https://www.lonestar.edu/college-departments/marketing-communications/brand-and-logo-styleguide.htm): official blue `#003768`, red `#b30838`, and Arial font fallback. The layout is original CSS, not an official college CSS distribution.
- [When Touch Fades](https://dr-garcia-touch-and-adaptation.netlify.app/): shared accessibility controls and base styles, circular portrait treatment, and credit/ADA-support pattern.

The source Markdown's 1,925 links matched the Google Doc when this project was prepared. Titles, URLs, classroom destinations and chapter-specific image-credit links are preserved. This does not certify that third-party destinations are currently accessible or that their content has been reviewed. The provided college logo is displayed intact, without color changes or cropping; the app icon is a course-text icon. Source materials and college marks retain their existing ownership. No blanket open-source license is asserted for these supplied materials.
