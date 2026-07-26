import React from 'react';
import { useApp } from '../../context/AppContext';
import { MarketTicker } from '../../components/common/MarketTicker';
import { CryptoInstitutionalView } from '../../components/templates/CryptoInstitutionalView';
import { Web3TechnologyView } from '../../components/templates/Web3TechnologyView';
import { PremiumDigitalWealthView } from '../../components/templates/PremiumDigitalWealthView';

interface HomePageProps {
  onNavigate: (page: string) => void;
  onSelectPlan: (planId: string, amount: number) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectPlan }) => {
  const { settings, cms, plans, coins, testimonials, faqs } = useApp();
  const activeTemplate = settings?.activeTemplate || 'institutional';

  return (
    <div className="min-h-screen bg-[#070B14]">
      {/* Live Market Ticker Header */}
      <MarketTicker coins={coins} />

      {/* Dynamic Template Switcher Rendering */}
      {activeTemplate === 'institutional' && (
        <CryptoInstitutionalView
          cms={cms}
          plans={plans}
          coins={coins}
          testimonials={testimonials}
          faqs={faqs}
          onNavigate={onNavigate}
          onSelectPlan={onSelectPlan}
        />
      )}

      {activeTemplate === 'web3' && (
        <Web3TechnologyView
          cms={cms}
          plans={plans}
          coins={coins}
          testimonials={testimonials}
          faqs={faqs}
          onNavigate={onNavigate}
          onSelectPlan={onSelectPlan}
        />
      )}

      {activeTemplate === 'wealth' && (
        <PremiumDigitalWealthView
          cms={cms}
          plans={plans}
          coins={coins}
          testimonials={testimonials}
          faqs={faqs}
          onNavigate={onNavigate}
          onSelectPlan={onSelectPlan}
        />
      )}
    </div>
  );
};
