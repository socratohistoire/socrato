"use client";
import { useRouter } from "next/navigation";
import type { Paper } from "@/lib/francais/model";
import { Editor } from "../editor";
export function Atelier({ paper }: { paper: Paper }) {
  const router = useRouter();
  return (
    <Editor
      key={JSON.stringify([paper.id, paper.student])}
      paper={paper}
      onBack={() => {
        router.push("/eleve/tableau-de-bord?matiere=francais");
        router.refresh();
      }}
    />
  );
}
