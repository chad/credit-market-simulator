# Flow Visualization Plan

## Overview

Create an alternative view that visualizes the flow of money and information through the credit system as the simulation runs. This will use a node-and-edge graph representation with real-time animations.

## User Request

> "after you finish all this make a plan for adding a feature that allows someone to visualize the flow of money and information through the system as it runs. an alternative view with annotated nodes and edges that updates as the simulation runs"

## Goals

1. **Educational**: Help users understand how money and information flows through the credit system
2. **Real-time**: Update as the simulation runs, showing active flows
3. **Interactive**: Allow clicking on nodes/edges to see details
4. **Dual Flow Types**: Distinguish between money flows and information flows

## Architecture

### View Mode

Add a third view mode alongside Individual and Market views:
- Individual View
- Market View
- **Flow View** (NEW)

### Technology Stack

**Option 1: React Flow** (Recommended)
- Library: `react-flow-renderer` or `@xyflow/react`
- Pros: Built for React, drag-and-drop, customizable
- Cons: Learning curve

**Option 2: D3.js**
- Library: `d3` + custom React wrapper
- Pros: Maximum control, powerful animations
- Cons: More complex implementation

**Option 3: Vis.js Network**
- Library: `vis-network`
- Pros: Easy network graphs, good performance
- Cons: Less React-friendly

**Recommendation**: Start with **React Flow** for ease of use and React integration.

## Node Types

### 1. Borrower Pool Node
```typescript
{
  id: "borrowers",
  type: "borrowerPool",
  data: {
    count: 500,
    avgScore: 685,
    avgCash: 5234,
    activeApplications: 12
  },
  position: { x: 100, y: 200 }
}
```

Visual:
- Icon: 👥
- Color: Blue gradient
- Size: Proportional to borrower count
- Animation: Pulse on applications

### 2. Originator Nodes (3)
```typescript
{
  id: "BIG_BANK",
  type: "originator",
  data: {
    name: "Big Bank",
    strategy: "conservative",
    applications: 123,
    approvals: 89,
    volumeOriginated: 2.4M,
    activeLoans: 456
  },
  position: { x: 400, y: 100 }
}
```

Visual:
- Icon: 🏦
- Color: Green (conservative), Orange (moderate), Red (aggressive)
- Size: Proportional to volume
- Animation: Glow on loan origination

### 3. Bureau Node
```typescript
{
  id: "bureau",
  type: "bureau",
  data: {
    totalRecords: 500,
    recentUpdates: 23,
    avgProcessingTime: "35 days"
  },
  position: { x: 400, y: 400 }
}
```

Visual:
- Icon: 📊
- Color: Purple
- Animation: Flash on score updates

### 4. Servicer Nodes (3)
```typescript
{
  id: "SERV_BIG",
  type: "servicer",
  data: {
    loansServiced: 456,
    monthlyPaymentsCollected: 123K,
    delinquencies: 12
  },
  position: { x: 700, y: 100 }
}
```

Visual:
- Icon: 💼
- Color: Teal
- Animation: Rotate on payment processing

### 5. Securitizer Node (if enabled)
```typescript
{
  id: "securitizer",
  type: "securitizer",
  data: {
    securities: 3,
    totalLoansPackaged: 234,
    monthlyDistributions: 45K
  },
  position: { x: 1000, y: 200 }
}
```

Visual:
- Icon: 📦
- Color: Gold
- Animation: Expand on securitization event

### 6. Investor Nodes (5, if securitization enabled)
```typescript
{
  id: "INV_PENSION",
  type: "investor",
  data: {
    name: "State Pension Fund",
    type: "PensionFund",
    deployed: 150K,
    returns: 7.2K,
    yield: 5.8%
  },
  position: { x: 1300, y: 50 }
}
```

Visual:
- Icon: 💰
- Color: Based on risk appetite (Green=Low, Yellow=Med, Red=High)
- Animation: Grow on distributions received

### 7. Regulator Node
```typescript
{
  id: "regulator",
  type: "regulator",
  data: {
    complianceChecks: 123,
    violations: 0,
    recentEvents: ["TILA disclosure", "ECOA notice"]
  },
  position: { x: 400, y: 600 }
}
```

Visual:
- Icon: ⚖️
- Color: Navy blue
- Animation: Pulse on compliance events

## Edge Types

### Money Flow Edges (Solid Lines)

1. **Loan Disbursement** (Originator → Borrower)
   - Color: Green
   - Animation: Particles flowing from originator to borrower
   - Triggered: On loan approval
   - Label: Amount (e.g., "$15,000")

2. **Loan Payment** (Borrower → Servicer)
   - Color: Blue
   - Animation: Particles flowing from borrower to servicer
   - Triggered: On successful payment
   - Label: Payment amount

3. **Loan Sale** (Originator → Securitizer)
   - Color: Gold
   - Animation: Particles flowing on securitization
   - Triggered: Every 6 months when securitization happens
   - Label: Number of loans, total principal

4. **Investor Subscription** (Investor → Securitizer)
   - Color: Purple
   - Animation: Particles flowing from investor to securitizer
   - Triggered: On new security creation
   - Label: Investment amount

5. **Distribution Payment** (Securitizer → Investor)
   - Color: Green
   - Animation: Particles flowing monthly
   - Triggered: Monthly distributions
   - Label: Interest + principal amounts

### Information Flow Edges (Dashed Lines)

1. **Credit Application** (Borrower → Originator)
   - Color: Light blue (dashed)
   - Animation: Quick pulse
   - Triggered: On application
   - Label: "Credit inquiry"

2. **Credit Pull** (Originator → Bureau)
   - Color: Purple (dashed)
   - Animation: Quick pulse
   - Triggered: During underwriting
   - Label: "Score: 720"

3. **Tradeline Reporting** (Servicer → Bureau)
   - Color: Orange (dashed)
   - Animation: Delayed pulse (35 days)
   - Triggered: On payment or delinquency
   - Label: "Payment status"

4. **Score Update** (Bureau → Borrower)
   - Color: Blue (dashed)
   - Animation: Pulse back to borrower
   - Triggered: After bureau update
   - Label: "New score: 735"

5. **Compliance Report** (Originator → Regulator)
   - Color: Navy (dashed)
   - Animation: Steady flow
   - Triggered: On regulatory events
   - Label: "TILA disclosure"

## Layout Strategies

### Default Layout (Left-to-Right Flow)
```
Borrowers → Originators → Servicers → Securitizer → Investors
              ↕              ↕
            Bureau       Regulator
```

### Hierarchical Layout
```
                Regulator (top)
                     ↓
    Borrowers → Originators → Servicers
                     ↕              ↓
                  Bureau      Securitizer → Investors
```

### Circular Layout
```
         Borrowers
            ↓
    Originators (ring)
            ↓
        Servicers
            ↓
      Securitizer
            ↓
       Investors

    Bureau & Regulator in center
```

**Recommendation**: Start with **left-to-right** for clarity.

## Animation System

### Particle Animation
When money/information flows, show animated particles along edges:

```typescript
interface FlowParticle {
  id: string;
  edgeId: string;
  progress: number; // 0-1
  type: 'money' | 'info';
  amount?: number;
  label?: string;
  timestamp: number;
}
```

Implementation:
- Use CSS animations or Canvas
- Particles move along SVG path
- Different speeds for money (slower) vs info (faster)
- Max 50 particles at once (performance)

### Node Animations
- **Pulse**: Scale up/down on events
- **Glow**: Outer glow when active
- **Color shift**: Background color change on state change
- **Counter**: Animated numbers counting up

## UI Components

### 1. FlowView.tsx (Main Component)
```typescript
export function FlowView() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [particles, setParticles] = useState<FlowParticle[]>([]);

  // Subscribe to simulator events
  useEffect(() => {
    eventBus.subscribe(handleFlowEvent);
  }, []);

  return (
    <ReactFlow nodes={nodes} edges={edges}>
      <Background />
      <Controls />
      <MiniMap />
      <ParticleLayer particles={particles} />
      <AnnotationLayer />
    </ReactFlow>
  );
}
```

### 2. Custom Node Components
- `BorrowerPoolNode.tsx`
- `OriginatorNode.tsx`
- `ServicerNode.tsx`
- `SecuritizerNode.tsx`
- `InvestorNode.tsx`
- `BureauNode.tsx`
- `RegulatorNode.tsx`

Each with:
- Icon/title
- Key metrics
- Visual state indicators
- Tooltip with details

### 3. FlowLegend.tsx
Shows:
- Node types and colors
- Edge types (money vs info)
- What animations mean
- Educational notes

### 4. FlowControls.tsx
- Play/Pause simulation
- Speed control (0.5x, 1x, 2x)
- Toggle money/info flows
- Filter by entity type
- Reset layout
- Export view as image

### 5. EventTimeline.tsx (Side Panel)
Real-time event log showing:
- Recent flows
- Click to highlight in graph
- Filter by type
- "What just happened" explanations

## Event Mapping

Map simulator events to visual flows:

```typescript
// In FlowViewController
const handleSimulatorEvent = (event: DomainEvent) => {
  switch (event.type) {
    case 'CreditApplied':
      createInfoFlow('borrowers', findOriginatorId(), 'Application');
      break;

    case 'CreditDecisioned':
      if (event.approved) {
        createMoneyFlow(event.originatorId, 'borrowers', event.amount);
      }
      break;

    case 'PaymentPosted':
      createMoneyFlow('borrowers', event.servicerId, event.amount);
      break;

    case 'LoansSecuritized':
      createMoneyFlow(event.originatorId, 'securitizer', 'Loans');
      break;

    case 'SecurityDistribution':
      createMoneyFlow('securitizer', event.investorId, event.interest + event.principal);
      break;

    case 'BureauReportReady':
      createInfoFlow(event.servicerId, 'bureau', 'Tradeline update');
      break;
  }
};
```

## Performance Considerations

### Optimization Strategies
1. **Aggregate flows**: Group multiple small flows into one animation
2. **Throttle updates**: Max 30 FPS for animations
3. **Particle pooling**: Reuse particle objects
4. **Canvas rendering**: Use Canvas for particles, not DOM
5. **Viewport culling**: Don't render off-screen particles
6. **Level of detail**: Simplify animations when zoomed out

### Scalability
- With 500 borrowers, don't show individual borrowers
- Use single "Borrower Pool" node
- Aggregate loan flows (e.g., "15 loans this second")
- Show monthly summaries, not every transaction

## Educational Annotations

### Pop-up Explanations
When clicking on nodes or edges, show:

**Originator Node**:
> **What is a Lender/Originator?**
>
> A lender originates (creates) loans. They:
> - Review credit applications
> - Check credit scores
> - Decide APR based on risk
> - Disburse funds to borrowers
>
> Big Bank: Conservative strategy, focuses on prime borrowers
> Online Lender: Aggressive strategy, higher risk tolerance

**Payment Edge**:
> **Borrower Payment Flow**
>
> When a borrower makes a payment:
> 1. Cash leaves borrower's account
> 2. Servicer receives and processes payment
> 3. Payment split: Interest (lender profit) + Principal (loan paydown)
> 4. Servicer reports to credit bureau (35 days later)
> 5. Credit score updated based on payment history

### Scenario Highlights
During key events, highlight and explain:

**Recession Trigger**:
- Highlight borrowers turning red (struggling)
- Show payment edges thinning (fewer payments)
- Servicer nodes flash red (delinquencies)
- Educational popup: "This is how economic shocks cascade"

**Securitization Event**:
- Animate loans moving from originators to securitizer
- Show investors connecting to security
- Educational popup: "This is how the 2008 crisis was created"

## Implementation Phases

### Phase 1: Basic Structure (2-3 hours)
- [ ] Install React Flow library
- [ ] Create FlowView component
- [ ] Add view mode toggle (Individual/Market/Flow)
- [ ] Create static node layout
- [ ] Create static edges
- [ ] Test basic rendering

### Phase 2: Event Integration (2-3 hours)
- [ ] Subscribe to EventBus in FlowView
- [ ] Map domain events to flow events
- [ ] Create particle system
- [ ] Implement basic animations
- [ ] Test with live simulation

### Phase 3: Custom Nodes (3-4 hours)
- [ ] Create custom node components
- [ ] Add icons and styling
- [ ] Implement node animations (pulse, glow)
- [ ] Add metrics display
- [ ] Add tooltips

### Phase 4: Advanced Animations (2-3 hours)
- [ ] Implement particle pooling
- [ ] Add Canvas rendering for particles
- [ ] Create flow aggregation logic
- [ ] Add particle trails
- [ ] Optimize performance

### Phase 5: Educational Layer (2-3 hours)
- [ ] Create FlowLegend component
- [ ] Add click handlers for explanations
- [ ] Create EventTimeline
- [ ] Add scenario highlights
- [ ] Write educational annotations

### Phase 6: Polish (1-2 hours)
- [ ] Add FlowControls (play/pause/speed)
- [ ] Implement layout algorithms
- [ ] Add export functionality
- [ ] Test all flows
- [ ] Documentation

**Total Estimated Time**: 12-18 hours

## Example User Workflows

### Workflow 1: Understanding Loan Origination
1. User switches to Flow View
2. Clicks "Step 1 Month"
3. Sees particles flowing: Borrowers → Originators (applications)
4. Sees particles flowing back: Originators → Borrowers (disbursements)
5. Clicks on disbursement edge
6. Reads: "This is loan proceeds being disbursed to borrower. The originator sends the loan amount minus fees."

### Workflow 2: Watching Securitization
1. User enables securitization
2. Runs simulation for 6 months
3. At month 6, sees:
   - Multiple loan edges from originators to securitizer (gold particles)
   - Investor nodes light up and connect to securitizer
   - Money flows from investors to securitizer (purple)
4. Each month after:
   - Blue particles flow from borrowers → servicers (payments)
   - Green particles flow from securitizer → investors (distributions)
5. Clicks on securitizer node
6. Reads explanation of securitization process

### Workflow 3: Crisis Visualization
1. User runs normal economy for 12 months
2. Observes steady flow of green particles (payments)
3. Triggers recession
4. Observes:
   - Payment flows thin out
   - Red warning indicators on servicer nodes (delinquencies)
   - Investor yield bars turn orange/red (below target)
   - Bureau node pulses red (score downgrades)
5. Clicks on timeline event "Defaults spiked 3x"
6. Graph highlights affected flows
7. Reads explanation of cascade effect

## Technical Architecture

### State Management
```typescript
// Flow state separate from simulator state
interface FlowState {
  nodes: Map<string, FlowNode>;
  edges: Map<string, FlowEdge>;
  particles: FlowParticle[];
  activeFlows: ActiveFlow[];
  layout: LayoutConfig;
}

// Bridge between simulator and flow viz
class FlowController {
  constructor(simulator: MarketSimulator, eventBus: EventBus) {
    this.simulator = simulator;
    this.bus = eventBus;
    this.state = new FlowState();
  }

  updateFromSimulator(): void {
    // Update node data from simulator state
    this.updateNodeMetrics();
  }

  handleEvent(event: DomainEvent): void {
    // Convert event to flow animation
    this.createFlow(event);
  }
}
```

### Data Flow
```
Simulator State
    ↓
FlowController.updateFromSimulator()
    ↓
FlowState (nodes, edges)
    ↓
FlowView (React component)
    ↓
React Flow (rendering library)
    ↓
DOM/Canvas
```

## Alternative: Simple Version (MVP)

If full implementation is too complex, start with simpler version:

1. **Static Graph**: Show nodes and edges, no animation
2. **Highlight Active**: Color edges that had activity this month
3. **Aggregated Metrics**: Show total flows per month, not individual
4. **Click Details**: Click node to see detailed state
5. **Timeline**: Side panel showing what happened

Then iterate to add animations.

## Success Metrics

A successful flow visualization should:
- [ ] Make it immediately obvious who the participants are
- [ ] Show money and information flows distinctly
- [ ] Update in real-time as simulation runs
- [ ] Explain what each flow means when clicked
- [ ] Handle recession/boom scenarios visually
- [ ] Work performantly with 500 borrowers
- [ ] Be beautiful and engaging to watch

## Next Steps

After this plan is approved:
1. Install React Flow library
2. Create FlowView component structure
3. Build static layout with all nodes
4. Wire up to EventBus
5. Implement particle animations
6. Add educational annotations
7. Test and refine

## Questions to Resolve

- Should we show all 500 borrowers individually or aggregate?
  - **Recommendation**: Aggregate into pool for performance

- Should animations be real-time or summary-based?
  - **Recommendation**: Real-time for small flows, aggregate for large

- Should we support custom layouts or just one default?
  - **Recommendation**: Start with one, add more later

- Should flow view be read-only or allow interaction (dragging nodes)?
  - **Recommendation**: Allow dragging for user preference

- Should we show historical flows or just current?
  - **Recommendation**: Current + fade out (last 5 seconds)

## Conclusion

The flow visualization will transform the simulator from a data-driven tool into a visual storytelling experience. Users will SEE how the credit system works, not just read metrics. This is especially powerful for understanding:
- How lenders make money
- Why securitization is risky
- How defaults cascade through the system
- Where regulatory oversight matters

Estimated effort: 12-18 hours for full implementation, 4-6 hours for MVP.
