import { createReadStream } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { presentationResponse } from "../presentation-response";
import { magogSlides, magogTitle } from "./descriptions";

export function GET(request: Request) {
  return presentationResponse(request, {
    title: magogTitle,
    fallbackName: "conscrits-magog",
    slides: magogSlides,
    readSlide: number => readFile(join(process.cwd(), "app/teacher/anecdotes/conscrits-magog/slides", `slide-${number}.webp`)),
    // Le fichier original dépasse la limite des réponses non diffusées de Vercel.
    readPresentation: () => Readable.toWeb(createReadStream(
      join(process.cwd(), "app/teacher/anecdotes/conscrits-magog/conscrits-magog.pptx")
    )) as ReadableStream<Uint8Array>,
  });
}
