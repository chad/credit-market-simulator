# How Cash Works in the Credit Simulator

## Understanding Cash Flow

Many users notice their "Cash on Hand" keeps increasing and wonder if this is a bug. **It's not!** This is actually how money works in real life. Let me explain:

## When You Take Out a Loan

When you get approved for a loan, here's what happens:

1. **You receive the money** - The loan amount (minus a 4% origination fee) is added to your cash
2. **You owe the money back** - You now have debt that must be repaid with interest
3. **Monthly payments begin** - Each month, your loan payment is deducted from your cash

### Example:
- Apply for a $5,000 loan
- Origination fee: 4% × $5,000 = $200
- **You receive**: $4,800 added to your cash
- **You owe**: $5,000 (plus interest over time)

This is exactly how loans work in real life! When you get an auto loan, student loan, or personal loan, the money goes into your bank account, and then you make monthly payments.

## Why Cash Keeps Increasing

Each month in the simulation:

1. **Income is added**: `cash += monthlyIncome`
2. **Expenses are deducted**: `cash -= monthlyExpenses`
3. **Loan payments are deducted**: `cash -= loanPayments`

### The Math:

If your income exceeds your expenses plus loan payments, your cash will increase!

**Example 1: Positive Cash Flow**
```
Monthly Income:      $5,000
Monthly Expenses:    $3,000
Loan Payments:         $500
─────────────────────────────
Net Monthly Cash:   +$1,500  ← Cash increases by this amount!
```

Your cash grows by $1,500/month because you're earning more than you're spending. This is good! You're saving money.

**Example 2: Negative Cash Flow**
```
Monthly Income:      $3,000
Monthly Expenses:    $2,800
Loan Payments:         $500
─────────────────────────────
Net Monthly Cash:     -$300  ← Cash decreases by this amount!
```

Your cash shrinks by $300/month. Eventually, you'll run out of money and start missing loan payments, which will hurt your credit score!

## How to See Your Cash Flow

The simulator now shows a "Monthly Cash Flow" breakdown in the Financial Status section:

```
Income:           +$5,000
Expenses:         -$3,000
Loan Payments:      -$500
───────────────────────────
Net Monthly:     +$1,500
```

This helps you understand exactly where your money is going each month.

## Common Scenarios

### Scenario 1: "I took out a $5,000 loan and my cash went up!"

✅ **This is correct!**
- You received $4,800 (after 4% fee)
- You now owe $5,000 + interest
- You must make monthly payments

This is not free money - you have to pay it back!

### Scenario 2: "My cash keeps growing every month!"

✅ **This is correct if your income > expenses + loan payments**
- You're accumulating savings
- This is financially healthy!

⚠️ **This might be unrealistic for some scenarios**
- In real life, many people live paycheck to paycheck
- Try adjusting your expenses to be closer to your income

### Scenario 3: "My cash is going down every month!"

✅ **This is correct if your income < expenses + loan payments**
- You're spending more than you earn
- You'll eventually run out of money
- You'll start missing payments
- Your credit score will drop

This is a realistic scenario for many people learning about credit!

## Tips for Realistic Simulations

Want to see what happens when money is tight?

1. **Tight Budget**:
   - Income: $4,000
   - Expenses: $3,500
   - Take out a $5,000 loan
   - Watch your cash slowly decrease!

2. **Perfect Payments**:
   - Income: $5,000
   - Expenses: $3,000
   - Take out a $3,000 loan
   - Watch your score improve with on-time payments!

3. **Financial Disaster**:
   - Income: $3,000
   - Expenses: $2,900
   - Take out a $8,000 loan
   - Watch what happens when you can't afford payments!

## The Educational Point

The simulator teaches you:

1. **Loans add to cash** - You receive the money when approved
2. **But you must pay it back** - With interest!
3. **Cash flow matters** - Income must exceed expenses + debt payments
4. **Missing payments hurts** - Your credit score drops 40-180 points
5. **Building credit takes time** - Consistent on-time payments help your score

## Still Confused?

Look at the new **"Monthly Cash Flow"** section in the Financial Status panel. It breaks down exactly where your money comes from and where it goes each month.

Remember: The simulator is working correctly. If your cash is increasing, it means you have positive cash flow (good!). If it's decreasing, you're spending more than you earn (bad!).
