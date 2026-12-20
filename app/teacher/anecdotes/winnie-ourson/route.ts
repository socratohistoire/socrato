import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { winnieSlides } from "./descriptions";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";

export async function GET(request: Request) {
  await requireTeacherActor();
  const slide = new URL(request.url).searchParams.get("slide");
  if (slide !== null) {
    if (!/^[1-9][0-9]*$/.test(slide) || Number(slide) > winnieSlides.length) {
      return new Response(null, { status: 404 });
    }
    const image = await readFile(join(process.cwd(), "app/teacher/anecdotes/winnie-ourson/slides", `slide-${slide}.webp`));
    return new Response(image, {
      headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store" },
    });
  }

  const presentation = await readFile(join(process.cwd(), "app/teacher/anecdotes/winnie-ourson/winnie-ourson.pptx"));
  const filename = encodeURIComponent("La véritable histoire de Winnie l’ourson.pptx");
  return new Response(presentation, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": `attachment; filename="Winnie-ourson.pptx"; filename*=UTF-8''${filename}`,
      "Cache-Control": "private, no-store",
    },
  });
}
