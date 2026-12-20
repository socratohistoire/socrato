import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { presentationResponse } from "../presentation-response";
import { treveSlides } from "./descriptions";

export function GET(request: Request) {
  return presentationResponse(request, {
    title: "La trêve de Noël de 1914",
    fallbackName: "treve-noel-1914",
    slides: treveSlides,
    readSlide: number => readFile(join(process.cwd(), "app/teacher/anecdotes/treve-noel-1914/slides", `slide-${number}.webp`)),
    readPresentation: () => readFile(join(process.cwd(), "app/teacher/anecdotes/treve-noel-1914/treve-noel-1914.pptx")),
  });
}
