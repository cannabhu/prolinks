# Prolinks Portfolio — Project Intake (Prompt 0)

Sources: `context/source/Prolinks_Project_Portfolio.pdf`, `context/source/About_Prolinks_and_Team_Profiles.pdf`, `context/design-templates/`, owner decisions (2026-12-01).

## A. Product

1. **Product name:** Prolinks Projects — portfolio website.
2. **Pitch:** A portfolio site for Prolinks Projects Limited, a Nigerian built-environment firm founded in 2001. It shows prospective clients the firm's completed and ongoing projects, and lets them call, WhatsApp or email the firm in one tap.
3. **Core loop:** land on home → browse work (filter by sector or status) → open a project case study (renders, construction progress, video) → build trust (about, team, years in practice) → contact by call, WhatsApp or email.
4. **Primary users:**
   - Private developers and homeowners, who need proof the firm can design and build to a high standard.
   - Institutional clients (universities, TETFund-funded bodies), who need evidence of delivering complex public projects as Prime Consultant or contractor.
   - Commercial clients, who need confidence in delivery on tight urban sites.
5. **Different from the alternative (a PDF profile or social posts):** each project gets a browsable, visual case study, and contact is one tap on mobile.

## B. Scope

6. **Must have for v1:**
   - Home, Work index, Work detail (×11), About, Contact.
   - Optimized images and video.
   - Call, WhatsApp and email actions on every page.
   - High-quality animation.
   - SEO basics.
7. **Tempting but not v1:**
   - Health & Safety, Clients and Careers pages (they appear in the template nav).
   - Site search.
   - A CMS or admin panel.
   - A contact form with a backend.
   - Blog or news.
   - Multiple languages.
   - An embedded map.
   - A dark theme.
   - 3D or WebGL scenes.
   - Newsletter.
8. **Expensive to retrofit:**
   - Project slugs and URLs.
   - The content model shape: sector, status, roles, media roles.
   - The media pipeline and its output paths.
   - The rule that no facts are invented.
9. **Success criteria:**
   - Every project has a detail page with copy taken from the PDF.
   - Call, WhatsApp and email links open the right app on mobile.
   - Lighthouse scores of 90 or more for performance, accessibility and SEO.
   - Animations are disabled under reduced motion.

## C. Users, data and access

10. **Ownership:** Prolinks owns all content. Visitors are anonymous.
11. **Roles:** none. There is no auth.
12. **Data objects:**
    - Project (slug, sector, status, location, roles, copy sections, media)
    - Company (facts, capabilities, approach)
    - TeamMember (name, title, bio, qualifications)
    - SiteConfig (contact details, flags)
13. **Large artifacts:**
    - 403 raw media files, about 1.6 GB: JPG, PNG, HEIC and 15 MP4 files.
    - Images go up to 15360px.
    - The mix is 3D renders plus construction-progress photos.
14. **Sensitive data:** none collected. Team bios are public by the owner's choice. Do not publish COREN registration numbers or other ID numbers unless the owner confirms.

## D. Behaviour and constraints

15. **Real-time:** no.
16. **Long-running work:** only at build time on the developer machine, for media processing (sharp and ffmpeg). There is none at runtime.
17. **AI features:** none.
18. **Integrations:**
    - `tel:` links
    - `mailto:` links
    - WhatsApp click-to-chat (`https://wa.me/<number>?text=`)
19. **Platforms:** web, mobile-first. Most traffic is expected on Nigerian mobile networks, so the performance budget matters.
20. **Constraints:**
    - Static hosting.
    - No server costs.
    - The owner supplies contact details later.

## E. Stack preferences

21. **Chosen tools:** recommend → Next.js 16 (static), TypeScript, Tailwind v4, Motion, Lenis, Embla, lucide-react, Zod, sharp, ffmpeg, Vercel.
22. **Avoid:**
    - a CMS or database
    - jQuery-era sliders
    - GSAP (Motion covers the needs; we want one animation system)
23. **Agent:** Claude Code. It reads `CLAUDE.md`, which points to `AGENTS.md`.

## F. Look and feel

24. **Theme:** light only. Mood: bold, precise, constructive.
25. **Colors:** `#F7DD35` `#000000` `#5C5C5C` `#969696` `#F2F2F2` `#FFFFFF`. **Fonts:** Montserrat (display) and Poppins (body).
26. **References:** `context/design-templates/homepage/home-1..7.png` and `workpage/work-1..4.png`. This is a Behance redesign concept for another construction company, used for layout and style only.
27. **Component library:** none. We use custom components on Tailwind tokens.

## G. Go-to-market

28. **Landing:** the home page is the landing page.
29. **SEO / analytics:**
    - Per-page metadata
    - OG images
    - Sitemap
    - JSON-LD
    - Vercel Analytics
    - No legal pages (there is no data collection).
30. **Known unknowns** (the human supplies these):
    - Phone, WhatsApp number, email and office address
    - Logo
    - Team photos
    - MR Biggs Akobo copy
    - Real testimonials and client-logo permissions
    - Status and year for 6 projects
    - Domain

## Owner decisions (2026-12-01)

- Code lives in a separate repo, `first-method/prolinks-portfolio/`. Raw media stays in the gitignored `media-source/`.
- Testimonials and client logos are built as **TODO slots hidden behind a flag** until real content arrives.
- MR Biggs Akobo is **included with minimal copy**: title, photos and location. The description is a TODO.
- **Video is included in v1.** ffmpeg is installed during the media-pipeline spec.
