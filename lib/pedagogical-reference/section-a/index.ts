import PolitiqueInterieureCanadienne from "./politique-interieure-canadienne.ts";
import RoleDesFemmes from "./role-des-femmes.ts";
import ExploitationsAgricoles from "./exploitations-agricoles.ts";
import IndustrieForestiere from "./industrie-forestiere.ts";
import ActeUnion from "./acte-union.ts";
import GouvernementResponsable from "./gouvernement-responsable.ts";
import EconomieColoniale from "./economie-coloniale.ts";
import AffairesIndiennes from "./affaires-indiennes.ts";
import ActeDeLAmeriqueDuNordBritannique from "./acte-de-l-amerique-du-nord-britannique.ts";
import RelationsFederalesProvinciales from "./relations-federales-provinciales.ts";
import PolitiqueNationale from "./politique-nationale.ts";
import Migrations from "./migrations.ts";
import PresenceDeLEgliseCatholique from "./presence-de-l-eglise-catholique.ts";
import ManifestationsSocioculturelles from "./manifestations-socioculturelles.ts";
import PremierePhaseDIndustrialisation from "./premiere-phase-d-industrialisation.ts";
import MouvementSyndical from "./mouvement-syndical.ts";
import FluxMigratoires from "./flux-migratoires.ts";
import MilieuxUrbains from "./milieux-urbains.ts";
import DeuxiemePhaseDIndustrialisation from "./deuxieme-phase-d-industrialisation.ts";
import StatutDuCanadaDansLEmpireBritannique from "./statut-du-canada-dans-l-empire-britannique.ts";
import SecondeGuerreMondiale from "./seconde-guerre-mondiale.ts";
import PremiereGuerreMondiale from "./premiere-guerre-mondiale.ts";
import type { GuideBank } from "./types.ts";

const guides: GuideBank = {
  ...PolitiqueInterieureCanadienne,
  ...RoleDesFemmes,
  ...ExploitationsAgricoles,
  ...IndustrieForestiere,
  ...ActeUnion,
  ...GouvernementResponsable,
  ...EconomieColoniale,
  ...AffairesIndiennes,
  ...ActeDeLAmeriqueDuNordBritannique,
  ...RelationsFederalesProvinciales,
  ...PolitiqueNationale,
  ...Migrations,
  ...PresenceDeLEgliseCatholique,
  ...ManifestationsSocioculturelles,
  ...PremierePhaseDIndustrialisation,
  ...MouvementSyndical,
  ...FluxMigratoires,
  ...MilieuxUrbains,
  ...DeuxiemePhaseDIndustrialisation,
  ...StatutDuCanadaDansLEmpireBritannique,
  ...SecondeGuerreMondiale,
  ...PremiereGuerreMondiale,
};

export function sectionAGuide(id: string) {
  return Object.hasOwn(guides, id) ? guides[id] : undefined;
}

export function partHint(id: string, documentIds: readonly string[], index: number, level: 1 | 2) {
  const part = sectionAGuide(id)?.[index];
  if (!part) return;
  const [, refs, first, second] = part;
  const numbers = refs.map(ref => documentIds.indexOf(ref) + 1).filter(Boolean);
  if (numbers.length !== refs.length) return { text: first };
  const prefix = !numbers.length ? "" : numbers.length === 1
    ? "Document " + numbers[0] + " — "
    : "Documents " + numbers.join(", ") + " — ";
  return { text: level === 1 ? first : prefix + second, documentId: refs[0] };
}

export function introductoryHints(id: string, documentIds: readonly string[]) {
  const first = partHint(id, documentIds, 0, 1);
  const second = partHint(id, documentIds, 0, 2);
  if (first && second) return { 1: first.text, 2: second.text };
}
