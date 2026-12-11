import type { CuratedMedia, MediaRole, OriginalProjectSlug } from "../types/content";

// Which raw files in `media-source/<slug>/` are published, and in which role.
// Read by `npm run media:images`; app code reads `content/media.generated.json`.
//
// Each row is [role, file, name, alt]. `order` is the row's position within
// its role, so reorder by moving rows. A HEIC `file` keeps its original name;
// the pipeline reads its converted JPEG from `.media-cache/converted/`.
// `alt` describes only what is visible. A `video` row may add a fifth element,
// `clip` ({ start, seconds }), which trims the source; use it for clips over ~45 s.

type Clip = { start: number; seconds: number };
type Row = [role: MediaRole, file: string, name: string, alt: string, clip?: Clip];

function rows(list: Row[]): CuratedMedia[] {
  const counters = new Map<MediaRole, number>();
  return list.map(([role, file, name, alt, clip]) => {
    const order = (counters.get(role) ?? 0) + 1;
    counters.set(role, order);
    return clip ? { file, name, role, alt, order, clip } : { file, name, role, alt, order };
  });
}

export const mediaCuration: Record<OriginalProjectSlug, CuratedMedia[]> = {
  "wings-of-shelter": rows([
    ["cover", "New Orimolade.jpg", "front-elevation", "3D render of the front elevation of the twin duplex, with cars parked on the paved forecourt"],
    ["hero", "New Orimolade_Scene 1.jpg", "forecourt-view", "3D render of the duplex from the side of the paved forecourt, with trees and parked cars"],
    ["hero", "1.jpg", "street-view", "3D render of the duplex seen from the street, behind its perimeter fence and gate"],
    ["design", "New Orimolad.jpg", "corner-view", "3D render of the duplex from a corner of the forecourt, showing the angled roof forms"],
    ["design", "Orimolade.jpg", "aerial-view", "Aerial 3D render of the duplex and its paved compound"],
    ["design", "New Orimoladee.jpg", "approach-view", "3D render of the duplex from the access road"],
    ["design", "Bird wings concept.png", "concept-board", "Design concept board with sketches of the elevation and the wing-shaped roof form"],
    ["video", "testt.mp4", "duplex-walkthrough", "3D walkthrough of the duplex, with its angled roofs and green and grey facade, from the access road to the paved forecourt"],
  ]),

  "fedpoly-ede-civil-engineering-lab": rows([
    ["cover", "trtr.jpg", "front-elevation", "3D render of the laboratory's front elevation with landscaped grounds"],
    ["hero", "perspective.jpg", "aerial-perspective", "Aerial 3D render of the laboratory building, car park and landscaping"],
    ["design", "89.jpg", "car-park-view", "3D render of the laboratory seen across the car park"],
    ["design", "frn.jpg", "entrance", "3D render of the main entrance and glazed feature window"],
    ["design", "front near.jpg", "front-approach", "3D render of the front of the building from the access road"],
    ["design", "left.jpg", "side-corner", "3D render of the building's corner, showing the raised roof"],
    ["design", "leftt.jpg", "side-elevation", "3D render of the side elevation across the lawn"],
  ]),

  "hallmark-university": rows([
    ["cover", "Hallmark-1280x720.jpg", "administrative-block", "Completed administrative block behind a landscaped lawn"],
    ["hero", "IGP0784.JPG", "campus-entrance", "Campus buildings with red roofs around a landscaped entrance"],
    ["design", "hu.jpg", "campus-view", "Completed campus buildings and landscaped grounds"],
    ["progress", "information centre-a.JPG", "information-centre-construction", "Two-storey building with its roof on, during construction"],
    ["progress", "communal building-a.JPG", "communal-building-construction", "Blockwork building frame with stacked timber in front, during construction"],
    ["progress", "auditorium - side view-a.JPG", "auditorium-construction", "Side of a long blockwork building with an external stair, during construction"],
    ["progress", "academic block-a.JPG", "academic-block-construction", "Two-storey block with its roof on, during construction"],
    ["progress", "academic block 1.jpg", "academic-block-1-construction", "Two-storey block and porch, with blocks and timber on site"],
    ["progress", "academic block 2-a.JPG", "academic-block-2-construction", "Two-storey block with scaffolding, during construction"],
    ["progress", "academic block 4-a.JPG", "academic-block-4-construction", "Building frame with roof timbers, during construction"],
    ["progress", "DSC01707-a.JPG", "formwork-and-ramp", "Formwork, props and a timber ramp on site during construction"],
    ["progress", "DSC01713-a.JPG", "blocks-under-construction", "Two-storey blocks with red roofs, with earthworks in front"],
  ]),

  "hoslad-office-building": rows([
    ["cover", "makoko_sideview-b.jpg", "side-view", "Multi-storey building frame with blockwork walls, during construction"],
    ["hero", "100_0808.jpg", "corner-view", "Building frame with blockwork and timber props, seen from the street"],
  ]),

  "sidi-ayokas-place": rows([
    ["cover", "1000007683.heic", "front-elevation", "Completed building with dark glazing and red accents, behind its front gate"],
    ["hero", "1000007681.heic", "street-corner-view", "Completed building seen from the street corner"],
    ["hero", "hero-cutout.png", "hero-cutout", "Completed Sidi Ayoka’s Place building cut out from its background"],
    ["hero", "52.jpg", "front-facade", "Completed front facade and gate"],
    ["hero", "1000007684.heic", "street-view", "Completed building seen from the street, with parked cars"],
    ["hero", "sd1.png", "render-street-view", "3D render of the building from the street, with cars and landscaping"],
    ["design", "sd2.jpg", "render-front-elevation", "3D render of the front elevation"],
    ["design", "22e.jpg", "render-aerial", "Aerial 3D render of the building and the surrounding street"],
    ["design", "51.jpg", "facade-at-night", "Front facade lit at night"],
    ["design", "50.JPG", "entrance-at-night", "Ground-floor entrance and steps lit at night"],
    ["design", "48.jpg", "meeting-room", "Finished meeting room with a long table and ceiling lighting"],
    ["design", "1000007688.heic", "car-park-entrance", "Entrance to the car park with a height-limit sign"],
    ["design", "1000007690.heic", "car-park", "Finished car park with striped columns"],
    ["design", "1000007686.heic", "side-view", "Completed building seen from the side street"],
    ["progress", "1.jpg", "site-excavation", "Excavated site with a pump, between neighbouring buildings"],
    ["progress", "9.jpg", "foundation-reinforcement", "Reinforcement cages in the foundation pits"],
    ["progress", "14.jpg", "basement-slab", "Basement slab with starter bars along the perimeter"],
    ["progress", "18.jpg", "basement-formwork", "Formwork panels and timber in the basement"],
    ["progress", "26.jpg", "slab-reinforcement", "Steel reinforcement laid on slab formwork"],
    ["progress", "33.jpg", "upper-slab-reinforcement", "Upper-floor slab reinforcement, with the street skyline behind"],
    ["progress", "1000006594.jpg", "frame-and-props", "Concrete frame on timber props, seen from the street"],
    ["progress", "36.jpg", "frame-scaffolding", "Building frame with scaffolding, seen from the street"],
    ["progress", "37.jpg", "frame-street-corner", "Building frame rising above the street corner"],
    ["progress", "1000007242.jpg", "cladding-start", "Facade framing and scaffolding during construction"],
    ["progress", "43.jpg", "cladding-progress", "Front facade partly clad, with scaffolding on the side"],
    ["progress", "1000007347.jpg", "facade-nearly-complete", "Nearly complete facade, with site hoarding in front"],
    ["video", "Ogundana drive walkthrough.mp4", "street-walkthrough", "3D walkthrough of a multi-storey commercial building with a dark glazed facade, seen from the street with parked cars and landscaping", { start: 8, seconds: 20 }],
    ["video", "1000006032.mp4", "slab-concrete-pour", "Site footage of workers pouring and spreading concrete over a reinforced slab, with neighbouring buildings behind the excavation"],
  ]),

  "bells-lecture-theatre": rows([
    ["cover", "20240523_115836.jpg", "front-elevation", "Completed lecture theatre with brick and cream facade"],
    ["hero", "20240523_115816.jpg", "entrance-view", "Completed lecture theatre entrance seen across the lawn"],
    ["progress", "20220902_133630.jpg", "site-setting-out", "Cleared site with trenches set out for foundations"],
    ["progress", "20221022_135743.jpg", "slab-reinforcement", "Steel reinforcement laid for the ground slab"],
    ["progress", "20221022_140132.jpg", "ground-slab", "Ground slab with blockwork walls around it"],
    ["progress", "20221022_140242.jpg", "blockwork-and-props", "Blockwork and timber props across the site"],
    ["progress", "20221101_123951.jpg", "blockwork-walls", "Blockwork walls rising around the slab"],
    ["progress", "20221101_124036.jpg", "upper-blockwork", "Upper-level blockwork with starter bars"],
    ["progress", "20221101_124327.jpg", "front-wall-rising", "Front wall rising with window openings"],
    ["progress", "20221103_113209.jpg", "frame-from-site", "Building frame seen across the site"],
    ["progress", "20221111_122504.jpg", "front-elevation-frame", "Front elevation frame with tall window openings and props"],
    ["progress", "20221219_093838.jpg", "roof-timbers", "Roof timbers over the blockwork walls"],
    ["progress", "20221219_094037.jpg", "scaffolding", "Building wrapped in scaffolding during construction"],
    ["progress", "20221219_094459.jpg", "steel-roof-trusses", "Steel roof trusses over the auditorium space"],
  ]),

  "bells-chemical-laboratory": rows([
    ["cover", "1000007171.jpg", "front-elevation", "Completed laboratory with brick facade, trees and a new kerbed forecourt"],
    ["hero", "1000007180.jpg", "laboratory-interior", "Finished laboratory with rows of white benches"],
    ["hero", "1000007046.jpg", "corner-view", "Brick corner of the building with tall windows"],
    ["design", "1000007045.jpg", "bench-rows", "Laboratory benches under ceiling fans and windows"],
    ["design", "1000007093.jpg", "front-view", "Brick front elevation seen across the site"],
    ["design", "1000007016.jpg", "side-view", "Brick side wall of the building"],
    ["design", "1000007172.jpg", "forecourt-view", "Building and forecourt seen from the side"],
    ["design", "1000007095.jpg", "corner-elevation", "Corner of the brick facade with palms"],
    ["progress", "1000006384.jpg", "foundation-trenches", "Foundation trenches dug in red soil"],
    ["progress", "1000006497.jpg", "foundation-blockwork", "Foundation blockwork with backfill"],
    ["progress", "1000006532.jpg", "foundation-layout", "Foundation walls laid out across the site"],
    ["progress", "1000006685.jpg", "slab-reinforcement", "Steel reinforcement laid for a floor slab"],
    ["progress", "1000006759.jpg", "columns", "Concrete columns rising from the upper floor"],
    ["progress", "1000006812.jpg", "truss-fabrication", "Steel roof trusses being fabricated on the floor"],
    ["progress", "1000006833.jpg", "roof-trusses", "Steel roof trusses installed over the walls"],
    ["progress", "1000006902.jpg", "roof-trusses-detail", "Red steel roof trusses against the sky"],
    ["progress", "1000006874.jpg", "frame-and-timber", "Building frame with timber stacked in front"],
    ["progress", "1000006918.jpg", "scaffolding", "Building wrapped in scaffolding with the roof sheeted"],
    ["progress", "1000006957.jpg", "brick-cladding", "Brick cladding going up on the facade"],
    ["progress", "1000006996.jpg", "facade-scaffolding", "Brick facade with scaffolding, during construction"],
  ]),

  "unilorin-faculty-of-law": rows([
    ["cover", "PS APPROACH.jpg", "front-approach", "3D render of the Faculty of Law building's front approach"],
    ["hero", "SITE LAYOUT 5.jpg", "render-site-view", "3D render of the buildings around a landscaped car park"],
    ["hero", "IMG-20241022-WA0003.jpg", "completed-front", "Completed Faculty of Law building behind a new car park"],
    ["hero", "IMG-20241027-WA0001.jpg", "completed-side", "Completed building seen from the side of the car park"],
    ["design", "SITE LAYOUT 4.jpg", "render-aerial", "Aerial 3D render of the site, buildings and car park"],
    ["design", "SITE LAYOUT 1.jpg", "render-street-view", "3D render of the buildings seen from the road"],
    ["design", "PS SIDE.jpg", "render-side", "3D render of the building's side elevation"],
    ["design", "PS SIDE 2.jpg", "render-corner", "3D render of the building's corner"],
    ["design", "Library Approach.jpg", "library-render-front", "3D render of the library front elevation"],
    ["design", "Library Side 1.jpg", "library-render-side", "3D render of the library from the side"],
    ["design", "Library rear.jpg", "library-render-rear", "3D render of the library rear with its ramp"],
    ["design", "Moot side 2.jpg", "moot-court-render", "3D render of the moot court from the side"],
    ["design", "IMG-20241022-WA0002.jpg", "moot-court-completed", "Completed moot court building"],
    ["design", "IMG-20240530-WA0009.jpg", "moot-court-entrance", "Completed entrance with yellow walls and grey fins"],
    ["design", "IMG-20240530-WA0007.jpg", "moot-court-side", "Completed building with yellow walls seen from the side"],
    ["design", "IMG-20241027-WA0004.jpg", "completed-buildings", "Completed buildings around the new car park"],
    ["progress", "IMG-20240112-WA0023.jpg", "early-frame", "Building frame rising on a cleared site"],
    ["progress", "IMG-20240112-WA0025.jpg", "frame-and-props", "Concrete frame on timber props"],
    ["progress", "IMG-20240112-WA0032.jpg", "formwork", "Formwork and timber props on the upper level"],
    ["progress", "IMG-20240112-WA0036.jpg", "front-scaffolding", "Front elevation with scaffolding"],
    ["progress", "IMG-20240112-WA0038.jpg", "roof-structure", "Roof structure over the blockwork hall"],
    ["progress", "IMG-20240325-WA0014.jpg", "facade-rendering", "Rendered facade with scaffolding"],
    ["progress", "IMG-20240325-WA0016.jpg", "roofed-block", "Two-storey block with its roof on, wrapped in scaffolding"],
    ["progress", "IMG-20240417-WA0014(1).jpg", "block-and-water-tower", "Building in scaffolding beside a steel water tower"],
    ["progress", "IMG-20240530-WA0013.jpg", "front-in-scaffolding", "Front elevation in scaffolding"],
    ["progress", "IMG-20240530-WA0016.jpg", "corner-in-scaffolding", "Building corner wrapped in scaffolding"],
    ["progress", "IMG-20241007-WA0026.jpg", "finishing-works", "Finishing works on the front entrance"],
    ["progress", "IMG-20241018-WA0004.jpg", "external-works", "External works in front of the completed building"],
  ]),

  "westgate-mall": rows([
    ["cover", "IMG-20171214-WA0000.jpg", "completed-building", "Completed building with a blue glass facade"],
    ["hero", "IMG-20190916-WA0022.jpg", "street-view", "Completed glass-fronted building seen from the street"],
    ["design", "20181101_140039.jpg", "store-interior", "Finished retail interior with chequered floor and lit ceiling"],
    ["design", "20181101_140110.jpg", "store-aisles", "Finished retail interior with display counters"],
    ["progress", "20131227_141932.jpg", "first-floor-props", "Concrete frame on timber props during construction"],
    ["progress", "20140106_112757.jpg", "frame-from-road", "Concrete frame seen from the road"],
    ["progress", "20140404_134137.jpg", "upper-floors", "Upper floors rising with scaffolding"],
    ["progress", "20140509_154832 - Copy.jpg", "curved-frame", "Curved concrete frame on timber props"],
    ["progress", "WP_20150310_001.jpg", "frame-wrapped", "Multi-storey frame wrapped for cladding"],
    ["progress", "IMG_20151026_160426.jpg", "frame-complete", "Multi-storey frame with scaffolding seen from the road"],
  ]),

  "casa-victoria": rows([
    ["cover", "Image_6.jpg", "corner-view", "3D render of the duplex from the corner, showing the penthouse level"],
    ["hero", "Image_4.jpg", "street-view", "3D render of the duplex from the street, with cars in front"],
    ["design", "Image_7.jpg", "rear-corner", "3D render of the duplex from the rear corner"],
    ["design", "Image_5.jpg", "side-elevation", "3D render of the duplex side elevation across the lawn"],
  ]),

  "mr-biggs-akobo": rows([
    ["cover", "akobo 2 030.jpg", "completed-building", "Completed two-storey building with a yellow facade and signage"],
    ["hero", "akobo 2 002.jpg", "street-view", "Completed building seen across the road"],
    ["hero", "akobo 2 046.jpg", "entrance", "Front entrance with signage and a red canopy"],
    ["design", "akobo 2 004.jpg", "side-view", "Completed building seen from the side, with the forecourt"],
    ["design", "akobo 2 032.jpg", "dining-area", "Finished dining area with serving counters"],
    ["design", "akobo 2 015.jpg", "interior-hall", "Finished interior hall with a chequered floor"],
    ["design", "akobo 2 044.jpg", "rear-annexe", "Single-storey annexe behind the main building"],
    ["design", "akobo 2 039.jpg", "car-park", "Car park in front of the building"],
    ["design", "akobo 2 010.jpg", "rear-stair", "Rear elevation with an external stair"],
    ["progress", "AKOBO PICTURE 031.jpg", "ground-slab", "Ground slab with a water tower on site"],
    ["progress", "AKOBO PICTURE 053.jpg", "formwork", "Timber formwork for the slab"],
    ["progress", "AKOBO PICTURE 057.jpg", "slab-reinforcement", "Slab reinforcement over timber formwork"],
    ["progress", "AKOBO PICTURE 062.jpg", "upper-slab", "Upper slab reinforcement being tied"],
  ]),
};
