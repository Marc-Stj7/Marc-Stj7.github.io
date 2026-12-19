import { useVault } from '../../context/VaultContext';

export function RecruiterVaultBanner() {
  const { data, lock } = useVault();
  return (
    <div role="status">
      {data && (
        <section aria-labelledby="coffre-titre" className="border-b border-brass bg-deep">
          <div className="wrap py-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="coffre-titre" className="text-2xl">Informations recruteur</h2>
              <button type="button" onClick={lock} className="btn">Verrouiller</button>
            </div>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="min-w-0"><dt className="text-mist">Téléphone</dt><dd><a href={`tel:${data.phone.replace(/[^+\d]/g, '')}`} className="underline underline-offset-4">{data.phone}</a></dd></div>
              <div className="min-w-0"><dt className="text-mist">E-mail</dt><dd className="break-words"><a href={`mailto:${data.email}`} className="underline underline-offset-4">{data.email}</a></dd></div>
              <div className="min-w-0"><dt className="text-mist">Disponibilité</dt><dd>{data.availability}</dd></div>
            </dl>
            {data.links.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {data.links.map((l) => <li key={l.url}><a href={l.url} rel="noreferrer" className="underline underline-offset-4">{l.label}</a></li>)}
              </ul>
            )}
            <p className="mt-4 text-sm text-mist">Déchiffré dans votre navigateur avec Web Crypto (AES-256-GCM). Codes générés et conservés hors ligne dans KeePassXC.</p>
          </div>
        </section>
      )}
    </div>
  );
}
