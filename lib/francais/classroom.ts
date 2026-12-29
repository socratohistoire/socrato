import { blank, genres, type Genre, type Paper } from "./model.ts";
import { allCodes, displayOptions, withCodes, type Guidance } from "./targets.ts";

// Une démonstration n'a ni destinataire ni copie enregistrée.
export function classroom(genre: Genre, options: Guidance, instructions = "", title = ""): Paper {
  const guidance = displayOptions(options.codes ? options : withCodes(options, allCodes));
  return {
    id: "classe", student: "", kind: "formative", genre, title: title.trim() || genres[genre],
    instructions: instructions.trim(),
    guidance, pdf: false, draft: blank(), review: null,
    submitted: false, approved: false, reviewed: false, version: 0,
  };
}
