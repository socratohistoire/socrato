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
    ["Le tableau indique la présence de catholiques et de protestants. Un rapprochement clair des deux documents suffit.", ["EGL-S-006"], "Quels groupes religieux le tableau permet-il de repérer?", "Quelles confessions sont représentées dans les deux documents?"],
    ["Le schéma présente une organisation par confession correspondant aux groupes. Ne pas exiger de pourcentages.", ["EGL-D-005"], "Comment retrouve-t-on ces groupes dans l’organisation des écoles?", "Quelle correspondance observes-tu entre les comités du schéma et les religions du tableau?"],
  ],
  "question:presence-de-l-eglise-catholique:short-answer-005": [
    ["Fait de la première époque", ["EGL-T-007"], "Dans quel domaine Bourget veut-il agir?", "Quelle intervention son projet prévoit-il pour les maîtres?"],
    ["Relation temporelle avec second fait", ["EGL-T-004"], "Quelle place les règlements accordent-ils ensuite à l’Église?", "Par rapport au projet antérieur, que montre cette intervention sur ce qui change ou se maintient ?"],
  ],
} satisfies GuideBank;
