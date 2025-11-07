import { useEffect, useState } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  ConnectionLineType,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { MarketSimulator } from '../lib/marketSimulator';
import { EventBus, DomainEvent } from '../lib/eventBus';
import { BorrowerPoolNode } from './flow-nodes/BorrowerPoolNode';
import { OriginatorNode } from './flow-nodes/OriginatorNode';
import { BureauNode } from './flow-nodes/BureauNode';
import { ServicerNode } from './flow-nodes/ServicerNode';
import { SecuritizerNode } from './flow-nodes/SecuritizerNode';
import { InvestorNode } from './flow-nodes/InvestorNode';
import { RegulatorNode } from './flow-nodes/RegulatorNode';
import { CollectionsNode } from './flow-nodes/CollectionsNode';
import { RatingAgencyNode } from './flow-nodes/RatingAgencyNode';
import { PaymentProcessorNode } from './flow-nodes/PaymentProcessorNode';
import { FlowLegend } from './FlowLegend';
import { FlowControls } from './FlowControls';

const nodeTypes = {
  borrowerPool: BorrowerPoolNode,
  originator: OriginatorNode,
  bureau: BureauNode,
  servicer: ServicerNode,
  securitizer: SecuritizerNode,
  investor: InvestorNode,
  regulator: RegulatorNode,
  collections: CollectionsNode,
  ratingAgency: RatingAgencyNode,
  paymentProcessor: PaymentProcessorNode,
};

interface FlowViewProps {
  simulator: MarketSimulator;
  eventBus: EventBus;
  onSwitchToMarket: () => void;
}

interface FlowParticle {
  id: string;
  sourceId: string;
  targetId: string;
  progress: number; // 0-1
  type: 'money' | 'info';
  label?: string;
  amount?: number;
}

export function FlowView({ simulator, eventBus, onSwitchToMarket }: FlowViewProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [particles, setParticles] = useState<FlowParticle[]>([]);
  const [isAnimating, setIsAnimating] = useState(true);
  const [showMoneyFlows, setShowMoneyFlows] = useState(true);
  const [showInfoFlows, setShowInfoFlows] = useState(true);

  // Initialize nodes and edges
  useEffect(() => {
    const initialNodes = createInitialNodes(simulator);
    const initialEdges = createInitialEdges(simulator);
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [simulator, setNodes, setEdges]);

  // Subscribe to simulator events
  useEffect(() => {
    const handleEvent = (event: DomainEvent) => {
      if (isAnimating) {
        handleFlowEvent(event);
      }
    };

    eventBus.subscribe(handleEvent);
  }, [eventBus, isAnimating]);

  // Update nodes with current simulator state
  useEffect(() => {
    const updateInterval = setInterval(() => {
      updateNodesFromSimulator();
    }, 1000);

    return () => clearInterval(updateInterval);
  }, [simulator]);

  // Animate particles with requestAnimationFrame for better performance
  useEffect(() => {
    if (!isAnimating) return;

    let animationFrameId: number;
    let lastTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const delta = now - lastTime;

      // Target ~30 FPS instead of 50 FPS (33ms per frame)
      if (delta >= 33) {
        lastTime = now;

        setParticles((prev) => {
          // Update progress and filter completed particles
          const updated = prev
            .map((p) => ({
              ...p,
              progress: p.progress + 0.03, // 3% per frame (~33 frames = 1 second)
            }))
            .filter((p) => p.progress < 1.0); // Remove completed particles

          // Limit to 100 particles max to prevent performance issues
          // Keep the most recent particles
          return updated.slice(-100);
        });
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isAnimating]);

  const handleFlowEvent = (event: DomainEvent) => {
    switch (event.type) {
      case 'CreditApplied':
        if (showInfoFlows) {
          // Application goes from borrowers to a specific originator
          // But we don't know which one from this event, so skip for now
        }
        break;

      case 'CreditDecisioned':
        if (event.approved && showMoneyFlows) {
          // Loan disbursement: originator -> borrowers
          // Show APR as a percentage
          const aprPercent = (event.apr * 100).toFixed(1);
          createParticle(event.originatorId, 'borrowers', 'money', `Loan ${aprPercent}% APR`);
        }
        break;

      case 'PaymentPosted':
        if (showMoneyFlows) {
          // Payment: borrowers -> servicer
          // Show actual payment amount
          createParticle('borrowers', event.servicerId, 'money', `$${Math.round(event.amount)}`);
        }
        break;

      case 'BureauReportReady':
        if (showInfoFlows) {
          // Bureau report: need to know which servicer, but this is scheduled so skip
        }
        break;

      case 'BureauUpdated':
        if (showInfoFlows) {
          // Score update: bureau -> borrowers (info flow)
          createParticle('bureau', 'borrowers', 'info', `Score: ${event.score}`);
        }
        break;

      case 'LoansSecuritized':
        if (showMoneyFlows) {
          // Loans moving: originator(s) -> securitizer
          // Show number of loans being securitized
          const state = simulator.getState();
          if (state.originatorMetrics.length > 0) {
            createParticle(state.originatorMetrics[0].id, 'securitizer', 'money', `${event.loanIds.length} loans`);
          }
        }
        break;

      case 'InvestorSubscribed':
        if (showMoneyFlows) {
          // Investment: investor -> securitizer
          // Show investment amount
          const amountK = Math.round(event.amount / 1000);
          createParticle(event.investorId, 'securitizer', 'money', `$${amountK}K invest`);
        }
        break;

      case 'SecurityDistribution':
        if (showMoneyFlows) {
          // Distribution: securitizer -> investor
          // Show total distribution (interest + principal)
          const total = Math.round(event.interest + event.principal);
          createParticle('securitizer', event.investorId, 'money', `$${total} pmt`);
        }
        break;
    }
  };

  const createParticle = (sourceId: string, targetId: string, type: 'money' | 'info', label?: string, amount?: number) => {
    setParticles((prev) => {
      // Throttle: Don't create new particles if we're already at max capacity
      if (prev.length >= 100) {
        return prev;
      }

      const particle: FlowParticle = {
        id: `particle-${Date.now()}-${Math.random()}`,
        sourceId,
        targetId,
        progress: 0,
        type,
        label,
        amount,
      };

      return [...prev, particle];
    });
  };

  const updateNodesFromSimulator = () => {
    const state = simulator.getState();

    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.type === 'borrowerPool') {
          return {
            ...node,
            data: {
              ...node.data,
              count: state.borrowerCount,
              avgScore: Math.round(state.marketMetrics?.averageScore || 680),
            },
          };
        }

        if (node.type === 'originator') {
          const origMetrics = state.originatorMetrics.find((o) => o.id === node.id);
          if (origMetrics) {
            return {
              ...node,
              data: {
                ...node.data,
                ...origMetrics,
              },
            };
          }
        }

        return node;
      })
    );
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        padding: '1rem 2rem',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Credit System Flow Visualization</h1>
        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', opacity: 0.9 }}>
          Watch money and information flow through the credit system in real-time
        </p>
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
          ← Back to Market View
        </button>
      </header>

      {/* Flow Canvas */}
      <div style={{ flex: 1, position: 'relative' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          minZoom={0.5}
          maxZoom={1.5}
        >
          <Background color="#e5e7eb" gap={16} />
          <Controls />
          <MiniMap
            nodeColor={(node) => {
              switch (node.type) {
                case 'borrowerPool': return '#3b82f6';
                case 'originator': return '#10b981';
                case 'bureau': return '#8b5cf6';
                case 'servicer': return '#14b8a6';
                case 'securitizer': return '#f59e0b';
                case 'investor': return '#ec4899';
                case 'regulator': return '#1e40af';
                case 'collections': return '#dc2626';
                case 'ratingAgency': return '#7c3aed';
                case 'paymentProcessor': return '#0891b2';
                default: return '#6b7280';
              }
            }}
          />
          {/* Particle overlay - inside ReactFlow */}
          <ParticleOverlay particles={particles} nodes={nodes} />
        </ReactFlow>

        {/* Legend */}
        <div style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }}>
          <FlowLegend />
        </div>

        {/* Controls */}
        <div style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10 }}>
          <FlowControls
            isAnimating={isAnimating}
            showMoneyFlows={showMoneyFlows}
            showInfoFlows={showInfoFlows}
            onToggleAnimation={() => setIsAnimating(!isAnimating)}
            onToggleMoneyFlows={() => setShowMoneyFlows(!showMoneyFlows)}
            onToggleInfoFlows={() => setShowInfoFlows(!showInfoFlows)}
          />
        </div>
      </div>
    </div>
  );
}

// Particle overlay component that uses React Flow's viewport
function ParticleOverlay({ particles, nodes }: { particles: FlowParticle[]; nodes: Node[] }) {
  const { getViewport } = useReactFlow();
  const viewport = getViewport();

  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {particles.map((particle) => {
        const sourceNode = nodes.find((n) => n.id === particle.sourceId);
        const targetNode = nodes.find((n) => n.id === particle.targetId);

        if (!sourceNode || !targetNode) return null;

        // Calculate particle position in flow coordinate space
        const flowX = sourceNode.position.x + (targetNode.position.x - sourceNode.position.x) * particle.progress;
        const flowY = sourceNode.position.y + (targetNode.position.y - sourceNode.position.y) * particle.progress;

        // Apply viewport transform (zoom and pan) to convert to screen coordinates
        // Add node center offsets (nodes are ~180x80, so center is roughly +90, +40)
        const screenX = flowX * viewport.zoom + viewport.x + 90 * viewport.zoom;
        const screenY = flowY * viewport.zoom + viewport.y + 40 * viewport.zoom;

        const color = particle.type === 'money' ? '#10b981' : '#8b5cf6';
        const radius = 6 * viewport.zoom;

        return (
          <g key={particle.id}>
            {particle.label && viewport.zoom > 0.5 && (
              <>
                {/* Background rectangle for label */}
                <rect
                  x={screenX - (particle.label.length * 3.5 * viewport.zoom)}
                  y={screenY - 24 * viewport.zoom}
                  width={particle.label.length * 7 * viewport.zoom}
                  height={18 * viewport.zoom}
                  fill="white"
                  opacity={0.95}
                  rx={4 * viewport.zoom}
                  stroke={color}
                  strokeWidth={1.5}
                />
                <text
                  x={screenX}
                  y={screenY - 12 * viewport.zoom}
                  fill={color}
                  fontSize={Math.max(10, 11 * viewport.zoom)}
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {particle.label}
                </text>
              </>
            )}
            <circle
              cx={screenX}
              cy={screenY}
              r={Math.max(5, radius)}
              fill={color}
              opacity={0.9}
              filter="url(#glow)"
            />
          </g>
        );
      })}
    </svg>
  );
}

// Create initial nodes based on simulator state
// Layout: Vertical layers showing the complete credit system
function createInitialNodes(simulator: MarketSimulator): Node[] {
  const state = simulator.getState();
  const nodes: Node[] = [];

  // LAYER 0 (Top): Regulators - watching everyone
  nodes.push({
    id: 'regulator',
    type: 'regulator',
    position: { x: 700, y: 0 },
    data: {
      name: 'Regulatory Oversight',
      watching: ['CFPB', 'SEC', 'FDIC/OCC', 'FTC', 'State AGs'],
    },
  });

  // LAYER 1: Borrowers (left side)
  nodes.push({
    id: 'borrowers',
    type: 'borrowerPool',
    position: { x: 100, y: 200 },
    data: {
      count: state.borrowerCount,
      avgScore: Math.round(state.marketMetrics?.averageScore || 680),
    },
  });

  // LAYER 1: Bureau (right side) - connects to borrowers and lenders
  nodes.push({
    id: 'bureau',
    type: 'bureau',
    position: { x: 1300, y: 200 },
    data: {
      totalRecords: state.borrowerCount,
      avgScore: Math.round(state.marketMetrics?.averageScore || 680),
    },
  });

  // LAYER 2: Payment Processor (between borrowers and servicers)
  nodes.push({
    id: 'paymentProcessor',
    type: 'paymentProcessor',
    position: { x: 300, y: 400 },
    data: {
      name: 'Payment Processor',
      paymentsProcessed: state.marketMetrics?.paymentsThisMonth || 0,
    },
  });

  // LAYER 2: Originators (Lenders)
  const originatorY = [350, 450, 550];
  state.originatorMetrics.forEach((orig, idx) => {
    nodes.push({
      id: orig.id,
      type: 'originator',
      position: { x: 600, y: originatorY[idx] },
      data: orig as unknown as Record<string, unknown>,
    });
  });

  // LAYER 3: Servicers
  state.originatorMetrics.forEach((orig, idx) => {
    nodes.push({
      id: `SERV_${orig.id}`,
      type: 'servicer',
      position: { x: 900, y: originatorY[idx] },
      data: {
        id: `SERV_${orig.id}`,
        name: `Servicer ${orig.name}`,
        loansServiced: orig.activeLoans,
      },
    });
  });

  // LAYER 3: Collections (for defaulted loans)
  nodes.push({
    id: 'collections',
    type: 'collections',
    position: { x: 900, y: 700 },
    data: {
      name: 'Collections',
      accountsInCollections: state.marketMetrics?.defaultedLoans || 0,
      totalDebt: Math.round((state.marketMetrics?.totalPrincipalOutstanding || 0) * (state.marketMetrics?.defaultRate || 0)),
    },
  });

  // LAYER 4: Securitizer (always show, even if not enabled)
  nodes.push({
    id: 'securitizer',
    type: 'securitizer',
    position: { x: 1200, y: 450 },
    data: {
      securities: state.securities.length,
      activeSecurities: state.securities.filter(s => s.status === 'Active').length,
    },
  });

  // LAYER 4: Rating Agencies (evaluate securities)
  nodes.push({
    id: 'ratingAgency',
    type: 'ratingAgency',
    position: { x: 1500, y: 450 },
    data: {
      name: 'Rating Agencies',
      securitiesRated: state.securities.length,
    },
  });

  // LAYER 5: Investors (always show, even if not enabled)
  const investorY = [600, 650, 700, 750, 800];
  if (state.investors.length > 0) {
    state.investors.forEach((inv, idx) => {
      nodes.push({
        id: inv.id,
        type: 'investor',
        position: { x: 1200, y: investorY[idx] },
        data: inv as unknown as Record<string, unknown>,
      });
    });
  } else {
    // Show placeholder investors even if securitization not enabled
    const placeholderInvestors = [
      { id: 'INV_PENSION', name: 'Pension Funds' },
      { id: 'INV_INSURANCE', name: 'Insurance Cos' },
      { id: 'INV_MUTUAL', name: 'Mutual Funds' },
    ];
    placeholderInvestors.forEach((inv, idx) => {
      nodes.push({
        id: inv.id,
        type: 'investor',
        position: { x: 1200, y: investorY[idx] },
        data: {
          id: inv.id,
          name: inv.name,
          totalInvested: 0,
          totalCash: 0,
        },
      });
    });
  }

  return nodes;
}

// Create initial edges - showing complete credit system flows
function createInitialEdges(simulator: MarketSimulator): Edge[] {
  const state = simulator.getState();
  const edges: Edge[] = [];

  // === INFORMATION FLOWS (purple, dashed) ===

  // Bureau ← Borrowers (disputes, identity verification)
  edges.push({
    id: 'borrowers-bureau-info',
    source: 'borrowers',
    target: 'bureau',
    type: 'smoothstep',
    animated: true,
    style: { stroke: '#8b5cf6', strokeWidth: 1, strokeDasharray: '5,5' },
    label: 'disputes',
  });

  // Originators ← Bureau (credit pulls - happens BEFORE loan origination)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `bureau-${orig.id}-pull`,
      source: 'bureau',
      target: orig.id,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#8b5cf6', strokeWidth: 2, strokeDasharray: '5,5' },
      label: 'credit pull',
    });
  });

  // Servicers ↔ Bureau (bidirectional: reports + pulls for modifications)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `SERV_${orig.id}-bureau-report`,
      source: `SERV_${orig.id}`,
      target: 'bureau',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#8b5cf6', strokeWidth: 1, strokeDasharray: '5,5' },
      label: 'reports',
    });
    edges.push({
      id: `bureau-SERV_${orig.id}-pull`,
      source: 'bureau',
      target: `SERV_${orig.id}`,
      type: 'smoothstep',
      style: { stroke: '#8b5cf6', strokeWidth: 1, strokeDasharray: '5,5', opacity: 0.5 },
    });
  });

  // Securitizer → Rating Agencies (loan data for ratings)
  edges.push({
    id: 'securitizer-ratingAgency',
    source: 'securitizer',
    target: 'ratingAgency',
    type: 'smoothstep',
    animated: true,
    style: { stroke: '#7c3aed', strokeWidth: 1, strokeDasharray: '5,5' },
    label: 'loan data',
  });

  // Rating Agencies → Investors (ratings influence buying decisions)
  const investorIds = state.investors.length > 0
    ? state.investors.map(inv => inv.id)
    : ['INV_PENSION', 'INV_INSURANCE', 'INV_MUTUAL'];

  investorIds.forEach((invId) => {
    edges.push({
      id: `ratingAgency-${invId}`,
      source: 'ratingAgency',
      target: invId,
      type: 'smoothstep',
      style: { stroke: '#7c3aed', strokeWidth: 1, strokeDasharray: '5,5', opacity: 0.6 },
      label: 'ratings',
    });
  });

  // === MONEY FLOWS (solid lines, green/blue) ===

  // Borrowers → Originators (loan applications)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `borrowers-${orig.id}`,
      source: 'borrowers',
      target: orig.id,
      type: 'smoothstep',
      style: { stroke: '#3b82f6', strokeWidth: 2 },
      label: 'apply',
    });
  });

  // Originators → Borrowers (loan disbursement - opposite direction)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `${orig.id}-borrowers-disburse`,
      source: orig.id,
      target: 'borrowers',
      type: 'smoothstep',
      style: { stroke: '#10b981', strokeWidth: 2 },
      label: 'loan $',
    });
  });

  // Borrowers → Payment Processor (monthly payments)
  edges.push({
    id: 'borrowers-paymentProcessor',
    source: 'borrowers',
    target: 'paymentProcessor',
    type: 'smoothstep',
    style: { stroke: '#0891b2', strokeWidth: 2 },
    label: 'payments',
  });

  // Payment Processor → Servicers (ACH/card network settlement)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `paymentProcessor-SERV_${orig.id}`,
      source: 'paymentProcessor',
      target: `SERV_${orig.id}`,
      type: 'smoothstep',
      style: { stroke: '#0891b2', strokeWidth: 2 },
    });
  });

  // Originators → Servicers (loan transfer for servicing)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `${orig.id}-SERV_${orig.id}`,
      source: orig.id,
      target: `SERV_${orig.id}`,
      type: 'smoothstep',
      style: { stroke: '#10b981', strokeWidth: 1, opacity: 0.5 },
      label: 'servicing',
    });
  });

  // Servicers → Collections (defaulted loans)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `SERV_${orig.id}-collections`,
      source: `SERV_${orig.id}`,
      target: 'collections',
      type: 'smoothstep',
      style: { stroke: '#dc2626', strokeWidth: 1, strokeDasharray: '3,3' },
      label: 'defaults',
    });
  });

  // Collections → Servicers → Investors (recovery proceeds)
  edges.push({
    id: 'collections-recovery',
    source: 'collections',
    target: 'securitizer',
    type: 'smoothstep',
    style: { stroke: '#dc2626', strokeWidth: 1, opacity: 0.5 },
    label: 'recovery $',
  });

  // Servicers → Securitizer (loan pools for securitization)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `SERV_${orig.id}-securitizer`,
      source: `SERV_${orig.id}`,
      target: 'securitizer',
      type: 'smoothstep',
      style: { stroke: '#f59e0b', strokeWidth: 2 },
      label: 'loan pool',
    });
  });

  // Securitizer → Investors (securities issuance)
  investorIds.forEach((invId) => {
    edges.push({
      id: `securitizer-${invId}`,
      source: 'securitizer',
      target: invId,
      type: 'smoothstep',
      style: { stroke: '#ec4899', strokeWidth: 2 },
      label: 'ABS',
    });
  });

  // === CAPITAL RECYCLING LOOP (this is the key!) ===
  // Investors → Securitizer (capital to buy loan pools)
  investorIds.forEach((invId) => {
    edges.push({
      id: `${invId}-securitizer-capital`,
      source: invId,
      target: 'securitizer',
      type: 'smoothstep',
      style: { stroke: '#22c55e', strokeWidth: 3, strokeDasharray: '10,5' },
      label: 'capital $$$',
    });
  });

  // Securitizer → Originators (capital flows back to lenders)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `securitizer-${orig.id}-capital`,
      source: 'securitizer',
      target: orig.id,
      type: 'smoothstep',
      style: { stroke: '#22c55e', strokeWidth: 3, strokeDasharray: '10,5' },
      label: 'new capital',
    });
  });

  // === REGULATORY OVERSIGHT (watching everyone) ===
  // Regulator → All Originators (CFPB examinations)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `regulator-${orig.id}`,
      source: 'regulator',
      target: orig.id,
      type: 'smoothstep',
      style: { stroke: '#1e40af', strokeWidth: 1, strokeDasharray: '5,5', opacity: 0.3 },
    });
  });

  // Regulator → All Servicers (CFPB supervision)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `regulator-SERV_${orig.id}`,
      source: 'regulator',
      target: `SERV_${orig.id}`,
      type: 'smoothstep',
      style: { stroke: '#1e40af', strokeWidth: 1, strokeDasharray: '5,5', opacity: 0.3 },
    });
  });

  // Regulator → Securitizer (SEC oversight)
  edges.push({
    id: 'regulator-securitizer',
    source: 'regulator',
    target: 'securitizer',
    type: 'smoothstep',
    style: { stroke: '#1e40af', strokeWidth: 1, strokeDasharray: '5,5', opacity: 0.3 },
  });

  // Regulator → Collections (FTC/State AG oversight)
  edges.push({
    id: 'regulator-collections',
    source: 'regulator',
    target: 'collections',
    type: 'smoothstep',
    style: { stroke: '#1e40af', strokeWidth: 1, strokeDasharray: '5,5', opacity: 0.3 },
  });

  return edges;
}
