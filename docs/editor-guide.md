# Editor guide: adding projects to the Prolinks website

This guide is for Prolinks staff who add or update projects on the website. You don't need any technical knowledge. Everything happens in the **Studio**, a web page where you edit the projects.

## 1. Getting in

- **Studio address:** TODO (ask the developer; it ends in `.sanity.studio`). Bookmark it.
- Sign in with the account you were invited with. If you don't have access, ask TODO (owner).
- **Take care:** on the free plan, every editor has full rights. Anyone can delete a project or remove another person. If you are unsure, ask before deleting anything.

## 2. Add a project

1. In the Studio, open **Projects** and press the **+** (create) button.
2. Fill in the three tabs: **Details**, **Story**, and **Photos and videos**. Fields marked as required must be filled before you can publish.

### Details tab

| Field | What to enter |
| --- | --- |
| **Title** | The project name, for example *Casa Victoria*. |
| **Page address** | Press **Generate** to make it from the title. It becomes the end of the web address: `/work/casa-victoria`. **It can't change after you publish**, so check the spelling first. |
| **Display order** | Filled in for you. Projects are listed lowest number first. Each project needs its own number. |
| **Subtitle** | One line about the building, for example *Twin four-bedroom semi-detached duplex*. |
| **Sector** | Residential, Commercial or Institutional. |
| **Status** | Completed, Ongoing or Unconfirmed. Keep **Unconfirmed** until the status is confirmed: those projects appear only under "All" on the Work page. |
| **Location** | For example *Ede, Osun State*. |
| **Funding (optional)** | For example *TETFund* or *Private development*. Leave it empty if you don't know. |
| **Year (optional)** | Only if confirmed. Leave it empty otherwise. |
| **Prolinks' roles** | Short role names, one at a time, for example *Architectural design*, *Project management*. |
| **Featured on the home page** | Turn on to show the project in the slider at the top of the home page. |

### Story tab

Four sections, each a short paragraph or two: **Overview**, **Role and scope**, **Brief**, **Process**.

If you don't know a section yet, write `TODO` (in capitals). The website hides it until you fill it in.

## 3. Photos

### Before you take or send photos: turn off location

Phone photos usually record **where they were taken**. Anyone can download a photo from the website, including that location. Turn it off on the phone **before** taking site photos.

- **iPhone:** Settings → Privacy & Security → Location Services → Camera → **Never**.
- **iPhone, for a photo you already took:** in Photos, select it, tap Share, tap **Options** at the top, turn off **Location**, then tap Done. Save or send that copy.
- **Samsung Galaxy:** open the Camera app → Settings (gear) → turn off **Location tags**.
- **Google Pixel:** open the Camera app → Settings → More settings → turn off **Save location**.
- **Other Android phones:** look in the Camera app's settings for "location" and turn it off.

Turning it off only affects new photos. Photos taken before still have their location.

If the Studio shows **"This photo has GPS location in it"**, the photo still has its location. Remove the photo from the project, make a copy without location (above), and upload that copy. Then tell the developer, so the first upload is deleted from the server.

### Which section a photo goes in

| Section | What it is for | How many |
| --- | --- | --- |
| **Cover image** | The main photo, used on project cards and as the first slide of the project page. Choose the best finished or 3D view. | exactly 1 |
| **Hero images** | The slider at the top of the project page, after the cover. | 1 to 5 |
| **Design images** | Renders and finished views, shown in the gallery. | up to 12 |
| **Construction progress images** | Site photos for the "Process of construction" section. | up to 12 |

- **Size:** use photos **at least 1280 pixels wide**. Smaller ones look blurry on large screens, and the Studio warns you. Photos straight from a phone are fine; photos saved from WhatsApp are often too small.
- **Order:** drag photos to reorder them. The first one shows first.
- **Name:** every photo needs a short name in lowercase with hyphens, for example `front-elevation`. Names must be unique within the project. Don't rename a photo without a reason (see section 7).
- **Crop and focus point:** open a photo and use the crop button.
  - The **crop** cuts the photo everywhere it is shown.
  - The **focus point** (the circle) is used when the photo is cut to a wide shape for sharing on social media and in messages. Put it on the building.
- **Home page only** (hero images only): turn it on for a photo made just for the home page, such as a cut-out with a transparent background. It never appears in the project's slider.

### Alt text

Every photo needs **alt text**: a short description of what the photo shows. Screen readers read it aloud to people who can't see the photo, and search engines use it.

- Describe what is visible: the building, the stage of work, what is around it.
- Don't start with "Image of" or "Photo of".
- 10 to 200 characters. One sentence is usually right.

Good examples from the site:

- *3D render of the front elevation of the twin duplex, with cars parked on the paved forecourt*
- *Upper-floor slab reinforcement, with the street skyline behind*
- *Laboratory benches under ceiling fans and windows*

Poor examples:

- *IMG_4032* (a file name, not a description)
- *Photo of building* (says nothing useful)
- *Our amazing award-winning project, the best in Lagos* (describes an opinion, not what is visible)

## 4. Videos

- **Rules:** MP4 only, **25 MB or less**, up to **2** per project. The website plays videos without sound.
- **Location:** phone videos record location too. Turn it off on the phone first (section 3), and in HandBrake (below).
- **Compress with HandBrake** (free, from handbrake.fr):
  1. Open the video in HandBrake.
  2. **Preset:** General → **Fast 720p30**.
  3. **Audio** tab: remove every audio track.
  4. **Summary** tab: turn on **Web Optimized**, and turn **off** **Passthru Common Metadata**. That setting would copy the phone's location into the new file.
  5. Press **Start**. If the new file is still over 25 MB, trim the clip in HandBrake (**Range**, at the top) and try again.
  6. If it doesn't work, send the original video to the developer, who can compress it.
- **Upload:** in **Videos**, add an item and fill in:
  - **Video file (MP4, up to 25 MB)**: the compressed file.
  - **Poster image**: a still frame shown before the video plays, in the same shape as the video (landscape or portrait). A screenshot of the video is fine. It must not carry location either.
  - **Alt text** and **Name**, as for photos.

## 5. Publish and go live

- Your changes are saved as a **draft** while you type. Nobody outside the Studio sees a draft.
- Press **Publish** to make it final. The Studio won't publish while a required field is empty or a photo is flagged; the messages tell you what to fix.
- **When does the website change?** For now, after you publish, **tell the developer**, who updates the website. (Soon this will happen by itself within a few minutes of publishing.)

## 6. Change or remove a project

- **Change:** edit the project and press **Publish** again.
- **Hide it from the website:** use **Unpublish** in the menu next to the Publish button. It stays in the Studio, so you can publish it again later.
- **Remove it completely:** use **Delete** in the same menu. This can't be undone.
- The **Page address** of a published project can't change. To move a project to a new address, create a new project and delete the old one.

## 7. Photos the developer has chosen for the home page

Some photos on the home page, the About page and the share image are chosen by the developer, by project and photo **Name**. If you rename or delete one of these, the website shows that project's cover instead until the developer updates the choice. Please don't rename or delete these without telling the developer.

| Where it appears | Project | Photo name |
| --- | --- | --- |
| Home page, top image | Sidi Ayoka's Place | `hero-cutout` |
| Home page, About section | Sidi Ayoka's Place | `upper-slab-reinforcement` |
| Home page, numbers section | Westgate Mall | `upper-floors` |
| Home page, Residential card | Wings of Shelter | `front-elevation` |
| Home page, Commercial card | Sidi Ayoka's Place | `render-front-elevation` |
| Home page, Institutional card | University of Ilorin, Faculty of Law | `front-approach` |
| Home page, Previous work | University of Ilorin, Faculty of Law | `render-aerial`, `render-corner`, `library-render-front` |
| Home page, Previous work | Bells University, Chemical Laboratory | `front-elevation`, `bench-rows` |
| Home page, Previous work | Bells University, Lecture Theatre | `front-elevation`, `entrance-view` |
| About page, top banner | Bells University, Chemical Laboratory | `brick-cladding` |
| Shared links (home, Work, About, Contact) | Casa Victoria | `corner-view` |

The Previous work section shows **Completed** projects only. If you change one of these projects to another status, its photos leave that section.

## 8. Help

- Questions about content: TODO (owner).
- Something looks broken on the website, or the Studio shows an error you can't fix: TODO (developer contact).
