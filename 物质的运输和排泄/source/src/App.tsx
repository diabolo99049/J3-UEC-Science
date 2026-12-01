import { useState } from 'react';
import { PresentationProvider } from './context/PresentationContext';
import { LanguageProvider } from './context/LanguageContext';
import { TopBar } from './components/TopBar';
import { TranslationFinger } from './components/TranslationFinger';
import { HomeView } from './components/HomeView';
import { HumanView } from './components/HumanView';
import { PlantView } from './components/PlantView';
import { HumanSubView, PageView, PlantSubView } from './types';

function AppContent() {
  const [page, setPage] = useState<PageView>('home');
  const [humanSub, setHumanSub] = useState<HumanSubView>('overview');
  const [plantSub, setPlantSub] = useState<PlantSubView>('transport');

  const navigateHome = () => {
    setPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHuman = (sub: HumanSubView = 'overview') => {
    setPage('human');
    setHumanSub(sub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigatePlant = (sub: PlantSubView = 'transport') => {
    setPage('plant');
    setPlantSub(sub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        page={page}
        humanSub={humanSub}
        plantSub={plantSub}
        onNavigateHome={navigateHome}
        onNavigateHuman={navigateHuman}
        onNavigatePlant={navigatePlant}
      />

      {page === 'home' && (
        <HomeView
          onSelectHuman={() => navigateHuman('overview')}
          onSelectPlant={() => navigatePlant('transport')}
        />
      )}

      {page === 'human' && (
        <HumanView subView={humanSub} onChangeSubView={navigateHuman} />
      )}

      {page === 'plant' && (
        <PlantView subView={plantSub} onChangeSubView={navigatePlant} />
      )}

      <TranslationFinger />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <PresentationProvider>
        <AppContent />
      </PresentationProvider>
    </LanguageProvider>
  );
}
