# Credit Simulator

An interactive web-based credit simulator with **two modes**:
1. **Individual View**: Learn how YOUR credit works (single borrower educational tool)
2. **Market View**: Explore the ENTIRE consumer credit supply chain (500 borrowers, 3 lenders, economic shocks)

## Features

### Individual View (Educational)
- **Interactive Simulation**: Step through time month-by-month to see how credit decisions affect YOUR score
- **Real Credit Mechanics**: Models credit scores (300-850), tradelines, payment history, utilization
- **Multiple Credit Products**: Apply for credit cards, personal loans, and auto loans
- **Live Feedback**: See approval/denial decisions with detailed explanations
- **Score Breakdown**: Understand exactly what affects your score
- **Cash Flow Tracking**: See where your money goes each month

### Market View (System-Level)
- **500 Borrowers**: Across prime, near-prime, and subprime tiers
- **3 Competing Lenders**: Big Bank (conservative), Online Lender (aggressive), Credit Union (moderate)
- **Economic Scenarios**: Trigger recessions or booms and watch the system respond
- **Market Analytics**: Track default rates, approval rates, origination volumes
- **Lender Comparison**: See how different strategies perform
- **Real-time Charts**: Visualize credit scores, defaults, and volumes over time
- **Securitization System** (optional): Package loans into Asset-Backed Securities (ABS)
  - See how loans are bundled and sold to investors
  - 5 investor types (Pension Funds, Hedge Funds, Banks, etc.) with different risk appetites
  - Watch cash flow from borrowers → lenders → investors
  - Understand the 2008 financial crisis mechanics
- **Supply Chain View**: Understand how capital flows through the credit system

## How It Works

The simulator models the US consumer credit market including:

- **Credit Bureaus**: Track your credit history and compute FICO-like scores
- **Lenders**: Underwrite loans based on credit score and debt-to-income ratio
- **Loan Servicers**: Process monthly payments and report to bureaus
- **Regulatory Compliance**: Models ECOA, FCRA, and TILA requirements

### Credit Score Calculation

Your credit score (300-850) is calculated based on:

- **Base Score**: Starts at 700
- **Utilization**: Higher credit card utilization lowers your score
- **Payment History**: Late payments and defaults significantly hurt your score
- **Credit Age**: Older accounts boost your score over time

### Approval Process

When you apply for credit:

1. Your credit score and loan type determine the APR (based on 2025 U.S. market rates)

   **Auto Loans:**
   - 760+: ~6% APR (Super-prime)
   - 700-759: ~8% APR (Prime)
   - 640-699: ~12% APR (Near-prime)
   - 580-639: ~16% APR (Subprime)
   - Below 580: ~20% APR (Deep subprime)

   **Credit Cards:**
   - 760+: ~19% APR (Prime cards)
   - 700-759: ~22% APR (Standard)
   - 640-699: ~27% APR (Fair credit)
   - 580-639: ~30% APR (Subprime)
   - Below 580: ~35% APR (High-risk)

   **Personal Loans:**
   - 760+: ~10% APR (Prime)
   - 700-759: ~15% APR (Good credit)
   - 640-699: ~22% APR (Near-prime)
   - 580-639: ~28% APR (Subprime)
   - Below 580: ~34% APR (Deep subprime)

2. Debt-to-income ratio affects approval
   - Must be able to afford monthly payment (≤20% of income)
   - High DTI (>35%) adds risk premium up to +3%

3. Legal cap: 36% APR maximum (most state small-loan laws)

4. Origination fee (4%) is deducted from disbursement

## Quick Start

### Running the Simulator

```bash
npm install
npm start
```

The app will open at http://localhost:5173

### Alternative Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## Usage Guide

1. **Create Your Profile**
   - Enter your name, monthly income, expenses, and starting cash
   - Click "Start Simulation"

2. **Apply for Credit**
   - Choose a credit type (Credit Card, Personal Loan, Auto)
   - Enter the amount you want to borrow
   - See if you're approved and at what rate

3. **Step Through Time**
   - Click "Step 1 Month" to advance time
   - Or click "Auto Run" to automatically advance
   - Watch your credit score change as you make (or miss) payments

4. **Monitor Your Credit**
   - View your credit score and its breakdown
   - Check your credit report (tradelines)
   - Track your active loans
   - See recent events in the activity log

## Educational Tips

- **Keep utilization low**: Try to use less than 30% of your credit limit
- **Pay on time**: Even one missed payment can drop your score 40-180 points
- **Build history**: Older accounts help your score (up to +60 points)
- **Watch your DTI**: Keep debt-to-income below 43% for better approval odds
- **Manage cash flow**: Make sure you have enough cash to make monthly payments

## Common Questions

### "Why does my cash keep increasing?"

This is normal! When you take out a loan, you **receive the loan amount as cash** (minus a 4% fee). Then, if your monthly income exceeds your expenses plus loan payments, your cash will continue to grow each month.

**Example:**
- Monthly income: $5,000
- Monthly expenses: $3,000
- Loan payment: $500
- **Net cash flow: +$1,500/month** ✅

Check the new **"Monthly Cash Flow"** breakdown in the Financial Status section to see exactly where your money is going!

For a detailed explanation, see [HOW_CASH_WORKS.md](HOW_CASH_WORKS.md)

## Technical Details

Built with:
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **Event-driven architecture** - Realistic simulation of credit reporting delays

The simulation uses a deterministic PRNG (pseudo-random number generator) for reproducible results.

## Project Structure

```
credit-sim/
├── src/
│   ├── lib/              # Core simulation engine
│   │   ├── types.ts      # TypeScript interfaces
│   │   ├── utils.ts      # Utility functions
│   │   ├── eventBus.ts   # Event system
│   │   ├── bureau.ts     # Credit bureau & scoring
│   │   ├── originator.ts # Lender/underwriting
│   │   ├── servicer.ts   # Loan servicing
│   │   └── marketSim.ts  # Main simulation controller
│   ├── components/       # React UI components
│   │   ├── ScoreDisplay.tsx
│   │   ├── BorrowerProfileForm.tsx
│   │   ├── LoanApplication.tsx
│   │   ├── TradelinesView.tsx
│   │   └── ...
│   ├── App.tsx          # Main app component
│   └── main.tsx         # Entry point
├── package.json
└── README.md
```

## Documentation

- **[README.md](README.md)** - This file: project overview and quick start
- **[QUICKSTART.md](QUICKSTART.md)** - 2-minute getting started guide
- **[HOW_CASH_WORKS.md](HOW_CASH_WORKS.md)** - Detailed cash flow explanation
- **[SECURITIZATION_GUIDE.md](SECURITIZATION_GUIDE.md)** - Complete guide to the securitization system
- **[FINAL_SUMMARY.md](FINAL_SUMMARY.md)** - Complete feature overview

## Development

This project was built following the reference implementation in CLAUDE.md, which contains a comprehensive TypeScript model of the US credit system.

## License

MIT
