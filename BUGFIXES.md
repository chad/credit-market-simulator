# Bug Fixes - Cash Flow & Credit Score Issues

## Issues Reported

1. **Cash on hand kept increasing** and seemed invalid
2. **Cash could go negative** (unrealistic - can't have negative money)
3. **Credit score was increasing despite having negative cash** (should drop when missing payments)

## Root Causes

### Issue 1 & 2: Cash Flow Behavior

**What was happening:**
- When you take out a loan, the loan amount (minus 4% fee) is added to your cash - this is CORRECT
- Each month: `cash = cash + income - expenses`
- If `income > expenses`, cash grows - this is CORRECT and realistic!
- BUT: expenses could drive cash negative, which is unrealistic

**What was wrong:**
- Nothing was actually "broken" - the behavior was technically correct
- The issue was **lack of visibility** - users didn't understand why cash was increasing
- Cash COULD go negative if expenses exceeded available funds (unrealistic)

### Issue 3: Credit Score Not Dropping

**What was happening:**
- When you missed payments, loans should escalate: Current → Late30 → Late60 → Defaulted
- BUT there was a logic bug that prevented loans from ever reaching "Defaulted" status
- The condition `(this.prng.rand() < p && next !== "Defaulted")` meant if next was "Defaulted", it would stay at "Late60" forever
- So credit scores didn't drop as severely as they should

## Fixes Implemented

### Fix 1: Prevent Negative Cash (marketSim.ts)

**Before:**
```typescript
b.cashOnHand = round2(b.cashOnHand + b.monthlyIncome - b.monthlyExpenses);
```

**After:**
```typescript
// Add income first
b.cashOnHand = round2(b.cashOnHand + b.monthlyIncome);

// Deduct expenses, but can't go below $0
// In real life, if you don't have enough cash, you'd cut discretionary spending
const affordableExpenses = Math.min(b.monthlyExpenses, b.cashOnHand);
b.cashOnHand = round2(b.cashOnHand - affordableExpenses);

// Keep cash at $0 minimum (can't have negative cash without overdraft)
b.cashOnHand = Math.max(0, b.cashOnHand);
```

**Result:**
- Cash can never go below $0
- If you can't afford expenses, they're reduced (simulating cutting discretionary spending)
- More realistic behavior

### Fix 2: Add Cash Flow Breakdown (new component)

**Created:** `CashFlowBreakdown.tsx`

Shows monthly breakdown:
```
Income:           +$5,000
Expenses:         -$3,000
Loan Payments:      -$500
─────────────────
Net Monthly:     +$1,500
```

Also shows warnings:
- 💡 "Your cash grows by $X/month" (when positive)
- ⚠️ "You're short $X/month" (when negative)
- 🚨 "$0 cash! You're cutting expenses" (when broke)

**Result:**
- Users understand WHY cash is changing
- Clear visibility into cash flow
- Educational warnings

### Fix 3: Fix Late Payment Logic (servicer.ts)

**Before:**
```typescript
const p = b.cashOnHand < payment * 0.1 ? 0.6 : 0.2;
const actuallyNext = (this.prng.rand() < p && next !== "Defaulted") ? next : prev;
```

The `&& next !== "Defaulted"` condition prevented loans from ever defaulting!

**After:**
```typescript
// Probability of escalating to next delinquency level
const escalationChance = b.cashOnHand < payment * 0.1 ? 0.8 : 0.5;
const shouldEscalate = this.prng.rand() < escalationChance;

const actuallyNext = shouldEscalate ? next : prev;
```

**Result:**
- Loans can now properly escalate to Defaulted status
- 80% chance to escalate if cash is very low (<10% of payment)
- 50% chance to escalate if cash is low but not critical
- Credit scores will DROP when you miss payments

### Fix 4: Better Payment Issue Warnings (LoansView.tsx)

Added prominent warning when loans have payment issues:

```
⚠️ X loan(s) with payment issues!
Missing payments severely damages your credit score.
```

Shows at the top of the Active Loans section in red.

### Fix 5: Enhanced Loan Approval Message

When approved for a loan, now shows:
> "💰 Loan proceeds (minus 4% fee) added to your cash. You must make monthly payments or risk late fees and credit score damage!"

Makes it clear that:
1. You receive the loan money as cash
2. But you MUST pay it back
3. Missing payments hurts your credit

## How Cash Flow Actually Works Now

### Example 1: Positive Cash Flow (Healthy)
```
Starting Cash:    $1,000
Take $5,000 loan: +$4,800 (after 4% fee)
Cash Now:         $5,800

Each Month:
  Income:         +$5,000
  Expenses:       -$3,000
  Loan Payment:     -$500
  ─────────────────────
  Net:            +$1,500 ✅

After 12 months:  $5,800 + ($1,500 × 12) = $23,800
```

Your cash grows because you earn more than you spend. This is CORRECT!

### Example 2: Negative Cash Flow (Struggling)
```
Starting Cash:    $1,000
Take $5,000 loan: +$4,800 (after 4% fee)
Cash Now:         $5,800

Each Month:
  Income:         +$3,000
  Expenses:       -$2,800
  Loan Payment:     -$500
  ─────────────────────
  Net:              -$300 ❌

Month 1: $5,800 - $300 = $5,500
Month 2: $5,500 - $300 = $5,200
...
Month 19: $300 remaining
Month 20: $0 cash → Miss payment → Late30
Month 21: $0 cash → Miss payment → Late60 (maybe)
Month 22: $0 cash → Miss payment → Defaulted (maybe)
```

Eventually you run out of money and start missing payments. Your credit score drops 40-180 points!

### Example 3: Can't Afford Expenses (Broke)
```
Cash: $100
Income: $2,000/month
Expenses: $2,500/month

Month starts:
  Cash: $100
  Add income: $2,100
  Try to deduct $2,500 expenses
  But only have $2,100
  Actual expenses: $2,100 (all your cash)
  Cash remaining: $0

You're cutting back on everything. Can't make loan payments either!
```

## Testing the Fixes

### Test 1: Verify Cash Can't Go Negative
1. Create profile: Income $2,000, Expenses $3,000, Cash $500
2. Step forward 2 months
3. Cash should be $0, NOT negative ✅

### Test 2: Verify Loans Can Default
1. Create profile: Income $3,000, Expenses $2,900, Cash $500
2. Take out $8,000 loan
3. Step forward 10+ months
4. You should start missing payments
5. Loan status should change: Current → Late30 → Late60 → Defaulted ✅
6. Credit score should DROP significantly ✅

### Test 3: Verify Cash Flow Visibility
1. Create any profile
2. Take out a loan
3. Check "Financial Status" section
4. You should see "Monthly Cash Flow" breakdown ✅
5. Shows income, expenses, loan payments, and net ✅

## Updated Documentation

- **README.md** - Added "Common Questions" section explaining cash behavior
- **HOW_CASH_WORKS.md** - Comprehensive explanation with examples
- **BUGFIXES.md** - This file, documenting all fixes

## Summary

All issues are now fixed:
- ✅ Cash cannot go negative (capped at $0)
- ✅ Cash flow is clearly explained with breakdowns
- ✅ Late payments properly escalate to Default
- ✅ Credit scores drop when you miss payments
- ✅ Better warnings throughout the UI
- ✅ More realistic and educational simulation

The simulator now accurately models what happens when you can't afford loan payments!
