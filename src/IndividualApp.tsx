import { useState, useEffect } from 'react';
import './App.css';
import { MarketSim } from './lib/marketSim';
import { BorrowerProfile, TradelineType } from './lib/types';
import { ScoreDisplay } from './components/ScoreDisplay';
import { BorrowerProfileForm } from './components/BorrowerProfileForm';
import { SimulationControls } from './components/SimulationControls';
import { LoanApplication } from './components/LoanApplication';
import { TradelinesView } from './components/TradelinesView';
import { EventLog } from './components/EventLog';
import { FinancialStats } from './components/FinancialStats';
import { LoansView } from './components/LoansView';
import { ScoreChart } from './components/ScoreChart';

// Initialize simulation
const sim = new MarketSim();

interface IndividualAppProps {
  onSwitchToMarket: () => void;
}

export function IndividualApp({ onSwitchToMarket }: IndividualAppProps) {
  const [month, setMonth] = useState(0);
  const [borrower, setBorrower] = useState<BorrowerProfile | null>(null);
  const [score, setScore] = useState(680);
  const [isRunning, setIsRunning] = useState(false);
  const [scoreHistory, setScoreHistory] = useState<{ month: number; score: number }[]>([]);

  // Subscribe to simulation state changes
  useEffect(() => {
    sim.onStateChange((state) => {
      setMonth(state.month);
      if (state.borrowers.length > 0) {
        setBorrower(state.borrowers[0]);
        setScore(state.score);
        setScoreHistory(prev => {
          // Only add if score changed or it's a new month
          if (prev.length === 0 || prev[prev.length - 1].month !== state.month) {
            return [...prev, { month: state.month, score: state.score }];
          }
          return prev;
        });
      }
    });
  }, []);

  // Auto-step when running
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        sim.stepMonth();
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isRunning]);

  const handleCreateBorrower = (profile: BorrowerProfile) => {
    sim.addBorrower(profile);
    setBorrower(profile);
  };

  const handleStepMonth = () => {
    sim.stepMonth();
  };

  const handleReset = () => {
    sim.reset();
    setMonth(0);
    setBorrower(null);
    setScore(680);
    setIsRunning(false);
    setScoreHistory([]);
  };

  const handleApplyForLoan = (amount: number, type: TradelineType) => {
    if (!borrower) return null;
    return sim.applyAndFund(borrower.id, amount, type);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Credit Simulator - Individual View</h1>
        <p>Learn how credit works by simulating real-world scenarios</p>
        <button
          onClick={onSwitchToMarket}
          style={{
            marginTop: '0.5rem',
            padding: '0.5rem 1rem',
            background: 'rgba(255,255,255,0.2)',
            border: '1px solid white',
            color: 'white',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.9rem',
          }}
        >
          Switch to Market View →
        </button>
      </header>

      <div className="main-content">
        <div className="left-panel">
          {!borrower ? (
            <div className="card">
              <h2>Create Your Profile</h2>
              <BorrowerProfileForm onSubmit={handleCreateBorrower} />
            </div>
          ) : (
            <>
              <div className="card">
                <h2>Credit Score</h2>
                <ScoreDisplay score={score} borrowerId={borrower.id} sim={sim} />
              </div>

              <div className="card">
                <h2>Financial Status</h2>
                <FinancialStats borrower={borrower} sim={sim} />
              </div>

              <div className="card">
                <h2>Apply for Credit</h2>
                <LoanApplication onApply={handleApplyForLoan} />
              </div>
            </>
          )}
        </div>

        <div className="right-panel">
          <div className="card">
            <h2>Simulation Controls</h2>
            <SimulationControls
              month={month}
              isRunning={isRunning}
              onStep={handleStepMonth}
              onToggleRun={() => setIsRunning(!isRunning)}
              onReset={handleReset}
              disabled={!borrower}
            />
          </div>

          {borrower && (
            <>
              <div className="card">
                <h2>Score History</h2>
                <ScoreChart history={scoreHistory} />
              </div>

              <div className="card">
                <h2>Active Loans</h2>
                <LoansView sim={sim} />
              </div>

              <div className="card">
                <h2>Credit Report</h2>
                <TradelinesView borrowerId={borrower.id} sim={sim} />
              </div>

              <div className="card">
                <h2>Recent Activity</h2>
                <EventLog sim={sim} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
