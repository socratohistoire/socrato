import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

type CodeRow = { alias: string; code: string | null };

export async function createCodesPdf(groupName: string, rows: readonly CodeRow[]) {
  if (!rows.length) throw new Error("Aucun élève dans ce groupe.");
  const pdf = await PDFDocument.create();
  pdf.setTitle("Socrato — Codes d’accès des élèves");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdf.embedFont(StandardFonts.CourierBold);
  const ink = rgb(.17, .09, .16);
  const muted = rgb(.34, .29, .33);
  const perPage = 32;
  const pages = Math.ceil(rows.length / perPage);
  for (let i = 0; i < pages; i++) {
    const page = pdf.addPage([612, 792]);
    // Les polices standard du PDF ne couvrent pas tous les alphabets des alias.
    async function name(text: string, y: number, width: number, size: number, font = regular) {
      const value = text.normalize("NFC").replace(/\s+/g, " ");
      let length: number;
      try {
        length = font.widthOfTextAtSize(value, size);
      } catch {
        const canvas = document.createElement("canvas");
        canvas.width = width * 4;
        canvas.height = size * 6;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Impression impossible.");
        ctx.font = (font === bold ? "bold " : "") + size * 4 + "px sans-serif";
        ctx.fillText(value, 0, size * 4, canvas.width);
        const image = await pdf.embedPng(canvas.toDataURL());
        page.drawImage(image, { x: 40, y: y - size / 2, width, height: size * 1.5 });
        return;
      }
      page.drawText(value, { x: 40, y, font, size: length > width ? size * width / length : size, color: ink });
    }
    page.drawText("Socrato  /  Codes d’accès des élèves", { x: 40, y: 747, size: 11, font: bold, color: muted });
    page.drawText(`Page ${i+1} / ${pages}`, { x: 499, y: 747, size: 10, font: regular, color: muted });
    await name(groupName, 720, 532, 19, bold);
    page.drawRectangle({ x: 36, y: 687, width: 540, height: 21, color: rgb(.94, .93, .94) });
    page.drawText("Élève", { x: 40, y: 693, size: 10, font: bold, color: ink });
    page.drawText("Code d’accès", { x: 366, y: 693, size: 10, font: bold, color: ink });
    for (const [j, row] of rows.slice(i * perPage, (i + 1) * perPage).entries()) {
      const y = 673 - j * 20;
      await name(row.alias, y, 310, 11);
      page.drawText(row.code || "Code indisponible", {
        x: 366, y, size: row.code ? 12 : 10, font: row.code ? mono : regular, color: row.code ? ink : muted,
      });
      page.drawLine({ start: { x: 36, y: y - 6 }, end: { x: 576, y: y - 6 }, thickness: .5, color: rgb(.8, .78, .8) });
    }
  }
  return pdf.save();
}

export async function downloadCodesPdf(groupName: string, rows: readonly CodeRow[]) {
  const bytes = await createCodesPdf(groupName, rows);
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  const slug = groupName.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  link.download = `codes-${slug || "groupe"}.pdf`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
