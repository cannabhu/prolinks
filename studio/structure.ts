import type { StructureResolver } from "sanity/structure";

/** One "Projects" list, in display order (`number`). */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Projects")
        .schemaType("project")
        .child(
          S.documentTypeList("project")
            .title("Projects")
            .defaultOrdering([{ field: "number", direction: "asc" }]),
        ),
    ]);
