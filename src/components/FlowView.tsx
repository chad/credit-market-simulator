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
function createInitialNodes(simulator: MarketSimulator): Node[] {
  const state = simulator.getState();
  const nodes: Node[] = [];

  // Borrower Pool
  nodes.push({
    id: 'borrowers',
    type: 'borrowerPool',
    position: { x: 100, y: 300 },
    data: {
      count: state.borrowerCount,
      avgScore: Math.round(state.marketMetrics?.averageScore || 680),
    },
  });

  // Originators
  const originatorY = [150, 300, 450];
  state.originatorMetrics.forEach((orig, idx) => {
    nodes.push({
      id: orig.id,
      type: 'originator',
      position: { x: 400, y: originatorY[idx] },
      data: orig as unknown as Record<string, unknown>,
    });
  });

  // Bureau
  nodes.push({
    id: 'bureau',
    type: 'bureau',
    position: { x: 400, y: 600 },
    data: {
      totalRecords: state.borrowerCount,
      avgScore: Math.round(state.marketMetrics?.averageScore || 680),
    },
  });

  // Servicers (one per originator)
  state.originatorMetrics.forEach((orig, idx) => {
    nodes.push({
      id: `SERV_${orig.id}`,
      type: 'servicer',
      position: { x: 700, y: originatorY[idx] },
      data: {
        id: `SERV_${orig.id}`,
        name: `Servicer ${orig.name}`,
        loansServiced: orig.activeLoans,
      },
    });
  });

  // Securitizer (if enabled)
  if (state.securitizationEnabled) {
    nodes.push({
      id: 'securitizer',
      type: 'securitizer',
      position: { x: 1000, y: 300 },
      data: {
        securities: state.securities.length,
        activeSecurities: state.securities.filter(s => s.status === 'Active').length,
      },
    });

    // Investors
    const investorY = [100, 200, 300, 400, 500];
    state.investors.forEach((inv, idx) => {
      nodes.push({
        id: inv.id,
        type: 'investor',
        position: { x: 1300, y: investorY[idx] },
        data: inv as unknown as Record<string, unknown>,
      });
    });
  }

  // Regulator
  nodes.push({
    id: 'regulator',
    type: 'regulator',
    position: { x: 550, y: 750 },
    data: {
      name: 'Regulatory Oversight',
      watching: ['ECOA', 'FCRA', 'TILA'],
    },
  });

  return nodes;
}

// Create initial edges
function createInitialEdges(simulator: MarketSimulator): Edge[] {
  const state = simulator.getState();
  const edges: Edge[] = [];

  // Borrowers to Originators (applications/disbursements)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `borrowers-${orig.id}`,
      source: 'borrowers',
      target: orig.id,
      type: 'smoothstep',
      animated: false,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    });
  });

  // Originators to Servicers
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `${orig.id}-SERV_${orig.id}`,
      source: orig.id,
      target: `SERV_${orig.id}`,
      type: 'smoothstep',
      style: { stroke: '#10b981', strokeWidth: 2 },
    });
  });

  // Servicers to Bureau (info)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `SERV_${orig.id}-bureau`,
      source: `SERV_${orig.id}`,
      target: 'bureau',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#8b5cf6', strokeWidth: 1, strokeDasharray: '5,5' },
    });
  });

  // Bureau to Originators (info)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `bureau-${orig.id}`,
      source: 'bureau',
      target: orig.id,
      type: 'smoothstep',
      style: { stroke: '#8b5cf6', strokeWidth: 1, strokeDasharray: '5,5' },
    });
  });

  // Securitization edges (if enabled)
  if (state.securitizationEnabled) {
    // Originators to Securitizer
    state.originatorMetrics.forEach((orig) => {
      edges.push({
        id: `${orig.id}-securitizer`,
        source: orig.id,
        target: 'securitizer',
        type: 'smoothstep',
        style: { stroke: '#f59e0b', strokeWidth: 2 },
      });
    });

    // Securitizer to Investors
    state.investors.forEach((inv) => {
      edges.push({
        id: `securitizer-${inv.id}`,
        source: 'securitizer',
        target: inv.id,
        type: 'smoothstep',
        style: { stroke: '#ec4899', strokeWidth: 2 },
      });
    });
  }

  // Regulator oversight (dashed connections)
  state.originatorMetrics.forEach((orig) => {
    edges.push({
      id: `${orig.id}-regulator`,
      source: orig.id,
      target: 'regulator',
      type: 'smoothstep',
      style: { stroke: '#1e40af', strokeWidth: 1, strokeDasharray: '5,5', opacity: 0.3 },
    });
  });

  return edges;
}
