# Market-Level Credit Simulator Plan

## Vision

Transform the single-borrower simulator into a full market simulation showing the entire consumer credit supply chain with multiple participants and their incentives.

## Architecture Overview

```
Capital Sources (Investors)
    ↓ $$$
Originators (Lenders)
    ↓ loans
Borrowers (Consumers)
    ↓ payments
Servicers
    ↓ cash flows
Securities (ABS/MBS)
    ↓ returns
Investors
```

## Key Participants

### 1. Borrowers (Multiple Personas)
- **Prime Borrowers**: 760+ score, stable income
- **Near-Prime**: 640-700 score, moderate risk
- **Subprime**: <640 score, high risk
- **Statistics**: Total population, default rates, average scores

### 2. Originators (Multiple Lenders)
- **Big Bank**: Conservative, prime focus, low APR
- **Online Lender**: Aggressive, subprime focus, high APR
- **Credit Union**: Member-focused, moderate rates
- **Metrics**: Origination volume, approval rates, default rates, ROA

### 3. Capital Sources
- **Pension Funds**: Low risk tolerance, seek stable returns
- **Hedge Funds**: High risk tolerance, seek high returns
- **Banks**: Moderate risk, regulatory capital requirements
- **Metrics**: Capital deployed, returns, risk-adjusted returns

### 4. Servicers
- **Large Servicer**: Economies of scale
- **Specialty Servicer**: Focus on delinquent loans
- **Metrics**: Portfolio size, delinquency rates, servicing fees

### 5. Secondary Market (Securitization)
- Package loans into securities (ABS)
- **Tranches**: Senior (AAA), Mezzanine (BBB), Junior (unrated)
- **Waterfall**: Payments flow to senior first, then junior
- **Metrics**: Issuance volume, spreads, ratings

## New Features Needed

### Market Dashboard
- Total market size
- Origination volumes over time
- Aggregate default rates
- Credit score distribution
- Interest rate environment

### Originator Dashboard
- Each lender's strategy
- Approval/denial rates
- Portfolio composition
- Profitability metrics
- Competitive positioning

### Investor Dashboard
- Capital allocation by risk level
- Returns by security type
- Exposure to different originators
- Mark-to-market values

### Supply Chain Flow Visualization
- Interactive Sankey diagram showing money flows
- Borrower payments → Servicer → Securities → Investors
- Visual representation of the waterfall

### Scenario Analysis
- Economic shocks (recession, job losses)
- Interest rate changes
- Regulatory changes
- Competitive dynamics

## Implementation Phases

### Phase 1: Multi-Borrower Foundation (2-3 hours)
- [ ] Create borrower population generator
- [ ] Add multiple borrower profiles (prime, near-prime, subprime)
- [ ] Update MarketSim to handle multiple borrowers
- [ ] Show aggregate statistics

### Phase 2: Multiple Originators (2-3 hours)
- [ ] Create multiple originator entities
- [ ] Different underwriting strategies per originator
- [ ] Competitive dynamics (pricing, approval rates)
- [ ] Originator performance metrics

### Phase 3: Investor & Securitization (3-4 hours)
- [ ] Implement full securitization logic (from CLAUDE.md)
- [ ] Multiple investor types with different risk appetites
- [ ] Security tranching (senior, mezzanine, junior)
- [ ] Payment waterfall
- [ ] Investor returns calculation

### Phase 4: Market UI (4-5 hours)
- [ ] Market overview dashboard
- [ ] Originator comparison view
- [ ] Investor portfolio view
- [ ] Securitization tracker
- [ ] Flow diagram visualization

### Phase 5: Advanced Features (3-4 hours)
- [ ] Economic scenarios (recession, boom)
- [ ] Regulatory interventions
- [ ] Competitive strategy adjustments
- [ ] Time-series charts for all metrics

### Phase 6: Interactive Controls (2-3 hours)
- [ ] Adjust interest rates
- [ ] Trigger economic shocks
- [ ] Change regulatory parameters
- [ ] Adjust originator strategies

## Key Metrics to Display

### System Level
- Total loans outstanding
- Aggregate default rate
- Average credit score
- Total interest paid
- Capital efficiency

### Originator Level (per lender)
- Loans originated (count & $)
- Approval rate
- Average APR
- Default rate
- Return on assets (ROA)
- Net interest margin

### Investor Level (per fund)
- Capital deployed
- Expected return
- Actual return
- Risk-adjusted return (Sharpe ratio)
- Exposure by originator
- Exposure by credit grade

### Borrower Level (aggregate)
- Total borrowers
- Score distribution
- Delinquency rate
- Median debt-to-income
- Total debt burden

## Educational Value

This expanded simulator teaches:
1. **Market dynamics**: How supply/demand affects rates
2. **Risk pricing**: Why subprime pays higher rates
3. **Securitization**: How loans become securities
4. **Risk transfer**: From originators to investors
5. **Systemic risk**: How defaults cascade through system
6. **Moral hazard**: Originate-to-distribute model risks
7. **Regulatory impact**: Why rules like Dodd-Frank exist
8. **2008 Financial Crisis**: How subprime mortgages caused problems

## Technical Approach

### Data Structure
```typescript
interface MarketState {
  borrowers: BorrowerProfile[];
  originators: Originator[];
  servicers: Servicer[];
  investors: Investor[];
  securities: Security[];
  month: number;
  economicConditions: EconomicEnvironment;
}

interface EconomicEnvironment {
  unemploymentRate: number;
  baseInterestRate: number;
  gdpGrowth: number;
  sentiment: 'boom' | 'normal' | 'recession';
}
```

### Simulation Loop
```typescript
function stepMarket() {
  // 1. Economic conditions affect borrower income/employment
  updateEconomicConditions();

  // 2. Borrowers apply for credit
  generateCreditApplications();

  // 3. Originators compete to approve loans
  processApplications();

  // 4. Borrowers make (or miss) payments
  processPayments();

  // 5. Servicers collect and distribute cash
  serviceLoans();

  // 6. Originators package loans into securities
  securitizeLoans();

  // 7. Investors receive distributions
  distributeToInvestors();

  // 8. Update all metrics
  updateMetrics();
}
```

## UI Layout

```
┌─────────────────────────────────────────────┐
│  Market Overview                             │
│  Toggle: [Individual] [Market]              │
└─────────────────────────────────────────────┘

┌──────────────┬──────────────┬──────────────┐
│  Borrowers   │ Originators  │  Investors   │
│              │              │              │
│  1000 total  │ 3 lenders    │ 5 funds      │
│  680 avg     │ $10M volume  │ $50M capital │
│  3% default  │ 2.5% ROA     │ 8% return    │
└──────────────┴──────────────┴──────────────┘

┌─────────────────────────────────────────────┐
│  Supply Chain Flow                           │
│  [Sankey diagram showing money flows]       │
└─────────────────────────────────────────────┘

┌──────────────┬──────────────────────────────┐
│  Originators │  Investor Portfolio          │
│              │                              │
│  [Comparison │  [Asset allocation           │
│   table]     │   by risk/return]            │
└──────────────┴──────────────────────────────┘

┌─────────────────────────────────────────────┐
│  Time Series                                 │
│  [Charts: origination, defaults, returns]   │
└─────────────────────────────────────────────┘
```

## Total Effort Estimate

- Phase 1-2: 4-6 hours (multi-borrower + multi-originator)
- Phase 3: 3-4 hours (investors + securitization)
- Phase 4: 4-5 hours (market UI)
- Phase 5-6: 5-7 hours (advanced features)

**Total: 16-22 hours** for full market simulator

## Next Steps

1. Start with Phase 1: Create borrower population
2. Update MarketSim to handle multiple borrowers
3. Add market-level statistics
4. Build out from there

Would you like me to proceed with implementation?
