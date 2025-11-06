import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MarketMetrics } from '../lib/marketStats';
import { formatMoney } from '../lib/utils';

interface MarketHistoryChartProps {
  history: MarketMetrics[];
}

export function MarketHistoryChart({ history }: MarketHistoryChartProps) {
  if (history.length < 2) {
    return (
      <p style={{ color: '#666', fontStyle: 'italic', textAlign: 'center', padding: '2rem' }}>
        Market history will appear here as the simulation progresses
      </p>
    );
  }

  const data = history.map(h => ({
    month: h.month,
    score: Math.round(h.averageScore),
    defaultRate: h.defaultRate * 100,
    approvalRate: h.approvalRate * 100,
    activeLoans: h.activeLoans,
    volume: h.volumeOriginatedThisMonth / 1000, // in thousands
  }));

  return (
    <div>
      <h3 style={{ marginBottom: '1rem' }}>Average Credit Score</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis dataKey="month" label={{ value: 'Month', position: 'insideBottom', offset: -5 }} stroke="#666" />
          <YAxis domain={[600, 750]} stroke="#666" />
          <Tooltip />
          <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} name="Avg Score" />
        </LineChart>
      </ResponsiveContainer>

      <h3 style={{ marginBottom: '1rem', marginTop: '2rem' }}>Default & Approval Rates</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis dataKey="month" label={{ value: 'Month', position: 'insideBottom', offset: -5 }} stroke="#666" />
          <YAxis label={{ value: '%', angle: -90, position: 'insideLeft' }} stroke="#666" />
          <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
          <Legend />
          <Line type="monotone" dataKey="defaultRate" stroke="#ef4444" strokeWidth={2} name="Default Rate %" />
          <Line type="monotone" dataKey="approvalRate" stroke="#22c55e" strokeWidth={2} name="Approval Rate %" />
        </LineChart>
      </ResponsiveContainer>

      <h3 style={{ marginBottom: '1rem', marginTop: '2rem' }}>Origination Volume</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis dataKey="month" label={{ value: 'Month', position: 'insideBottom', offset: -5 }} stroke="#666" />
          <YAxis label={{ value: '$1000s', angle: -90, position: 'insideLeft' }} stroke="#666" />
          <Tooltip formatter={(value: number) => formatMoney(value * 1000)} />
          <Line type="monotone" dataKey="volume" stroke="#8b5cf6" strokeWidth={2} name="Volume ($1000s)" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
