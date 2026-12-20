import { requireTeacherActor } from "@/lib/authentication/teacher-session";

type Presentation = {
  title: string;
  fallbackName: string;
  slides: readonly string[];
  readSlide: (number: number) => Promise<Uint8Array<ArrayBuffer>>;
  readPresentation: () => Promise<Uint8Array<ArrayBuffer>> | ReadableStream<Uint8Array>;
};

export async function presentationResponse(request: Request, deck: Presentation) {
  await requireTeacherActor();
  const slide = new URL(request.url).searchParams.get("slide");
  if (slide !== null) {
    if (!/^[1-9][0-9]*$/.test(slide) || Number(slide) > deck.slides.length) {
      return new Response(null, { status: 404 });
    }
    const image = await deck.readSlide(Number(slide));
    return new Response(image, {
      headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store" },
    });
  }

  const presentation = await deck.readPresentation();
  const filename = encodeURIComponent(deck.title + ".pptx");
  return new Response(presentation, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": `attachment; filename="${deck.fallbackName}.pptx"; filename*=UTF-8''${filename}`,
      "Cache-Control": "private, no-store",
    },
  });
}
