# Prolinks Projects — Portfolio Website

## Overview

The Prolinks Projects website is a static, mobile-first portfolio for Prolinks Projects Limited. The firm was founded in 2001 in Nigeria and works in architectural design, construction and project management.

Prospective clients come to the site to:
- browse the firm's residential, commercial and institutional projects
- open a visual case study for each one
- contact the firm in one tap by phone call, WhatsApp or email.

## Goals

1. Show every project as a visual case study, with renders, construction-progress photos and video, using only copy from the source PDFs.
2. Let visitors find relevant work quickly by sector (residential, commercial, institutional) and status (ongoing, completed).
3. Build trust with real company facts and team profiles.
4. Put a call, WhatsApp or email action no more than one tap away on every page.
5. Feel premium: high-quality layout and motion, without hurting performance on Nigerian mobile networks.
6. Be found: good per-page metadata, structured data and fast loads.

## Core User Flow

1. A visitor lands on `/` and sees the hero headline, the CTA and a featured-project slider.
2. They scroll through capabilities, the about block, sectors, current work, previous work and stats.
3. They open `/work` and filter by sector or status.
4. They open `/work/[slug]` and see the hero slider and project meta, then the case-study copy: brief, role and process.
5. They view the design gallery, the "Process of construction" photo grid and the video, opening images in the lightbox.
6. They see related work and either go back to step 4 or continue.
7. They visit `/about` for the company story, approach and team.
8. They tap **Call**, **WhatsApp** or **Email**. These are in the header and footer, on a floating WhatsApp button, and on `/contact`.

## Features

### Pages
- `/`: Home
- `/work`: Work index with filters
- `/work/[slug]`: Project detail, statically generated for all 11 projects
- `/about`: Company and team
- `/contact`: Contact actions and office details

### Projects (slugs are fixed, see `architecture-context.md`)
- 10 projects with full copy from `Prolinks_Project_Portfolio.pdf`
- MR Biggs Akobo, with title, location and photos only. Its description is `TODO`.

### Contact
- `tel:` link, WhatsApp click-to-chat (`https://wa.me/<number>?text=<prefilled message>`), and `mailto:` link
- A floating WhatsApp button on every page
- A sticky mobile contact bar

### Media
- Responsive WebP images with blur placeholders, generated at build from `media-source/`
- Compressed MP4 video with poster frames

### Trust content
- Company facts: established 2001, 25+ years of experience, capabilities, approach
- Four team profiles from the About PDF
- Testimonials and client-logo sections built but **hidden behind flags** until real content is supplied

## Scope

### In Scope
- The five page types above, light theme only
- The typed content model in `content/`, validated with Zod at build
- Image and video pipelines run locally
- Motion system: reveals, parallax, counters, filter reflow, lightbox, page transitions
- SEO: metadata, OG images, sitemap, robots, JSON-LD
- Vercel static deploy and Vercel Analytics

### Out Of Scope
- Health & Safety, Clients and Careers pages: these are template nav items, and no content exists for them.
- Contact form and backend: the owner asked for call, WhatsApp and email. A form adds a backend and spam handling.
- CMS or admin: a second-order feature. Content changes rarely and lives in typed files.
- Site search: 11 projects are browsable with filters.
- Blog or news: a second-order feature with no content.
- i18n: a complexity multiplier.
- Embedded map: a third-party script hurts performance. An address with a "Get directions" link is enough.
- Dark theme: a complexity multiplier that the brand doesn't need.
- 3D or WebGL scenes: performance cost on mobile networks.
- Invented testimonials, client logos or stats: the honesty rule.

## Success Criteria

1. All 11 project pages render, and their copy matches the PDF word for word. MR Biggs shows a visible TODO only in development.
2. `/work` filters by sector and status with an animated reflow and no layout jump.
3. On a phone, Call opens the dialer, WhatsApp opens a chat with a prefilled message, and Email opens the mail client.
4. Every image is served from `public/media/`, and none is over 2048px or about 400 KB.
5. Lighthouse (mobile) scores 90 or more for Performance, Accessibility, Best Practices and SEO on `/`, `/work` and one project page.
6. With `prefers-reduced-motion: reduce`, there is no parallax, smooth scroll or animated reveal, and content shows immediately.
7. No page shows a fact that is not in `context/source/` or `content/site.ts`.
8. `npm run build` produces static pages for every route.
