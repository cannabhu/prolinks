import type { Project } from "@/types/content";

// Copy is verbatim from context/source/Prolinks_Project_Portfolio.pdf.
// overview = "Location and Project Type", scope = "Prolinks’ Role and Scope of Work",
// brief = "The Brief or Challenge", process = "Design and Construction Process".
// Values the PDF does not state are "unconfirmed", null or "TODO" (see progress-tracker.md).

export const projects: Project[] = [
  {
    slug: "wings-of-shelter",
    number: 1,
    title: "Wings of Shelter",
    subtitle: "Twin four-bedroom semi-detached duplex",
    sector: "residential",
    location: "Adeniyi Jones, Ikeja, Lagos",
    status: "unconfirmed",
    year: null,
    roles: ["Architectural design", "Statutory approvals"],
    overview:
      "A contemporary twin four-bedroom semi-detached duplex development featuring a basement recreational space and pent-floor balcony.",
    scope:
      "Architectural concept design, detailed design and documentation, statutory approval drawings, and planning approval coordination with the Lagos State Government and relevant agencies.",
    brief:
      "The brief called for a twin four-bedroom duplex with a pent-floor balcony and basement recreational space. The significant difference in ground levels towards the rear of the site presented an opportunity to incorporate a basement into the design.",
    process:
      "Prolinks developed a contemporary architectural concept inspired by the outstretched wings of a bird, translating the symbolism of shelter and protection into a distinctive roof form. The design incorporated the site’s natural topography and was developed through detailed architectural documentation and statutory planning approval.",
    featured: false,
  },
  {
    slug: "fedpoly-ede-civil-engineering-lab",
    number: 2,
    title: "Federal Polytechnic, Ede — Civil Engineering Laboratory",
    subtitle: "Civil Engineering Laboratory",
    sector: "institutional",
    location: "Ede, Osun State",
    funding: "TETFund",
    status: "unconfirmed",
    year: null,
    roles: ["Prime Consultant", "Architectural design", "Project management", "Construction supervision"],
    overview:
      "A purpose-designed Civil Engineering Laboratory for the Federal Polytechnic, Ede, Osun State. The project was funded by the Tertiary Education Trust Fund (TETFund).",
    scope:
      "Prolinks served as Prime Consultant, providing architectural design, multidisciplinary consultancy coordination, project management and construction supervision, working alongside the appointed specialist consultants and building contractor.",
    brief:
      "The project involved developing a dedicated laboratory facility to support the Federal Polytechnic’s Civil Engineering programme, providing an appropriate environment for practical learning, technical instruction and laboratory-based activities.",
    process:
      "Prolinks led the design and consultancy process, coordinating the various technical disciplines to achieve an integrated project solution. As Prime Consultant, the firm also provided project management and construction oversight from design through construction.",
    featured: false,
  },
  {
    slug: "hallmark-university",
    number: 3,
    title: "Hallmark University — Take-off Campus",
    subtitle: "Administrative Building, Auditorium and Research Centre",
    sector: "institutional",
    location: "Itele-Ijebu, Ogun State",
    funding: "Private development",
    status: "unconfirmed",
    year: null,
    roles: ["Building contractor"],
    overview:
      "An institutional development at Hallmark University, Itele-Ijebu, Ogun State, involving multiple facilities for the university’s take-off campus. The project was privately funded.",
    scope:
      "Prolinks Projects Ltd served as the building contractor, undertaking construction of several key campus facilities, including the Administrative Building, Auditorium and Research Centre, alongside construction coordination.",
    brief:
      "The project involved delivering essential academic, administrative and research infrastructure to support the establishment and initial operations of the university.",
    process:
      "Prolinks coordinated and executed construction works across the various facilities, managing on-site construction activities and coordinating building operations to deliver functional institutional spaces in line with the university’s development requirements.",
    featured: true,
  },
  {
    slug: "hoslad-office-building",
    number: 4,
    title: "Hoslad Global Concept Office Building",
    subtitle: "Three-storey commercial office development",
    sector: "commercial",
    location: "Yaba, Lagos",
    status: "unconfirmed",
    year: null,
    roles: ["Architectural design", "Statutory approvals", "Construction"],
    overview:
      "A three-storey commercial office development for Hoslad Global Concept, located on a corner plot in Yaba, Lagos, comprising multiple office spaces across its floors.",
    scope: "Architectural design, statutory approval documentation and building construction.",
    brief:
      "The brief was to develop a multi-level commercial building accommodating different office spaces. Its location on a corner plot within a busy urban environment presented significant construction and site logistics challenges.",
    process:
      "Prolinks handled the architectural design and statutory approval process before undertaking construction. Particular attention was given to site logistics, construction coordination and efficient execution within the constraints of the busy urban setting.",
    featured: false,
  },
  {
    slug: "sidi-ayokas-place",
    number: 5,
    title: "Sidi Ayoka’s Place",
    subtitle: "Four-storey commercial development with basement and penthouse",
    sector: "commercial",
    location: "Ikeja, Lagos State",
    status: "unconfirmed",
    year: null,
    roles: ["Architectural design", "Construction", "Project management"],
    overview:
      "A four-storey commercial development with a basement and penthouse, located in Ikeja, Lagos State.",
    scope: "Architectural design, building construction and overall project management.",
    brief:
      "The project involved delivering a contemporary multi-level commercial development, requiring careful coordination of architectural, structural and building services elements, alongside cost and programme management.",
    process:
      "Prolinks managed the project from design through construction and delivery, overseeing procurement, site execution, quality control and coordination of specialist building systems. Particular attention was given to procurement planning and cost management amid significant material price fluctuations and equipment delivery constraints.",
    featured: true,
  },
  {
    slug: "bells-lecture-theatre",
    number: 6,
    title: "Bells University — 500-Seater Lecture Theatre",
    subtitle: "500-seater lecture theatre",
    sector: "institutional",
    location: "Bells University of Technology, Ota, Ogun State",
    status: "completed",
    year: 2022,
    roles: ["Building contractor"],
    overview:
      "A 500-seater lecture theatre at Bells University of Technology, Ota, Ogun State, designed to support teaching, lectures and large-scale academic gatherings.",
    scope: "Building construction and construction coordination.",
    brief:
      "The project involved constructing a large-capacity lecture facility on a steeply sloping site, presenting significant challenges in ground-level integration, structural execution and site logistics.",
    process:
      "Prolinks undertook the construction works, coordinating site activities and managing the technical demands of building on challenging terrain. Delivered in 2022, the project marked the firm’s first major engagement with Bells University and was completed on schedule.",
    featured: false,
  },
  {
    slug: "bells-chemical-laboratory",
    number: 7,
    title: "Bells University — Chemical Laboratory",
    subtitle: "500-student-capacity chemical laboratory",
    sector: "institutional",
    location: "Bells University of Technology, Ota, Ogun State",
    status: "completed",
    year: 2024,
    roles: ["Building contractor"],
    overview:
      "A 500-student-capacity Chemical Laboratory facility comprising laboratory spaces across two floors, with supporting offices and service areas.",
    scope: "Building contractor, responsible for construction execution and on-site coordination.",
    brief:
      "The project involved delivering a specialised academic laboratory facility equipped to support practical chemical sciences education. Key requirements included fume extraction systems, laboratory gas installations, fire alarm and firefighting systems. Construction was further challenged by significant increases in the prices of major building materials during execution.",
    process:
      "Prolinks coordinated and executed the building works, including the integration of specialised laboratory installations and safety systems. Despite material price escalations during construction, the project was completed in 2024 and subsequently commissioned in 2025 by former Nigerian President, Chief Olusegun Obasanjo.",
    featured: true,
  },
  {
    slug: "unilorin-faculty-of-law",
    number: 8,
    title: "University of Ilorin — Faculty of Law Facilities",
    subtitle: "Faculty of Law Library, Professorial Suites and Moot Court",
    sector: "institutional",
    location: "University of Ilorin, Ilorin, Kwara State",
    funding: "TETFund",
    status: "completed",
    year: 2023,
    roles: ["Prime Consultant", "Architectural design", "Project management", "Construction supervision"],
    overview:
      "A multi-facility institutional development at the University of Ilorin, comprising the Faculty of Law Library, Professorial Suites and Moot Court. The project was funded by TETFund.",
    scope:
      "Prolinks Projects Ltd served as Prime Consultant, providing architectural design, multidisciplinary consultancy coordination, project management and construction supervision.",
    brief:
      "The project involved delivering specialised academic facilities to support legal education, research and professional training. Key challenges included funding constraints and the coordination of three separate building contractors working simultaneously across the project site.",
    process:
      "Prolinks led the design and consultancy team, while maintaining a substantial site management and supervision team to coordinate the three contractors, monitor construction progress and ensure quality delivery. Construction was completed in 2023, with the facilities subsequently included in the symbolic commissioning of university projects by President Bola Ahmed Tinubu on 22 October 2024.",
    featured: true,
  },
  {
    slug: "westgate-mall",
    number: 9,
    title: "Westgate Mall",
    subtitle: "Mixed-use commercial development",
    sector: "commercial",
    location: "Isheri, Lagos State",
    status: "unconfirmed",
    year: null,
    roles: ["Architectural design", "Statutory approvals", "Construction", "Project management"],
    overview:
      "A multi-level mixed-use commercial development comprising a basement car park and four floors of commercial spaces accommodating retail outlets, a pharmacy and other business activities.",
    scope:
      "Architectural design, statutory approval documentation, building construction and overall project management.",
    brief:
      "The project involved translating the client’s commercial vision into a functional multi-level development. Construction was complicated by the site’s tight footprint, dense urban setting and regulatory requirements governing building activities.",
    process:
      "Prolinks handled the architectural design, statutory approval process and overall construction delivery, coordinating specialist subcontractors responsible for mechanical and electrical services, lift installations and other building support systems. Particular attention was given to site management, regulatory compliance and multidisciplinary coordination.",
    featured: false,
  },
  {
    slug: "casa-victoria",
    number: 10,
    title: "Casa Victoria",
    subtitle: "Five-bedroom duplex with penthouse and rooftop terrace",
    sector: "residential",
    location: "Lagos Mainland, Lagos State",
    status: "ongoing",
    year: 2026,
    roles: ["Architectural design", "Statutory approvals", "Construction", "Project management"],
    overview:
      "A contemporary five-bedroom duplex with a penthouse and rooftop terrace, located on Lagos Mainland, Lagos State.",
    scope:
      "Architectural design, statutory approval documentation, building construction and overall project management.",
    brief:
      "The brief called for a luxury contemporary residence combining functionality, aesthetics and spaces for family living and entertainment. The development incorporates a home office, private gym and rooftop terrace within a relatively compact 300 sqm site.",
    process:
      "Prolinks developed a contemporary architectural solution that maximises the available site area while integrating the client’s lifestyle requirements. The design features articulated façades, expansive glazing, balconies and carefully planned interior and outdoor spaces. Construction commenced in 2026 and is ongoing.",
    featured: true,
  },
  {
    slug: "mr-biggs-akobo",
    number: 11,
    title: "MR Biggs Akobo",
    subtitle: "TODO",
    sector: "commercial",
    location: "Akobo",
    status: "unconfirmed",
    year: null,
    roles: ["TODO"],
    overview: "TODO",
    scope: "TODO",
    brief: "TODO",
    process: "TODO",
    featured: false,
  },
];
