import { lazy, Suspense } from 'react';
import { DocumentsSection } from './components/documents/DocumentsSection';
import { RdWatchSection } from './components/lab/RdWatchSection';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { EngineeringPipeline } from './components/pipeline/EngineeringPipeline';
import { Hero } from './components/profile/Hero';
import { Manifesto } from './components/profile/Manifesto';
import { ProjectGrid } from './components/projects/ProjectGrid';
import { SkillsSection } from './components/skills/SkillsSection';
import { RecruiterVaultBanner } from './components/vault/RecruiterVaultBanner';
import { UnlockModal } from './components/vault/UnlockModal';
import { documents } from './data/documents';
import { useVault } from './context/VaultContext';
import { useView } from './context/ViewContext';

// Le lecteur de documents (et son analyseur Markdown) se charge seulement à la première ouverture.
const DocumentViewer = lazy(() => import('./components/documents/DocumentViewer'));

const SECTIONS = [
  { label: 'Pipeline', url: '#pipeline' },
  { label: 'Projets', url: '#projets' },
  { label: 'Compétences', url: '#competences' },
  { label: 'Documents', url: '#documents' },
  { label: 'Labo', url: '#labo' },
];

export default function App() {
  const { dialogOpen } = useVault();
  const { view, update } = useView();
  const doc = documents.find((d) => d.id === view.docId);
  return (
    <>
      <Navbar sections={SECTIONS} />
      <RecruiterVaultBanner />
      <main id="contenu" tabIndex={-1} className="focus:outline-none">
        <Hero primary={{ label: 'Explorer les projets', url: '#projets' }} />
        <EngineeringPipeline />
        <ProjectGrid />
        <SkillsSection />
        <DocumentsSection />
        <RdWatchSection />
        <Manifesto />
      </main>
      <Footer />
      {doc && (
        <Suspense fallback={null}>
          <DocumentViewer
            key={doc.id}
            doc={doc}
            onClose={() => update({ docId: null })}
            onOpenDoc={(id) => update({ docId: id })}
          />
        </Suspense>
      )}
      {dialogOpen && <UnlockModal />}
    </>
  );
}
