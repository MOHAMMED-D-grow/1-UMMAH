import React, { Suspense, lazy } from 'react';
import { UmmahProvider, useUmmah } from './context/UmmahContext';
import { LayoutShell } from './components/LayoutShell';
import { OpeningSequence } from './components/OpeningSequence';
import { HomeDashboard } from './components/HomeDashboard';
import { QuranSection } from './components/QuranSection';
import { DeenSection } from './components/DeenSection';
import { DuasSection, WisdomSection } from './components/DuasAndWisdomSection';
import { LearnSection } from './components/LearnSection';
import { ProphetsSection } from './components/ProphetsSection';
import { HistorySection } from './components/HistorySection';
import { ZakatSection } from './components/ZakatSection';
import { DiscoverSection } from './components/DiscoverSection';
import { NoorAISection } from './components/NoorAISection';
import { AccountSection } from './components/AccountSection';

const StudioSection = lazy(() =>
  import('./components/StudioSection').then((m) => ({ default: m.StudioSection }))
);

function ActivePageRouter() {
  const { activeSection } = useUmmah();

  switch (activeSection) {
    case 'home':
      return <HomeDashboard />;
    case 'quran':
      return <QuranSection />;
    case 'deen':
      return <DeenSection />;
    case 'duas':
      return <DuasSection />;
    case 'wisdom':
      return <WisdomSection />;
    case 'learn':
      return <LearnSection />;
    case 'prophets':
      return <ProphetsSection />;
    case 'history':
      return <HistorySection />;
    case 'zakat':
      return <ZakatSection />;
    case 'discover':
      return <DiscoverSection />;
    case 'studio':
      return (
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#021C16] border border-[#C6A45C]/25 p-12 text-center">
              <div className="w-8 h-8 rounded-full border-2 border-[#C6A45C]/30 border-t-[#C6A45C] animate-spin" />
              <p className="text-sm font-medium text-[#F8F5EC]">Loading 1 UMMAH STUDIO…</p>
            </div>
          }
        >
          <StudioSection />
        </Suspense>
      );
    case 'noor':
      return <NoorAISection />;
    case 'account':
      return <AccountSection />;
    default:
      return <HomeDashboard />;
  }
}

export default function App() {
  return (
    <UmmahProvider>
      <OpeningSequence />
      <LayoutShell>
        <ActivePageRouter />
      </LayoutShell>
    </UmmahProvider>
  );
}
