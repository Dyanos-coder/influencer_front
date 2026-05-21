import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ChartDataPoint {
  month: string;
  engagement: number;
  revenue: number;
}

interface PerformanceChartProps {
  data: ChartDataPoint[];
}

export default function PerformanceChart({ data }: PerformanceChartProps) {
  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-headline font-bold text-text-primary">
          Aperçu des Performances
        </h3>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-brand-accent"></div>
            <span className="text-sm font-body text-text-secondary">Engagement</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-brand-primary"></div>
            <span className="text-sm font-body text-text-secondary">Revenus</span>
          </div>
        </div>
      </div>
      <div className="w-full h-80" aria-label="Graphique de l'aperçu des performances">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="month"
              stroke="#6B7280"
              style={{ fontSize: '12px', fontFamily: 'Inter' }}
            />
            <YAxis
              stroke="#6B7280"
              style={{ fontSize: '12px', fontFamily: 'Inter' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                fontSize: '14px',
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '14px', fontFamily: 'Inter' }}
            />
            <Line
              type="monotone"
              dataKey="engagement"
              stroke="#2E8B57"
              strokeWidth={3}
              dot={{ fill: '#2E8B57', r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#E8744B"
              strokeWidth={3}
              dot={{ fill: '#E8744B', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}