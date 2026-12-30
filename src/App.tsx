import { FileText, FlaskConical, FolderGit2, Layers, Workflow } from 'lucide-react';
import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import { DocumentsSection } from './components/documents/DocumentsSection';
import { RdWatchSection } from './components/lab/RdWatchSection';
import { Banner } from './components/layout/Banner';
import { Footer } from './components/layout/Footer';
import { Navbar, type NavSection } from './components/layout/Navbar';
import { EngineeringPipeline } from './components/pipeline/EngineeringPipeline';
import { Hero } from './components/profile/Hero';
import { WorkTogether } from './components/profile/WorkTogether';
import { ProjectGrid } from './components/projects/ProjectGrid';
import { SkillsSection } from './components/skills/SkillsSection';
import { RecruiterVaultBanner } from './components/vault/RecruiterVaultBanner';
import { UnlockModal } from './components/vault/UnlockModal';
import { documents } from './data/documents';
import { useVault } from './context/VaultContext';
import { useView } from './context/ViewContext';
import { revealSections } from './utils/motion';

// Le lecteur de documents (et son analyseur Markdown) se charge seulement à la première ouverture.
const DocumentViewer = lazy(() => import('./components/documents/DocumentViewer'));

const SECTIONS: NavSection[] = [
  { label: 'Pipeline', url: '#pipeline', icon: Workflow },
  { label: 'Projets', url: '#projets', icon: FolderGit2 },
  { label: 'Compétences', url: '#competences', icon: Layers },
  { label: 'Documents', url: '#documents', icon: FileText },
  { label: 'Labo', url: '#labo', icon: FlaskConical },
];

export default function App() {
  const { dialogOpen } = useVault();
  const { view, update } = useView();
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => revealSections(main.current), []);
  const doc = documents.find((d) => d.id === view.docId);
  return (
    <>
      <Banner />
      <Navbar sections={SECTIONS} />
      <RecruiterVaultBanner />
      <main ref={main} id="contenu" tabIndex={-1} className="focus:outline-none">
        <Hero primary={{ label: 'Explorer les projets', url: '#projets' }} />
        <EngineeringPipeline />
        <ProjectGrid />
        <SkillsSection />
        <DocumentsSection />
        <RdWatchSection />
        <WorkTogether />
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
