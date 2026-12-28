import {
  names,
  writingSections,
  writingStatus,
  type Notice,
} from "../../lib/francais/model";
import { Icon } from "./icons";

const labels = {
  new: ["Nouveau", "Commencer", "Assignée le"],
  draft: ["En cours", "Continuer", "Assignée le"],
  pending: ["En attente de correction", "Relire mon texte", "Remis le"],
  checked: ["Texte vérifié", "Revoir mon texte", "Vérifié le"],
  returned: ["Correction terminée", "Voir ma correction", "Corrigé le"],
};
const date = new Intl.DateTimeFormat("fr-CA", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Toronto",
});
type Open = (id: string) => void;

function TaskLink({
  task,
  open,
  featured = false,
}: {
  task: Notice;
  open?: Open;
  featured?: boolean;
}) {
  const status = writingStatus(task);
  const [label, action, when] = labels[status];
  return (
    <a
      className={"fn-task " + status + (featured ? " featured" : "")}
      href={"/eleve/francais/" + task.id}
      onClick={
        open
          ? (e) => {
              e.preventDefault();
              open(task.id);
            }
          : undefined
      }
    >
      <span className="fn-icon">
        <Icon name={featured ? "pencil" : "doc"} size={featured ? 28 : 22} />
      </span>
      <span className="fn-description">
        <small>
          Tâche {task.kind} · {names[task.genre]}
        </small>
        <strong>{task.title}</strong>
        <span>
          {when} {date.format(task.eventAt)}
        </span>
      </span>
      <span className="fn-badge">
        <Icon
          size={15}
          name={
            status === "pending"
              ? "clock"
              : status === "draft"
                ? "pencil"
                : status === "new"
                  ? "doc"
                  : "check"
          }
        />
        {label}
      </span>
      <span className="fn-action">
        {action} <Icon name="arrow" size={17} />
      </span>
    </a>
  );
}
function Welcome({ task }: { task: Notice }) {
  const status = writingStatus(task);
  const message = {
    new: "Ton enseignant vient de te préparer une tâche " + task.kind + ".",
    draft:
      "Ton brouillon est enregistré. Tu peux reprendre ta rédaction là où tu l’as laissée.",
    pending:
      "Ton texte a été envoyé à ton enseignant. Tu pourras consulter ta correction ici dès qu’elle sera prête.",
    returned:
      "Ton enseignant a terminé la correction de ton texte. Découvre ses commentaires et ta grille.",
    checked: "Ton texte a été vérifié. Tu peux le retravailler quand tu veux.",
  };
  return (
    <div className="fn-welcome">
      <span className="fn-portrait" role="img" aria-label="Socrato" />
      <div>
        <h3>
          {status === "pending"
            ? "Texte envoyé !"
            : status === "returned"
              ? "Ta correction est prête !"
              : "Bonjour !"}
        </h3>
        <p>{message[status]}</p>
      </div>
    </div>
  );
}
export function Invitations({ items, open }: { items: Notice[]; open?: Open }) {
  if (!items.length) return null;
  const { active, pending, done } = writingSections(items);
  const fresh = active.filter((task) => writingStatus(task) === "new");
  const drafts = active.filter((task) => writingStatus(task) === "draft");
  const latest = items.reduce((a, b) => (a.eventAt >= b.eventAt ? a : b));
  const row = (t: Notice) => <TaskLink task={t} open={open} key={t.id} />;
  return (
    <section className="fr-notices" aria-label="Mes tâches de français">
      <h2>
        <Icon name="pencil" />
        Français <span>·</span> Mes tâches d’écriture
      </h2>
      {fresh.length > 0 ? (
        <div className="fn-lead">
          <Welcome task={fresh[0]} />
          <TaskLink task={fresh[0]} open={open} featured />
        </div>
      ) : (
        <Welcome task={drafts[0] ?? latest} />
      )}
      {fresh.slice(1).map(row)}
      {drafts.length > 0 && (
        <div className="fn-drafts" role="group" aria-label="Tâches en cours">
          {drafts.map(row)}
        </div>
      )}
      {(pending.length > 0 || done.length > 0) && (
        <div className="fn-columns">
          <section className="fn-list" aria-label="En attente de correction">
            <h3>
              <Icon name="clock" />
              Textes remis <span>{pending.length}</span>
            </h3>
            <p>
              {pending.length === 0
                ? "Aucun texte en attente de correction."
                : pending.length === 1
                  ? "Ton texte a été envoyé à ton enseignant."
                  : "Tes textes ont été envoyés à ton enseignant."}
            </p>
            {pending.map(row)}
          </section>
          <section
            className="fn-list"
            aria-label="Historique des tâches terminées"
          >
            <h3>
              <Icon name="archive" />
              Tâches terminées <span>{done.length}</span>
            </h3>
            <p>
              {done.length
                ? "Retrouve tes textes et tes grilles de correction."
                : "Aucune tâche terminée pour le moment."}
            </p>
            {done.slice(0, 3).map(row)}
            {done.length > 3 && (
              <details>
                <summary>Voir tout l’historique ({done.length})</summary>
                {done.slice(3).map(row)}
              </details>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
