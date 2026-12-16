import type { SectionBTemplate } from "./section-b-validation.ts";

// Le numéro d’origine reste la clé des brouillons et des surlignages.
// L’élève et le corrigé utilisent la même numérotation, stable d’une visite à l’autre.
const order: Partial<Record<SectionBTemplate, readonly number[]>> = {
  "eglise-catholique": [1, 8, 3, 4, 10, 6, 7, 2, 9, 5],
  "politique-nationale": [1, 2, 9, 4, 5, 6, 7, 8, 3, 10],
};

export function sectionBReadingOrder<T extends { number: number }>(template: SectionBTemplate, documents: readonly T[]) {
  const sequence = order[template];
  if (!sequence) return documents;
  const rank = (doc: T) => sequence.indexOf(doc.number);
  return [...documents].sort((a, b) => rank(a) - rank(b));
}

// Notices destinées aux élèves, par numéro d’origine. Les références de travail
// contiennent des commentaires pédagogiques qui ne doivent jamais servir de repli.
const references: Record<SectionBTemplate, readonly string[]> = {
  "deuxieme-industrialisation": [
    "Brochure d’entreprise, p. 4–5. Centre Canadien d’Architecture. Traduction adaptée, mesures converties en mètres.",
    "Photographie, VIEW-10910.0. Reproduction diffusée par Wikimedia Commons.",
    "Revue canadienne, p. 52–53. Reproduction de 1889, p. 172. Texte adapté.",
    "Brochure d’entreprise, p. 12–13. Centre Canadien d’Architecture. Traduction adaptée.",
    "Canada. Dept. of Mines and Technical Surveys / Library and Archives Canada / PA-017646. MIKAN 3375129. Photographie du domaine public.",
    "Photographie, Centre Canadien d’Architecture. Internet Archive Book Images, nº 14582143677, via Wikimedia Commons.",
    "New York, McGraw-Hill, p. 71. Traduction adaptée, mesures converties en mètres.",
    "Brochure d’entreprise, p. 9. Centre Canadien d’Architecture. Traduction adaptée, mesures converties en mètres.",
    "Publication gouvernementale, tableau XXXV, p. 55. Sélection de données.",
    "Photographie, I-76312. Légende d’après le Real Estate Record, 1872, p. 22 et Jacques Feyrol, 1886.",
  ],
  "premiere-guerre-mondiale": [
    "Reproduit par A. F. Duguid, vol. I, 1938, p. 7.",
    "Texte législatif, préambule et art. 2 et 4. Traduction adaptée.",
    "Discours radiodiffusé. Traduction adaptée.",
    "Brochure, p. 3 et 11–12. Traduction adaptée.",
    "Ottawa, J. de Labroquerie Taché, p. 9–11. Traduction adaptée.",
    "Débats de la Chambre des communes, p. 420. Traduction adaptée.",
    "Photographie.",
    "Le Devoir, p. 10.",
    "Affiche, collection de la Library of Congress.",
    "Texte législatif, art. 2, 4 et 7. Traduction adaptée.",
  ],
  boers: [
    "Université de Toronto, chap. XXIII, p. 262.",
    "Texte législatif, préambule et art. 2 et 4. Traduction adaptée.",
    "Photographie, Bibliothèque et Archives nationales du Québec.",
    "Discours à la Chambre des communes, p. 6, 14 et 15.",
    "Texte législatif, art. 2, 4 et 7. Traduction adaptée.",
    "Chap. II, p. 34–35. Traduction adaptée.",
    "George Grantham Bain Collection, négatif ggbain.22139.",
    "Brochure, p. 35. Texte adapté.",
    "Affiche, Library of Congress.",
    "Photographie, don de T. Collins.",
  ],
  "revendications-femmes": [
    "Montréal, Beauchemin, p. 50–51, par. 67–68. Texte adapté.",
    "Photographie, LCCN 2013648101, négatif LC-USZ62-34530.",
    "Statuts du Québec, 1930–1931, chap. 101, art. 27.",
    "Photographie, image 3588.",
    "Ordonnance, art. 1 et 17. Texte adapté.",
    "Document adressé à L.-A. Taschereau et aux membres de l’Assemblée législative.",
    "Statuts du Québec, chap. 66, art. 1.",
    "Lettre manuscrite à Louis-Alexandre Taschereau, Montréal, p. 2. Texte adapté.",
    "Projet de loi nº 18, Bibliothèque de l’Assemblée nationale, image 3590.",
    "Reproduction et traduction publiées par Élections Canada, chap. 2.",
  ],
  industrialisation: [
    "Encyclopédie du MEM, Atelier d’histoire Mercier–Hochelaga-Maisonneuve et André Cousineau, 2017. Texte adapté.",
    "Wm. Notman & Son, Musée McCord Stewart, VIEW-2944.",
    "Hydro-Québec. Texte adapté.",
    "Ferdinand Brissette, témoignage devant la Commission royale, Montréal, 1889.",
    "Parcs Canada. Texte adapté.",
    "Statistique Canada, Le Canada en statistiques, 1892. Tableau adapté.",
    "Musée canadien de la guerre, Lorida Landry Langlois. Texte adapté.",
    "Patrimoine canadien. Texte adapté.",
    "Rapport de la Commission royale, Ottawa, 1889, partie I, p. 311–313. Transcription du RÉCIT de l’univers social d’après Michel Brunet, tome II, 1963, p. 49–50.",
    "Mario Robert, Archives de Montréal, 2013. Texte adapté.",
  ],
  "eglise-catholique": [
    "Ignace Bourget, Mandements de l’évêque de Montréal, vol. 7, p. 11.",
    "Louis-Antoine Dessaulles, Annuaire de l’Institut-canadien, p. 17–18.",
    "Louis-François Laflèche, Montréal, Eusèbe Sénécal, p. 44–47.",
    "Statuts du Québec, 39 Victoria, chap. 15, art. 16.",
    "Règlement 21, Québec, vers 1888. Plan de Charles E. Goad, Atlas of the City of Montreal, 1890.",
    "Musée McCord Stewart, photographie. Archives patrimoniales de la Ville de Montréal.",
    "Alexander Ross, Bibliothèque et Archives Canada, C-003693.",
    "Parlement du Canada, 39 Victoria, chap. 18, art. 1–2, p. 43–44. Traduction adaptée.",
    "François de Laval, Musée de la civilisation, fonds du Séminaire de Québec.",
    "Statuts refondus du Québec, chap. 233, préambule et art. 1.",
  ],
  "politique-nationale": [
    "Statistique Canada, Statistiques historiques du Canada, série M234. Charles Tupper, discours du 12 mai 1887.",
    "Samuel Leonard Tilley, Débats de la Chambre des communes, p. 420.",
    "Horace Everett, Débats de la Chambre des communes, p. 11–12. Résumé en français.",
    "Parcs Canada. Texte adapté.",
    "Carte de Socrato. Université de Toronto, DOI 10.5683/SP2/UCCFVQ et Ressources naturelles Canada.",
    "Agence Rol, vers 1914. Bibliothèque nationale de France.",
    "Archives publiques du Canada, reproduction numérique de Canadiana.",
    "Alexander Mackenzie, Kingston, Toronto, Globe Printing, 1878, p. 10–11.",
    "Parlement de la Province du Canada, 14 et 15 Victoria, chap. 106, art. I.",
    "Parlement de la Province du Canada, 12 Victoria, chap. 27, art. XLII et XLVI.",
  ],
  migrations: [
    "William Notman, Bibliothèque et Archives Canada, PA-181435.",
    "Carte pédagogique de Socrato, fond de carte Natural Earth.",
    "Canadien Pacifique, Archives publiques du Canada, Canadiana, oocihm.03416.",
    "The Illustrated London News, 13 février 1847.",
    "P.-J.-O. Chauveau et coll., p. 13–14. Canadiana.",
    "Lucy Knox, Gilder Lehrman Institute, GLC02437.05380.",
    "Canadiana, oocihm.00037.",
    "Bureau fédéral de la statistique, p. 3 et 72–73.",
    "Lord Elgin, lettre nº 85, par. 3 et 5. Traduction adaptée.",
    "Recensement du Canada 1890–1891, vol. I, 1892, p. 102.",
  ],
};

export function sectionBReference(template: SectionBTemplate, number: number) {
  return references[template][number - 1];
}
