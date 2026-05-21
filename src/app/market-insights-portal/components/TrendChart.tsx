'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface TrendChartProps {
  data: Array<{
    month: string;
    campaigns: number;
    engagement: number;
  }>;
}

export default function TrendChart({ data }: TrendChartProps) {
  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <h3 className="text-lg font-headline font-bold text-text-primary mb-6">
        Tendances des Campagnes (6 derniers mois)
      </h3>
      
      <div className="w-full h-80" aria-label="Graphique des tendances des campagnes sur 6 mois">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                fontSize: '12px'
              }}
            />
            <Legend 
              wrapperStyle={{ fontSize: '12px', fontFamily: 'Inter' }}
            />
            <Bar dataKey="campaigns" fill="#E8744B" name="Campagnes" radius={[8, 8, 0, 0]} />
            <Bar dataKey="engagement" fill="#2E8B57" name="Engagement (%)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}