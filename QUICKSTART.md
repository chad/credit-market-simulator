# Quick Start Guide

Get the Credit Simulator running in under 2 minutes!

## Installation

```bash
npm install
```

That's it! All dependencies will be installed automatically.

## Running the Simulator

### Option 1: Auto-open in browser (Recommended)

```bash
npm start
```

This will start the development server and automatically open http://localhost:5173 in your browser.

### Option 2: Manual start

```bash
npm run dev
```

Then open http://localhost:5173 in your browser.

## Using the Simulator

### 1. Create Your Profile

When you first open the app, you'll see a profile form. Fill in:

- **Your Name**: Any name you want
- **Monthly Income**: e.g., $5,000
- **Monthly Expenses**: e.g., $3,000 (keep lower than income!)
- **Cash on Hand**: e.g., $1,000

Click "Start Simulation" to begin.

### 2. Apply for Credit

Once your profile is created:

1. Choose a loan type (Credit Card, Personal Loan, or Auto)
2. Enter the amount you want (try $5,000 to start)
3. Click "Apply"
4. See if you're approved and what APR you get!

### 3. Step Through Time

- Click **"Step 1 Month"** to advance time manually
- Or click **"Auto Run"** to watch the simulation run automatically
- Each month:
  - Your income and expenses are processed
  - Loan payments are due
  - Your credit score updates based on payment history

### 4. Watch Your Score

- Your credit score is displayed prominently (300-850)
- See the breakdown of factors affecting your score
- Watch the score history chart as you progress

## Tips for Learning

### Experiment 1: Perfect Payment History
1. Start with income $5,000, expenses $3,000, cash $5,000
2. Apply for a $3,000 credit card
3. Run the simulation for 12 months
4. Watch your score improve as you pay on time!

### Experiment 2: What Happens When You Miss Payments?
1. Start with income $3,000, expenses $2,800, cash $500
2. Apply for a $5,000 personal loan
3. Run the simulation
4. You'll likely miss payments and see your score drop

### Experiment 3: High Utilization
1. Get approved for a credit card
2. Notice how your utilization (balance/limit) affects your score
3. Lower utilization = higher score!

## Other Commands

```bash
npm run build    # Build for production
npm run preview  # Preview production build
npm run check    # Type-check without building
```

## Need Help?

See the main [README.md](README.md) for more detailed documentation.

## Common Issues

**Port already in use?**
```bash
# Kill the process on port 5173
lsof -ti:5173 | xargs kill -9
```

**Dependencies not working?**
```bash
rm -rf node_modules package-lock.json
npm install
```

Enjoy learning about credit! 🎓💳
