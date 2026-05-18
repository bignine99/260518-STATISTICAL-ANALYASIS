import React, { useMemo } from 'react';
import {
  ComposedChart,
  Scatter,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { ChartWrapper } from '../ui/ChartWrapper';
import type { ProjectData } from '../../types';

interface LinearRegressionChartProps {
  data: ProjectData[];
  xAxisKey: string;
  yAxisKey: string;
  title: string;
}

// Simple Ordinary Least Squares (OLS) calculator
const calculateLinearRegression = (data: any[], xKey: string, yKey: string) => {
  const validData = data.filter(item => typeof item[xKey] === 'number' && typeof item[yKey] === 'number');
  const n = validData.length;
  if (n < 2) return null;

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  let minX = Infinity, maxX = -Infinity;

  validData.forEach(item => {
    const x = item[xKey];
    const y = item[yKey];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Generate line points
  const lineData = [
    { [xKey]: minX, lineY: minX * slope + intercept },
    { [xKey]: maxX, lineY: maxX * slope + intercept }
  ];

  return { slope, intercept, lineData, validData };
};

export const LinearRegressionChart: React.FC<LinearRegressionChartProps> = ({ data, xAxisKey, yAxisKey }) => {
  const regressionResult = useMemo(() => calculateLinearRegression(data, xAxisKey, yAxisKey), [data, xAxisKey, yAxisKey]);

  if (!regressionResult) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-500">
        데이터가 부족합니다.
      </div>
    );
  }

  const { validData, lineData, slope, intercept } = regressionResult;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      // Check if it's scatter point or line point
      const isScatter = payload[0].dataKey === yAxisKey;
      if (!isScatter) return null; // Don't show tooltip for the regression line

      return (
        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-lg text-sm">
          <p className="font-medium text-slate-800 mb-1">{payload[0].payload.공사명 || 'Project'}</p>
          <p className="text-slate-600">{xAxisKey}: {Number(payload[0].payload[xAxisKey]).toLocaleString()}</p>
          <p className="text-slate-600">{yAxisKey}: {Number(payload[0].payload[yAxisKey]).toLocaleString()}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full flex flex-col">
      <div className="flex justify-between items-center px-4 mb-2">
        <p className="text-xs text-slate-500 font-mono bg-slate-100 px-2 py-1 rounded">
          y = {slope.toFixed(2)}x + {intercept > 0 ? '+' : ''}{intercept.toFixed(2)}
        </p>
      </div>
      <ChartWrapper height={260}>
        <ComposedChart margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis 
            type="number" 
            dataKey={xAxisKey} 
            name={xAxisKey} 
            stroke="#64748b"
            fontSize={12}
            tickFormatter={(value) => value.toLocaleString()}
            domain={['dataMin', 'dataMax']}
          />
          <YAxis 
            yAxisId="left"
            type="number" 
            dataKey={yAxisKey} 
            name={yAxisKey} 
            stroke="#64748b"
            fontSize={12}
            tickFormatter={(value) => value > 1000000 ? `${(value / 1000000).toFixed(1)}M` : value.toLocaleString()}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
          <Scatter yAxisId="left" name="Projects" data={validData} fill="#0073e6" fillOpacity={0.5} />
          <Line yAxisId="left" type="linear" dataKey="lineY" data={lineData} stroke="#ef4444" strokeWidth={2} dot={false} activeDot={false} />
        </ComposedChart>
      </ChartWrapper>
    </div>
  );
};
