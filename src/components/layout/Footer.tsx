import { profile } from '../../data/profile';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line py-8 text-mist">
      <div className="wrap flex flex-wrap gap-x-6 gap-y-2">
        <p className="mr-auto">Site statique en React et TypeScript, documenté dans son dépôt.</p>
        <a href="/sbom.json" className="underline underline-offset-4">Composants du site (SBOM)</a>
        {profile.links.map((l) => (
          <a key={l.url} href={l.url} className="underline underline-offset-4">{l.label}</a>
        ))}
      </div>
    </footer>
  );
}
