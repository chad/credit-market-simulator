# Securitization System Guide

## Overview

The credit simulator now includes a complete securitization system that models how lenders package loans into Asset-Backed Securities (ABS) and sell them to institutional investors. This feature helps you understand the financial engineering behind the 2008 financial crisis.

## What is Securitization?

**Securitization** is the process of:
1. Taking many individual loans (mortgages, auto loans, credit cards)
2. Pooling them together
3. Creating securities backed by those loans
4. Selling shares of those securities to investors

### Why Do Lenders Securitize?

- **Get cash immediately** instead of waiting 3-5 years for loans to be repaid
- **Free up capital** to make more loans
- **Transfer risk** from the lender to investors
- **Earn fees** from origination and servicing

### Why Do Investors Buy?

Different investors have different goals:

- **Pension Funds** (Low Risk): Need safe, predictable returns to pay retirees
- **Insurance Companies** (Low Risk): Need reliable income to pay claims
- **Banks** (Medium Risk): Balance regulatory capital requirements with returns
- **Mutual Funds** (Medium Risk): Seek growth for retail investors
- **Hedge Funds** (High Risk): Chase high returns through riskier positions

## How It Works in the Simulator

### 1. Enable Securitization

In the Market View, after initializing the market, you'll see a "Securitization System" card. Click "Enable Securitization" to activate the feature.

### 2. Loan Packaging (Every 6 Months)

Every 6 months, the simulator automatically:
- Identifies **eligible loans**:
  - Must be Active (not defaulted)
  - Must be "seasoned" (at least 3 months old)
  - Must not already be in a security
  - Need at least 20 loans for a viable security

- Creates a **security** with:
  - Name: "Consumer ABS [Month]"
  - Collateral: The pool of loans
  - Coupon APR: 85% of average loan APR
    - *The 15% spread covers servicing fees and default cushion*

### 3. Investor Allocation

When a new security is created, 5 investor types automatically invest based on their strategies:

| Investor Type | Capital | Risk | Target Return | Allocation % |
|--------------|---------|------|---------------|--------------|
| Pension Fund | $500K | Low | 5% | 30% of cash |
| Insurance Co | $400K | Low | 6% | 30% of cash |
| Bank | $300K | Med | 8% | 50% of cash |
| Mutual Fund | $250K | Med | 10% | 50% of cash |
| Hedge Fund | $200K | High | 18% | 70% of cash |

**Investment Rules**:
- Only invest if security coupon ≥ 80% of target return
- Maximum 30% of any single security
- Minimum $10,000 investment

### 4. Monthly Cash Flow Distribution

Each month, borrowers make payments on their loans. This cash flows through to investors:

```
Borrower Payment
    ↓
Servicer processes payment
    ↓
Payment split: Interest + Principal
    ↓
Servicing fee deducted (0.5% annually / 12)
    ↓
Remaining cash distributed to investors
    ↓
Investors receive interest (income) + principal (return of capital)
```

### 5. Tranching (Future Enhancement)

The current system distributes payments pro-rata (proportionally). A more realistic model would use **tranching**:

**Senior Tranche** (70% of capital, 6% APR, AAA-rated):
- Gets paid FIRST
- Lowest risk, lowest return
- Pension funds and insurance companies

**Mezzanine Tranche** (20% of capital, 10% APR, BBB-rated):
- Gets paid SECOND
- Medium risk, medium return
- Banks and mutual funds

**Junior/Equity Tranche** (10% of capital, 18% APR, unrated):
- Gets paid LAST (or not at all if defaults are high)
- Highest risk, highest return
- Hedge funds

This creates a **payment waterfall**: senior investors are protected by the junior tranches, which absorb losses first.

## Understanding the 2008 Crisis

The securitization system helps you see how the 2008 financial crisis happened:

### Normal Market Conditions
1. Lenders make good loans to qualified borrowers
2. Loans packaged into securities with low default rates
3. Investors earn steady returns
4. Everyone happy ✅

### Crisis Scenario (Try This!)
1. Enable securitization
2. Run for 6 months to build a baseline
3. Trigger a **recession** (incomes drop 15%, unemployment rises)
4. Watch what happens:
   - **Borrowers** can't afford payments → defaults spike
   - **Securities** collect less cash → distributions fall
   - **Investors** earn less than expected → losses
   - **Senior tranches** might still be OK
   - **Junior tranches** get wiped out
   - **Hedge funds** lose everything

### Why 2008 Was Different

In 2008, **mortgages** were packaged into **MBS (Mortgage-Backed Securities)**:
- Lenders gave mortgages to unqualified borrowers (subprime)
- Rating agencies rated them AAA anyway
- Even "safe" senior tranches failed when defaults hit 10-15%
- Global financial system collapsed because everyone owned MBS

## Key Metrics to Watch

### Security Level
- **Coupon APR**: What the security promises to pay investors
- **Current Principal**: Remaining loan balances (shrinks as loans pay down)
- **Default Rate**: % of loans that have defaulted
- **Monthly Interest**: Cash flowing to investors
- **Monthly Principal**: Capital being returned to investors

### Investor Level
- **Deployed Capital**: How much they've invested
- **Current Yield**: Actual return they're earning (annualized)
- **Target Return**: What they need to earn
- **Meeting Target?**: ✓ if current yield ≥ target, ⚠ if below

## Educational Scenarios

### Scenario 1: Normal Market
1. Initialize market with 500 borrowers
2. Enable securitization
3. Auto-run for 24 months
4. **Expected**: Securities pay ~7-9% yield, low defaults, investors happy

### Scenario 2: Economic Shock
1. Initialize and enable securitization
2. Run 12 months (establish baseline)
3. Trigger **recession**
4. Run 12 more months
5. **Expected**:
   - Security yields drop as defaults spike
   - Junior investors (hedge funds) lose money
   - Senior investors (pensions) see reduced returns but stay positive

### Scenario 3: Recovery
1. After scenario 2, trigger **boom**
2. Run 12 months
3. **Expected**:
   - Defaults decrease
   - New securities perform better
   - Investors recover losses slowly

## Technical Details

### Code Structure

```
src/lib/
├── securitizer.ts          - Creates securities, tracks payments, distributes cash
├── investorManager.ts      - 5 investor types, auto-allocation, portfolio tracking
└── marketSimulator.ts      - Orchestrates securitization cycle

src/components/
├── SecuritizationControls.tsx   - Enable/disable toggle with explainer
├── SecuritizationOverview.tsx   - List of all securities with metrics
└── InvestorDashboard.tsx        - Investor portfolios and performance
```

### Key Classes

**Securitizer**:
- `createSecurity()`: Package loans into ABS
- `recordPayment()`: Track borrower payments flowing to securities
- `recordDefault()`: Track defaulted loans
- `distribute()`: Pay investors from collected cash
- `processMonth()`: Monthly distribution cycle

**InvestorManager**:
- `subscribe()`: Investor buys shares of security
- `autoAllocate()`: Automatically invest in new securities
- `getMetrics()`: Return current portfolio state

**MarketSimulator**:
- Every 6 months: package loans → create security → allocate investors
- Every month: process distributions from securitizer

## Glossary

- **ABS**: Asset-Backed Security - security backed by loans/receivables
- **Collateral**: The loans backing the security
- **Coupon**: The interest rate the security pays
- **Principal**: The original loan amount (amortizes over time)
- **Seasoned**: Loans that have been on the books for a while (lower risk)
- **Tranche**: A slice of a security with different risk/return characteristics
- **Waterfall**: Payment priority structure (senior first, junior last)
- **SPV**: Special Purpose Vehicle - legal entity that holds loans (not modeled)
- **Servicing Fee**: Payment to servicer for collecting payments (~0.5%/year)

## Further Learning

To understand more about securitization and the financial crisis:

- **Book**: "The Big Short" by Michael Lewis
- **Movie**: "The Big Short" (2015)
- **Documentary**: "Inside Job" (2010)
- **Explainer**: Khan Academy's "Financial Crisis" series

## Summary

The securitization system lets you:
1. See how loans become securities
2. Understand different investor motivations
3. Watch cash flow from borrowers → lenders → investors
4. Experience how economic shocks cascade through the system
5. Learn why 2008 happened and how to prevent it

Enable it, run some scenarios, and watch the magic (and sometimes disaster) of financial engineering!
