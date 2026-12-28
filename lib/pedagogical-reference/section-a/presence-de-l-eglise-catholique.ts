import type { GuideBank } from "./types.ts";

export default {
  "question:presence-de-l-eglise-catholique:short-answer-001": [
    ["Position de Bourget", ["EGL-T-001"], "Quel pouvoir Bourget souhaite-t-il exercer?", "Qui devrait approuver les lectures selon lui?"],
    ["Position contraire", ["EGL-T-002"], "Quelle liberté l’autre auteur défend-il?", "En quoi sa vision du choix des lectures diffère-t-elle de celle de Bourget ?"],
  ],
  "question:presence-de-l-eglise-catholique:short-answer-002": [
    ["Association de la foi à l’identité nationale ou autre action identitaire. L’effet peut être expliqué en commun avec l’autre élément.", ["EGL-T-003"], "Quel rôle Laflèche attribue-t-il à la nation?", "Comment la diffusion de cette idée peut-elle renforcer le sentiment d’appartenance?"],
    ["Action scolaire et effet", ["EGL-T-004"], "Que transmet-on à l’école?", "Quelle pratique scolaire peut maintenir cette identité chez les enfants?"],
  ],
  "question:presence-de-l-eglise-catholique:short-answer-004": [
    ["Organisation confessionnelle", ["EGL-D-005"], "Comment l’enseignement est-il organisé?", "Quels groupes se retrouvent dans la structure scolaire?"],
    ["Lien avec la composition religieuse", ["EGL-S-006"], "Quelle place ces groupes occupent-ils dans la population?", "Quelle donnée sur la religion aide à comprendre les divisions scolaires?"],
  ],
  "question:presence-de-l-eglise-catholique:short-answer-005": [
    ["Fait de la première époque", ["EGL-T-007"], "Dans quel domaine Bourget veut-il agir?", "Quelle intervention son projet prévoit-il pour les maîtres?"],
    ["Relation temporelle avec second fait", ["EGL-T-004"], "Quelle place les règlements accordent-ils ensuite à l’Église?", "Par rapport au projet antérieur, que montre cette intervention sur ce qui change ou se maintient ?"],
  ],
} satisfies GuideBank;
