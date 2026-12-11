# Portfolio

Personal portfolio of **S. M. Shuaib Islam Sayad**. Live at <https://unavailable4u.vercel.app>.

Built with React 19, TypeScript, Vite, Tailwind CSS v4 and Framer Motion. Deployed on Vercel from `main`.

## Features

- Projects with media cards (hover image, demo video, screenshot gallery) and a detail modal
- Research section with a short summary of the paper under review and the ongoing FBEBC research
- Certificates grid with a lightbox, verification links and a competitions tab
- Skills grouped by depth, a milestone timeline and a live GitHub contribution graph
- Command palette (`Ctrl/⌘ + K`), scroll progress bar, active-section nav and section-aware tab titles
- **Auto-generated PDFs.** Four CV styles (Signature, the full recommended one, typeset like LaTeX in black only; plus Classic, Modern and Academic, each two pages) and a **Portfolio PDF** (projects with screenshots, research, experience, certificates, working links and a QR code back to the site), with an in-site CV preview, are built from the same data files as the site, so they can never drift apart
- **Portfolio styles.** The site currently shows one style, Ivory. Midnight, Gilded, Crimson and Ember are built and parked in `src/layouts/registry.ts` (`parkedLayouts`), and the style-switcher button hides itself while only one style is live. Move a style into `layouts` to bring it back; the switcher returns automatically once there are two or more
- Custom 404, Open Graph preview image, sitemap and structured data
- Self-hosted fonts and Vercel Analytics

## Develop

```bash
npm install
npm run dev      # also regenerates the CV and portfolio PDFs
npm run build    # regenerates the PDFs, type-checks, builds to dist/
npm run lint
```

## Update the content

Everything on the site and in the CVs comes from `src/data/`:

| File | Controls |
|---|---|
| `profile.ts` | Name, headline, summary, links, availability, "now" note |
| `experience.ts` | Roles (set `current: true` for ongoing ones) |
| `projects.ts` | Projects, links and media |
| `research.ts` | Papers under review |
| `skills.ts` | Core / Working knowledge / Familiar with |
| `certifications.ts` | Certificates, images and verification links |
| `honors.ts`, `education.ts`, `milestones.ts`, `now.ts` | The rest |

### Add a portfolio style

Every style lives in `src/layouts/` and reads the same files in `src/data/`, so content changes show up everywhere. Only styles listed in `layouts` are shown to visitors; `parkedLayouts` holds the ones that are switched off for now.

1. Create `src/layouts/<name>/<Name>Layout.tsx` with a default-exported component, and put `<LayoutSwitcher className="..." />` (from `src/layouts/LayoutSwitcher`) in its header so visitors can move on to the next style.
2. Add one entry to `layouts` in `src/layouts/registry.ts` (`id`, `name`, `themeColor`, `colorScheme`, and `Component: lazy(() => import("./<name>/<Name>Layout"))`) and add its id to the `live` allow-list in `index.html`. The icon cycles through the list in order.
3. If the style has a different page colour, add a `html[data-layout="<id>"]` background rule next to the Ivory, Gilded, Crimson and Ember ones in `src/index.css` so the first paint matches.

Scope the style's CSS under its own root class (Ivory uses `.ivory`) so it cannot leak into the others. Each style keeps its few design-specific blurbs and photo paths in its own `content.ts` (`src/layouts/ivory/`, `src/layouts/gilded/`, `src/layouts/crimson/`, `src/layouts/ember/`); photos and placeholder illustrations live in `public/ivory/`, `public/gilded/`, `public/crimson/` and `public/ember/`.

### Add project media

1. Put files in `public/projects/<project-id>/` (WebP images, MP4 or a YouTube link).
2. Fill in `media` on the project in `projects.ts`:

   ```ts
   media: {
     thumbnail: "/projects/minime/thumb.webp",
     hoverImage: "/projects/minime/alt.webp",
     screenshots: ["/projects/minime/1.webp", "/projects/minime/2.webp"],
     video: "https://youtu.be/XXXXXXXXXXX",
   },
   ```

Projects without `media` render as clean text cards. Links that are not set are simply not shown.

### Add a certificate

Add the image as `public/certs/<id>.jpg` and a thumbnail as `public/certs/thumb/<id>.jpg`, then add an entry to `certifications.ts`. Entries without images appear in the plain "Also completed" list.

### CVs and the portfolio PDF

`scripts/generate-cv.ts` writes `public/cv/*.pdf` before every `dev` and `build`. The PDFs are generated, so they are git-ignored. The phone number appears in the CVs only and never on the website.

- **Signature** (`scripts/cv/signature.ts`) uses Computer Modern (the LaTeX font, from the `computer-modern` package), justified text, small-caps headings and plain page numbers. Black only.
- **Modern** (`scripts/cv/modern.ts`) is a black-and-white two-column resume with the photo, in Raleway and Inter. The photo is cropped from `public/ivory/portrait.webp` in `scripts/cv/assets.ts`.
- **Portfolio** (`scripts/cv/portfolio.ts`) is the website as a document. The last page is a QR code to `profile.siteUrl`. Screenshots come from each project's `media` in `src/data/projects.ts`.

Fonts and images are converted at build time (`sharp`, `@fontsource/*`, `computer-modern`, `qrcode` are dev dependencies), so nothing extra ships to the browser.

## Notes

- Analytics: enable **Analytics** for the project in the Vercel dashboard to see data.
- The contribution graph calls a public GitHub contributions API from the browser and degrades to a link if it is unavailable.
