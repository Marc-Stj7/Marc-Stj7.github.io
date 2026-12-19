import { RdWatchSection } from './components/lab/RdWatchSection';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { EngineeringPipeline } from './components/pipeline/EngineeringPipeline';
import { Hero } from './components/profile/Hero';
import { Manifesto } from './components/profile/Manifesto';
import { ProjectGrid } from './components/projects/ProjectGrid';
import { RecruiterVaultBanner } from './components/vault/RecruiterVaultBanner';
import { UnlockModal } from './components/vault/UnlockModal';
import { useVault } from './context/VaultContext';

const SECTIONS = [
  { label: 'Pipeline', url: '#pipeline' },
  { label: 'Projets', url: '#projets' },
  { label: 'Labo', url: '#labo' },
];

export default function App() {
  const { dialogOpen } = useVault();
  return (
    <>
      <Navbar sections={SECTIONS} />
      <RecruiterVaultBanner />
      <main id="contenu" tabIndex={-1} className="focus:outline-none">
        <Hero primary={{ label: 'Explorer les projets', url: '#projets' }} />
        <EngineeringPipeline />
        <ProjectGrid />
        <RdWatchSection />
        <Manifesto />
      </main>
      <Footer />
      {dialogOpen && <UnlockModal />}
    </>
  );
}
