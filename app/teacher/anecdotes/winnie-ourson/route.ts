import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { presentationResponse } from "../presentation-response";
import { winnieSlides } from "./descriptions";

export function GET(request: Request) {
  return presentationResponse(request, {
    title: "La véritable histoire de Winnie l’ourson",
    fallbackName: "Winnie-ourson",
    slides: winnieSlides,
    readSlide: number => readFile(join(process.cwd(), "app/teacher/anecdotes/winnie-ourson/slides", `slide-${number}.webp`)),
    readPresentation: () => readFile(join(process.cwd(), "app/teacher/anecdotes/winnie-ourson/winnie-ourson.pptx")),
  });
}
