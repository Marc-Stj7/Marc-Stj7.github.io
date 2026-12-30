import { demos } from '../../data/demos';
import { profile } from '../../data/profile';

const REPO = 'https://github.com/Marc-Stj7/Marc-Stj7.github.io';

export function Footer() {
  return (
    <footer className="mt-14 border-t border-line bg-deep py-8 text-sm text-mist">
      <div className="wrap flex flex-wrap gap-x-6 gap-y-2">
        <p className="mr-auto">Site statique en React et TypeScript, documenté dans <a href={REPO} className="underline underline-offset-4">son dépôt</a>.</p>
        {demos.quizy && <a href={demos.quizy} className="underline underline-offset-4">Quizy en ligne</a>}
        <a href="/sbom.json" className="underline underline-offset-4">Composants du site (SBOM)</a>
        <a href={`${REPO}/tree/main/infra`} className="underline underline-offset-4">Configuration Docker et Nginx</a>
        {profile.links.map((l) => (
          <a key={l.url} href={l.url} className="underline underline-offset-4">{l.label}</a>
        ))}
      </div>
    </footer>
  );
}
