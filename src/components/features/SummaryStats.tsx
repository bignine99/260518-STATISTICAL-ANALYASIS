import React from 'react';
import * as ss from 'simple-statistics';
import type { ProjectData } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';

interface SummaryStatsProps {
  data: ProjectData[];
}

export const SummaryStats: React.FC<SummaryStatsProps> = ({ data }) => {
  if (!data || data.length === 0) return null;

  const calculateStats = (col: keyof ProjectData) => {
    const values = data
      .map(d => Number(d[col]))
      .filter(v => !isNaN(v));

    if (values.length === 0) return null;

    return {
      mean: ss.mean(values),
      median: ss.median(values),
      min: ss.min(values),
      max: ss.max(values),
      variance: ss.variance(values),
      std: ss.standardDeviation(values),
      count: values.length
    };
  };

  const columnsToAnalyze = [
    { key: 'Y001', label: '총공사비 (Y001)' },
    { key: 'X01', label: '연면적 (X01)' },
    { key: 'A_cost', label: '건축공사비 (A_cost)' },
    { key: 'E_cost', label: '전기공사비 (E_cost)' },
  ] as const;

  const stats = columnsToAnalyze.map(col => ({
    label: col.label,
    stats: calculateStats(col.key)
  }));

  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 1000000) {
      return (num / 1000000).toLocaleString(undefined, { maximumFractionDigits: 2 }) + 'M';
    } else if (Math.abs(num) >= 1000) {
      return (num / 1000).toLocaleString(undefined, { maximumFractionDigits: 2 }) + 'k';
    }
    return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>주요 변수 기술 통계</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold">변수명</th>
                <th className="px-6 py-4 font-semibold">데이터 수</th>
                <th className="px-6 py-4 font-semibold">평균</th>
                <th className="px-6 py-4 font-semibold">중앙값</th>
                <th className="px-6 py-4 font-semibold">최솟값</th>
                <th className="px-6 py-4 font-semibold">최댓값</th>
                <th className="px-6 py-4 font-semibold">표준편차</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {stats.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{row.label}</td>
                  {row.stats ? (
                    <>
                      <td className="px-6 py-4">{row.stats.count.toLocaleString()}</td>
                      <td className="px-6 py-4">{formatNumber(row.stats.mean)}</td>
                      <td className="px-6 py-4">{formatNumber(row.stats.median)}</td>
                      <td className="px-6 py-4">{formatNumber(row.stats.min)}</td>
                      <td className="px-6 py-4">{formatNumber(row.stats.max)}</td>
                      <td className="px-6 py-4">{formatNumber(row.stats.std)}</td>
                    </>
                  ) : (
                    <td colSpan={6} className="px-6 py-4 text-slate-400 italic">데이터 없음</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
