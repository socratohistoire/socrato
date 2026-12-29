import { thirdNames, thirdPrompts, type Third } from "./third";
import source from "./exemple.json";
import {
  languageScores,
  words,
  type Paper,
  type Draft,
  type Review,
} from "./model";
const hints = [
  "Comment nuancer cette affirmation pour faire ressortir l’humour ?",
  "Où se termine la subordonnée de temps ?",
  "Quel mot rendrait la scène plus précise ?",
  "Ce marqueur annonce une opposition. Est-ce le lien entre tes deux idées ?",
  "Quel nom commande l’accord du verbe ?",
  "De quoi ne peut-on pas se passer ? Quel pronom relatif utiliser ?",
  "Le registre convient-il à ton destinataire ?",
  "À qui se rapporte cet adjectif ?",
  "Combien de nuances le ministère propose-t-il ?",
];
export function sampleReview(text: string): Review {
  const marks = source.issues.flatMap(([c, q], i) =>
    text.includes(String(q))
      ? [
          {
            criterion: Number(c),
            quote: String(q),
            hint: hints[i],
            punctuation: i === 1,
          },
        ]
      : [],
  );
  const counts = [0, 1, 2, 3, 4].map(
    (c) => marks.filter((m) => m.criterion === c).length,
  );
  return {
    marks,
    notes: counts.map((n, i) =>
      n
        ? marks.find((m) => m.criterion === i)!.hint
        : "Aucun passage ciblé dans cet exemple.",
    ),
    scores: [
      counts[0] ? 24 : 27,
      counts[1] ? 16 : 18,
      ...(languageScores(counts.slice(2), words(text)) ?? [4, 24, 19]),
    ],
    priority:
      marks[0]?.hint ??
      "Relis ton texte à voix haute pour en vérifier le rythme.",
  };
}
export function example(): Paper {
  const draft: Draft = {
    plan: [
      "Un élève sourit un lundi matin avant un examen de maths.",
      "Les arcs-en-ciel perturbent les cours.",
      "Trop de bonheur nuit à la concentration en classe.",
      "Un double arc-en-ciel a fait reporter notre examen.",
      "Les arcs-en-ciel menacent une tradition québécoise.",
      "Quand le ciel est si beau, on ne peut plus se plaindre du temps.",
      "Mon voisin et moi sommes restés six minutes sans parler.",
      "Bannir les arcs-en-ciel, sauf les doubles avant un examen !",
    ],
    text: source.ps.join("\n"),
    html: source.ps
      .map((s, i) => (i ? "<p>" + s + "</p>" : "<h2>" + s + "</h2>"))
      .join(""),
  };
  return {
    genre: "opinion",
    id: "exemple",
    title: "Faut-il bannir les arcs-en-ciel ?",
    instructions:
      "Le ministère de la Grisaille veut abolir les arcs-en-ciel, car ils rendent les gens trop heureux.\nDéfends ta position avec humour en 400 à 450 mots. Appuie tes deux arguments par des exemples.",
    kind: "formative",
    pdf: true,
    student: "",
    submitted: false,
    approved: false,
    reviewed: true,
    version: 0,
    draft,
    review: sampleReview(draft.text),
  };
}

const miniatures: Record<Third,[string,string,string]> = {
  explication3:["Pourquoi le miroir se couvre-t-il de buée ?","En sortant de la douche, tu vois de petites gouttes sur le miroir. La vapeur d’eau refroidit au contact du verre et se transforme en eau liquide.","Quel lien peux-tu faire entre le refroidissement et les gouttes ?"],
  resume3:["Une cour plus verte","Le journal de l’école rapporte que les élèves ont planté douze arbres pour rafraîchir la cour. Le comité souhaite étendre le projet au quartier.","Quelle est l’information principale ?"],
  conte3:["Le lac sans reflet","Un matin, toutes les images du lac avaient disparu. Seule une enfant osa demander au vent où il les avait cachées.","Quel obstacle attend ton personnage ?"],
  poesie3:["Attente","Ta voix dans le vent / un écho au bout du quai / le silence revient.","Quelle image exprime l’attente ?"],
  justification3:["L’accord du verbe","Dans « Les feuilles du pommier tombent », le sujet peut être remplacé par elles. Le verbe prend donc la marque du pluriel.","Quel mot commande l’accord ?"],
  libre3:["Un lieu à découvrir","À la sortie du village, un sentier rejoint la rivière. Viens y écouter le chant des oiseaux.","À qui s’adresse cette invitation ?"],
};
const examples = {
  ...Object.fromEntries((Object.keys(thirdNames) as Third[]).map(k=>{
    const [title,body,hint]=miniatures[k];
    return [k,{title,instructions:thirdPrompts[k],plan:Array(8).fill(""),paragraphs:[title,body],marks:[{criterion:0,quote:body,hint}]}];
  })) as Record<Third,{title:string;instructions:string;plan:string[];paragraphs:string[];marks:Review["marks"]}>,
  recit: {
    title: "Le dernier autobus de Magog",
    instructions:
      "Imagine un récit fantastique où un objet du quotidien bouleverse la vie du personnage principal. Crée une atmosphère inquiétante et termine sur une chute.",
    plan: [
      "Léa attend le dernier bus.",
      "Son nom apparaît sur l’afficheur.",
      "Tous les passagers lui ressemblent.",
      "Elle aperçoit le chauffeur.",
      "Léa se reconnaît au volant.",
      "",
      "",
      "",
    ],
    paragraphs: [
      "Terminus",
      "À minuit, j’attendais le dernier autobus près du lac Memphrémagog. Le brouillard avait avalé la rue Principale. Je n’entendais plus que le cliquetis de mes clés.",
      "Quand les phares ont percé la brume le panneau lumineux affichait mon prénom. J’ai voulu reculer. Les portes se sont ouvert toutes seules.",
      "À l’intérieur, des dizaines de visages se sont tournés vers moi. Une fillette portait ma vieille tuque, une dame tenait le sac de ma mère. Chacune avait la même petite cicatrice que moi au menton.",
      "Le chauffeur a levé la tête. Dans son rétroviseur, je me suis vue avec quarante ans de plus.",
      "« Dépêche-toi, Léa. C’est ton tour de conduire. »",
    ],
    marks: [
      {
        criterion: 3,
        quote: "Quand les phares ont percé la brume",
        punctuation: true,
        hint: "Où se termine la subordonnée qui marque le temps ?",
      },
      {
        criterion: 4,
        quote: "se sont ouvert",
        hint: "Quel est le sujet de ce verbe pronominal ?",
      },
    ],
  },
  libre: {
    title: "Un lieu à faire découvrir",
    instructions:
      "Rédige une courte chronique pour le journal de l’école. Fais découvrir un lieu de ta région à un élève qui vient d’y arriver.",
    plan: [
      "Donner envie de marcher.",
      "Un nouvel élève.",
      "Les reflets et les oiseaux.",
      "Du pont jusqu’au lac.",
      "Inviter le lecteur à écouter.",
      "",
      "",
      "",
    ],
    paragraphs: [
      "À deux pas de l’école",
      "Tu viens d’arriver à Magog ? Laisse-moi te présenter mon coin préféré. Au bout de la rue, un petit sentier longe la rivière. J’y retourne pour les belles choses qu’on y voit au lever du jour.",
      "Les reflets du soleil danse sur l’eau. Près du pont, un héron cendré attend son déjeuner. Pour le voir, il te suffit de ralentir et de ranger ton téléphone quelques minutes.",
    ],
    marks: [
      {
        criterion: 2,
        quote: "les belles choses",
        hint: "Quels détails concrets peux-tu faire voir à ton lecteur ?",
      },
      { criterion: 4, quote: "danse", hint: "Qui fait l’action de danser ?" },
    ],
  },
};
export function classroom(genre: Paper["genre"]): Paper {
  if (genre === "opinion") return example();
  const e = examples[genre];
  const text = e.paragraphs.join("\n");
  return {
    ...example(),
    genre,
    title: e.title,
    instructions: e.instructions,
    pdf: false,
    draft: {
      text,
      plan: e.plan,
      html: e.paragraphs
        .map((p, i) => (i ? "<p>" + p + "</p>" : "<h2>" + p + "</h2>"))
        .join(""),
    },
    review: illustrate(text, genre),
  };
}
export function illustrate(text: string, genre: Paper["genre"]): Review {
  if (genre === "opinion") return sampleReview(text);
  const marks = examples[genre].marks.filter((m) => text.includes(m.quote));
  return {
    marks,
    notes: criteriaNotes(genre).map(
      (n, i) => marks.find((m) => m.criterion === i)?.hint ?? n,
    ),
    scores: [
      27,
      18,
      marks.some((m) => m.criterion === 2) ? 4 : 5,
      marks.some((m) => m.criterion === 3) ? 24 : 25,
      marks.some((m) => m.criterion === 4) ? 19 : 20,
    ],
    priority: marks[0]?.hint ?? "Relis la fin pour vérifier l’effet produit.",
  };
}
function criteriaNotes(genre: Paper["genre"]) {
  return [
    genre === "recit"
      ? "L’atmosphère prépare-t-elle la chute ?"
      : "T’adresses-tu au public prévu ?",
    genre === "recit"
      ? "L’ordre des événements est-il clair ?"
      : "Comment relies-tu tes idées ?",
    "Observe les mots qui créent des images.",
    "Relis chaque phrase à voix haute.",
    "Vérifie les accords dans chaque groupe du nom.",
  ];
}
