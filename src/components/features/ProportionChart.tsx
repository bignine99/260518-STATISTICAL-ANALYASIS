import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import type { ProjectData } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ChartWrapper, customTooltipStyle } from '../ui/ChartWrapper';

interface ProportionChartProps {
  data: ProjectData[];
  dataKey: keyof ProjectData;
  title: string;
}

const COLORS = ['#0073e6', '#0284c7', '#0ea5e9', '#38bdf8', '#64748b', '#94a3b8'];

export const ProportionChart: React.FC<ProportionChartProps> = ({ data, dataKey, title }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const counts: Record<string, number> = {};
    data.forEach(item => {
      const val = String(item[dataKey] || 'Unknown').trim();
      counts[val] = (counts[val] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value); // sort by descending
  }, [data, dataKey]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartWrapper height={300}>
          <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              stroke="#ffffff"
              strokeWidth={2}
            >
              {chartData.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={customTooltipStyle} />
            <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: '#475569' }} />
          </PieChart>
        </ChartWrapper>
      </CardContent>
    </Card>
  );
};
