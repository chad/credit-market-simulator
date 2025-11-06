import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getScoreColor } from '../lib/utils';

interface ScoreChartProps {
  history: { month: number; score: number }[];
}

export function ScoreChart({ history }: ScoreChartProps) {
  if (history.length < 2) {
    return (
      <p style={{ color: '#666', fontStyle: 'italic', textAlign: 'center', padding: '2rem' }}>
        Score history will appear here as time progresses
      </p>
    );
  }

  const data = history.map(h => ({
    month: h.month,
    score: h.score,
    monthLabel: `Month ${h.month}`
  }));

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
        <XAxis
          dataKey="month"
          label={{ value: 'Time (months)', position: 'insideBottom', offset: -5 }}
          stroke="#666"
        />
        <YAxis
          domain={[300, 850]}
          label={{ value: 'Credit Score', angle: -90, position: 'insideLeft' }}
          stroke="#666"
        />
        <Tooltip
          contentStyle={{
            background: 'white',
            border: '1px solid #ccc',
            borderRadius: '8px',
            padding: '0.5rem'
          }}
          formatter={(value: number) => [value, 'Score']}
          labelFormatter={(label) => `Month ${label}`}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke={getScoreColor(history[history.length - 1]?.score || 680)}
          strokeWidth={2}
          dot={{ fill: getScoreColor(history[history.length - 1]?.score || 680), r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
