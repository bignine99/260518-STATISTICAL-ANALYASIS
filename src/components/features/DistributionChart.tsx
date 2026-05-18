import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import type { ProjectData } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ChartWrapper, customTooltipStyle } from '../ui/ChartWrapper';
import * as ss from 'simple-statistics';

interface DistributionChartProps {
  data: ProjectData[];
  dataKey: keyof ProjectData;
  title: string;
  bins?: number;
}

export const DistributionChart: React.FC<DistributionChartProps> = ({ data, dataKey, title, bins = 10 }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const values = data.map(d => Number(d[dataKey])).filter(v => !isNaN(v));
    if (values.length === 0) return [];

    const min = ss.min(values);
    const max = ss.max(values);
    
    // To handle identical min/max gracefully
    const binSize = max > min ? (max - min) / bins : 1;

    // Create bins
    const binnedData = Array.from({ length: bins }, (_, i) => {
      const bMin = min + i * binSize;
      const bMax = min + (i + 1) * binSize;
      
      const formatNum = (n: number) => {
        if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
        if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
        return Math.round(n).toString();
      };

      return {
        name: `${formatNum(bMin)}~${formatNum(bMax)}`,
        min: bMin,
        max: bMax,
        count: 0,
      };
    });

    // Populate bins
    values.forEach(v => {
      let binIndex = Math.floor((v - min) / binSize);
      if (binIndex >= bins) binIndex = bins - 1; // handle inclusive max
      binnedData[binIndex].count += 1;
    });

    return binnedData;
  }, [data, dataKey, bins]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartWrapper height={300}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: '#f1f5f9' }} />
            <Bar dataKey="count" fill="#0073e6" radius={[4, 4, 0, 0]} name="빈도수" />
          </BarChart>
        </ChartWrapper>
      </CardContent>
    </Card>
  );
};
