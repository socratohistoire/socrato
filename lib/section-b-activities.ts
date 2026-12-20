export const SECTION_B_ACTIVITIES = [
  { id: "deuxieme-industrialisation", title: "La deuxième phase d’industrialisation", periodId: "1896-1945", notionId: "deuxieme-phase-d-industrialisation", historicalRecordId: "historical-record:deuxieme-phase-d-industrialisation", href: "/teacher/activities/deuxieme-industrialisation-partie-b" },
  { id: "revendications-femmes", title: "Les revendications des femmes", periodId: "1896-1945", notionId: "luttes-des-femmes", href: "/teacher/activities/revendications-femmes-partie-b" },
  { id: "boers", title: "La guerre des Boers", periodId: "1896-1945", notionId: "statut-du-canada-dans-l-empire-britannique", href: "/teacher/activities/boers-partie-b" },
  { id: "premiere-guerre-mondiale", title: "La Première Guerre mondiale", periodId: "1896-1945", notionId: "premiere-guerre-mondiale", href: "/teacher/activities/premiere-guerre-mondiale-partie-b" },
  { id: "industrialisation", title: "L’industrialisation", periodId: "1840-1896", notionId: "premiere-phase-d-industrialisation", href: "/teacher/activities/industrialisation-partie-b" },
  { id: "politique-nationale", title: "La politique nationale", periodId: "1840-1896", notionId: "politique-nationale", href: "/teacher/activities/politique-nationale-partie-b" },
  { id: "migrations", title: "Les migrations", periodId: "1840-1896", notionId: "migrations", href: "/teacher/activities/migrations-partie-b" },
  { id: "eglise-catholique", title: "L’Église catholique", periodId: "1840-1896", notionId: "presence-de-l-eglise-catholique", href: "/teacher/activities/eglise-catholique-partie-b" },
] as const;
export function getSectionBActivity(questionId: string) {
  return SECTION_B_ACTIVITIES.find(({ id }) => questionId === `section-b:${id}`) ?? null;
}

// Une même séance peut alterner des questions ordinaires et des schémas.
export function isMixedActivity(id: string) {
  return id.startsWith("activity-personal-") || id.startsWith("activity-group-");
}
