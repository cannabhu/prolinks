import type { ProjectSlug } from "@/types/content";

// The cut-out standing at the footer's right edge, in place of the template's crane (whose imagery
// we never use). A transparent PNG made with macOS Vision from westgate-mall `frame-complete`
// (IMG_20151026_160426.jpg), saved as `media-source/westgate-mall/footer-cutout.png`.
// In the Studio it is a Westgate Mall hero image named `footer-cutout`, with "Home page only" on,
// so it never appears in the project's slider. Until it is uploaded the footer shows no image.
export const footerImage: { slug: ProjectSlug; name: string } = { slug: "westgate-mall", name: "footer-cutout" };
