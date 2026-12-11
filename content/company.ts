import type { Company } from "@/types/content";

// Copy is verbatim from context/source/About_Prolinks_and_Team_Profiles.pdf → "About Prolinks".

export const company: Company = {
  name: "Prolinks Projects Limited",
  founded: 2001,
  // PDF: "over 25 years of experience". The UI adds the "+". Not computed from `founded`.
  yearsOfExperience: 25,
  tagline: "Building with Purpose. Delivering with Precision.",
  strapline: "Integrated Design. Construction. Project Delivery.",
  intro: [
    "Established in 2001, Prolinks Projects Limited is a Nigerian multidisciplinary built-environment company with over 25 years of experience in architectural design, construction and project management.",
    "Over the years, we have built our experience through involvement in residential, commercial, institutional, industrial and infrastructure developments. Our work combines architectural expertise, technical knowledge and practical construction experience to deliver functional, well-coordinated and enduring built environments.",
  ],
  whatWeDo: [
    "At Prolinks, we take an integrated approach to project delivery, bringing together design, construction and project management under a coordinated framework. From initial concept and technical development to construction supervision and project completion, we work closely with clients, consultants and contractors to translate development objectives into successful project outcomes.",
    "Our capabilities span architectural design, project management, construction and supervision, turnkey project delivery, and BIM and digital design support.",
  ],
  capabilities: [
    "architectural design",
    "project management",
    "construction and supervision",
    "turnkey project delivery",
    "BIM and digital design support",
  ],
  sectorsServed: ["residential", "commercial", "institutional", "industrial", "infrastructure"],
  approach: [
    "We believe successful projects are built on sound planning, technical excellence, effective coordination and accountability. Every project receives a considered approach shaped by its unique requirements, with a focus on quality, functionality, efficiency and long-term value.",
    "As we look to the future, we continue to strengthen our capabilities through contemporary design methodologies, digital technologies and improved construction practices.",
  ],
};
