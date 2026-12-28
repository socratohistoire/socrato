"use client";

import type { ReactNode } from "react";
import { SectionBCompletion } from "./use-section-b-validation";
import { DeuxiemeIndustrialisationPartieB } from "./deuxieme-industrialisation-partie-b";
import { RevendicationsFemmesPartieB } from "./revendications-femmes-partie-b";
import { BoersPartieB } from "./boers-partie-b";
import { PremiereGuerreMondialePartieB } from "./premiere-guerre-mondiale-partie-b";
import { IndustrialisationPartieB } from "./industrialisation-partie-b";
import { PolitiqueNationalePartieB } from "./politique-nationale-partie-b";
import { MigrationsPartieB } from "./migrations-partie-b";
import { EgliseCatholiquePartieB } from "./eglise-catholique-partie-b";
import type { SECTION_B_ACTIVITIES } from "@/lib/section-b-activities";

const schemas = {
  "deuxieme-industrialisation": DeuxiemeIndustrialisationPartieB,
  "revendications-femmes": RevendicationsFemmesPartieB,
  boers: BoersPartieB,
  "premiere-guerre-mondiale": PremiereGuerreMondialePartieB,
  industrialisation: IndustrialisationPartieB,
  "politique-nationale": PolitiqueNationalePartieB,
  migrations: MigrationsPartieB,
  "eglise-catholique": EgliseCatholiquePartieB,
};

export default function SectionBSession({ template, scope, backHref, onComplete, children }: {
  template: typeof SECTION_B_ACTIVITIES[number]["id"];
  scope: string;
  backHref?: string;
  onComplete: (correct: boolean | null, attempts: number, missedFields?: string[]) => void;
  children: ReactNode;
}) {
  const Schema = schemas[template];
  return <SectionBCompletion.Provider value={onComplete}>
    <Schema storageScope={scope} backHref={backHref} />
    {children}
  </SectionBCompletion.Provider>;
}
