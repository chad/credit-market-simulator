import { useState } from 'react';
import { IndividualApp } from './IndividualApp';
import { MarketApp } from './MarketApp';

export type ViewMode = 'individual' | 'market';

function AppWrapper() {
  const [viewMode, setViewMode] = useState<ViewMode>('market');

  if (viewMode === 'market') {
    return <MarketApp onSwitchToIndividual={() => setViewMode('individual')} />;
  } else {
    return <IndividualApp onSwitchToMarket={() => setViewMode('market')} />;
  }
}

export default AppWrapper;
