import { useState, useEffect } from 'react';
import './App.css';
import { MarketSimulator, MarketSimulatorState } from './lib/marketSimulator';
import { SimulationControls } from './components/SimulationControls';
import { MarketOverview } from './components/MarketOverview';
import { OriginatorComparison } from './components/OriginatorComparison';
import { EconomicControls } from './components/EconomicControls';
import { MarketHistoryChart } from './components/MarketHistoryChart';
import { SecuritizationControls } from './components/SecuritizationControls';
import { SecuritizationOverview } from './components/SecuritizationOverview';
import { InvestorDashboard } from './components/InvestorDashboard';
import { BorrowerSegmentView } from './components/BorrowerSegmentView';
import { FlowView } from './components/FlowView';

// Initialize market simulator
const marketSim = new MarketSimulator();

interface MarketAppProps {
  onSwitchToIndividual: () => void;
}

export function MarketApp({ onSwitchToIndividual }: MarketAppProps) {
  const [state, setState] = useState<MarketSimulatorState | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showFlowView, setShowFlowView] = useState(false);

  // Subscribe to market state changes
  useEffect(() => {
    marketSim.onStateChange((newState) => {
      setState(newState);
    });
  }, []);

  // Auto-step when running
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        marketSim.stepMonth();
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isRunning]);

  const handleInitialize = () => {
    // Initialize with realistic population
    // 40% prime, 35% near-prime, 25% subprime
    marketSim.initializeMarket(200, 175, 125); // 500 total borrowers
    setIsInitialized(true);
  };

  const handleStepMonth = () => {
    marketSim.stepMonth();
  };

  const handleReset = () => {
    marketSim.reset();
    setIsRunning(false);
    setIsInitialized(false);
    setState(null);
  };

  const history = marketSim.getMarketHistory();

  // Show flow visualization if toggled
  if (showFlowView && isInitialized) {
    return (
      <FlowView
        simulator={marketSim}
        eventBus={marketSim.getEventBus()}
        onSwitchToMarket={() => setShowFlowView(false)}
      />
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Credit Market Simulator</h1>
        <p>Explore the entire consumer credit supply chain with multiple participants</p>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <button
            onClick={onSwitchToIndividual}
            style={{
              padding: '0.5rem 1rem',
              background: 'rgba(255,255,255,0.2)',
              border: '1px solid white',
              color: 'white',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            ← Individual View
          </button>
          {isInitialized && (
            <button
              onClick={() => setShowFlowView(true)}
              style={{
                padding: '0.5rem 1rem',
                background: 'rgba(255,255,255,0.3)',
                border: '1px solid white',
                color: 'white',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: 600,
              }}
            >
              🔀 Flow Visualization
            </button>
          )}
        </div>
      </header>

      <div className="main-content">
        <div className="left-panel">
          {!isInitialized ? (
            <div className="card">
              <h2>Initialize Market</h2>
              <p style={{ marginBottom: '1rem', color: '#666' }}>
                Create a market with 500 borrowers across different credit tiers and 3 competing lenders.
              </p>
              <div style={{ padding: '1rem', background: '#f0f9ff', borderRadius: '8px', marginBottom: '1rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: '#0369a1' }}>Market Composition</h4>
                <ul style={{ marginLeft: '1.5rem', fontSize: '0.9rem', color: '#075985' }}>
                  <li>200 Prime borrowers (740+ score)</li>
                  <li>175 Near-Prime borrowers (640-739 score)</li>
                  <li>125 Subprime borrowers (&lt;640 score)</li>
                </ul>
                <h4 style={{ marginTop: '1rem', marginBottom: '0.5rem', color: '#0369a1' }}>Lenders</h4>
                <ul style={{ marginLeft: '1.5rem', fontSize: '0.9rem', color: '#075985' }}>
                  <li><strong>Big Bank</strong> - Conservative, prime focus</li>
                  <li><strong>Online Lender</strong> - Aggressive, subprime focus</li>
                  <li><strong>Credit Union</strong> - Moderate, balanced</li>
                </ul>
              </div>
              <button className="btn btn-primary" onClick={handleInitialize}>
                Initialize Market
              </button>
            </div>
          ) : (
            <>
              <div className="card">
                <h2>Market Overview</h2>
                <MarketOverview metrics={state?.marketMetrics || null} />
              </div>

              <div className="card">
                <h2>Economic Conditions</h2>
                <EconomicControls
                  conditions={state?.economicConditions || {
                    month: 0,
                    baseInterestRate: 0.05,
                    unemploymentRate: 0.04,
                    gdpGrowth: 0.025,
                    sentiment: 'normal',
                  }}
                  onTriggerRecession={() => marketSim.triggerRecession()}
                  onTriggerBoom={() => marketSim.triggerBoom()}
                  onNormalize={() => marketSim.normalizeEconomy()}
                />
              </div>

              <div className="card">
                <SecuritizationControls
                  enabled={state?.securitizationEnabled || false}
                  onToggle={() => {
                    if (state?.securitizationEnabled) {
                      marketSim.disableSecuritization();
                    } else {
                      marketSim.enableSecuritization();
                    }
                  }}
                />
              </div>
            </>
          )}
        </div>

        <div className="right-panel">
          <div className="card">
            <h2>Simulation Controls</h2>
            <SimulationControls
              month={state?.month || 0}
              isRunning={isRunning}
              onStep={handleStepMonth}
              onToggleRun={() => setIsRunning(!isRunning)}
              onReset={handleReset}
              disabled={!isInitialized}
            />
          </div>

          {isInitialized && (
            <>
              <div className="card">
                <h2>Lender Comparison</h2>
                <OriginatorComparison originators={state?.originatorMetrics || []} />
              </div>

              <div className="card">
                <BorrowerSegmentView
                  borrowers={marketSim.getBorrowers()}
                  bureau={marketSim.getBureau()}
                />
              </div>

              <div className="card">
                <h2>Market Trends</h2>
                <MarketHistoryChart history={history} />
              </div>

              {state?.securitizationEnabled && (
                <>
                  <div className="card">
                    <SecuritizationOverview securities={state?.securities || []} />
                  </div>

                  <div className="card">
                    <InvestorDashboard investors={state?.investors || []} />
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
