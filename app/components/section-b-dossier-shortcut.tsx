export function SectionBDossierShortcut({ href, count }: { href: string; count: number }) {
  return <a className="partieb-dossier-shortcut" href={href}><span aria-hidden="true">▤</span><span><strong>Dossier documentaire</strong><small>{count} documents au bas de la page</small></span><span>Voir les documents ↓</span></a>;
}
