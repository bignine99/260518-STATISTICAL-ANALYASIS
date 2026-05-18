import React from 'react';
import {
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ZAxis
} from 'recharts';
import { ChartWrapper } from '../ui/ChartWrapper';
import type { ProjectData } from '../../types';

interface ScatterChartProps {
  data: ProjectData[];
  xAxisKey: string;
  yAxisKey: string;
  zAxisKey?: string;
  title: string;
}

export const ScatterPlotChart: React.FC<ScatterChartProps> = ({ data, xAxisKey, yAxisKey, zAxisKey }) => {
  // Filter out data without both X and Y
  const validData = data.filter(item => item[xAxisKey] != null && item[yAxisKey] != null);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-lg text-sm">
          <p className="font-medium text-slate-800 mb-1">{payload[0].payload.공사명 || 'Project'}</p>
          <p className="text-slate-600">{xAxisKey}: {Number(payload[0].value).toLocaleString()}</p>
          <p className="text-slate-600">{yAxisKey}: {Number(payload[1].value).toLocaleString()}</p>
          {zAxisKey && payload[2] && (
            <p className="text-slate-600">{zAxisKey}: {payload[2].value}</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <ChartWrapper>
      <RechartsScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis 
          type="number" 
          dataKey={xAxisKey} 
          name={xAxisKey} 
          stroke="#64748b"
          fontSize={12}
          tickFormatter={(value) => value.toLocaleString()}
        />
        <YAxis 
          type="number" 
          dataKey={yAxisKey} 
          name={yAxisKey} 
          stroke="#64748b"
          fontSize={12}
          tickFormatter={(value) => value > 1000000 ? `${(value / 1000000).toFixed(1)}M` : value.toLocaleString()}
        />
        {zAxisKey && <ZAxis type="category" dataKey={zAxisKey} name={zAxisKey} />}
        <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
        <Scatter name="Projects" data={validData} fill="#0073e6" fillOpacity={0.6} />
      </RechartsScatterChart>
    </ChartWrapper>
  );
};
