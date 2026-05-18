import React, { useState, useEffect, useMemo } from 'react';
import { useDataStore } from '../stores/useDataStore';
import { DistributionChart } from '../components/features/DistributionChart';
import { ProportionChart } from '../components/features/ProportionChart';
import { ScatterPlotChart } from '../components/features/ScatterChart';
import { LinearRegressionChart } from '../components/features/LinearRegressionChart';
import { Play, Layers, MapPin, Edit3 } from 'lucide-react';

// 간단한 통계 계산 유틸리티
function getStats(data: any[], key: string) {
  if (!data || data.length === 0) return { mean: 0, skewText: 'N/A' };
  const vals = data.map(d => Number(d[key])).filter(n => !isNaN(n));
  if (vals.length === 0) return { mean: 0, skewText: 'N/A' };
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  
  // 간단한 왜도 근사 (Mean vs Median)
  const sorted = [...vals].sort((a, b) => a - b);
  const median = sorted[Math.floor(vals.length / 2)];
  const diff = mean - median;
  let skewText = '0 (Symmetric)';
  if (diff > 0.1) skewText = `+${diff.toFixed(2)} (Right-skewed)`;
  else if (diff < -0.1) skewText = `${diff.toFixed(2)} (Left-skewed)`;

  return {
    mean: Number(mean.toFixed(2)),
    skewText
  };
}

export const EDA: React.FC = () => {
  const { rawData, isLoading, error } = useDataStore();
  const [filterType, setFilterType] = useState<string>('전체');
  const [filterStructure, setFilterStructure] = useState<string>('전체');
  const [appliedData, setAppliedData] = useState<any[]>([]);

  useEffect(() => {
    if (rawData && rawData.length > 0) {
      setAppliedData(rawData);
    }
  }, [rawData]);

  const uniqueTypes = useMemo(() => {
    const types = new Set(rawData.map(d => d.X02 || d['용도']).filter(Boolean));
    return Array.from(types) as string[];
  }, [rawData]);

  const uniqueStructures = useMemo(() => {
    const structs = new Set(rawData.map(d => d.X03).filter(Boolean));
    return Array.from(structs) as string[];
  }, [rawData]);

  const handleApply = () => {
    let filtered = [...rawData];
    if (filterType !== '전체') {
      filtered = filtered.filter(d => (d.X02 === filterType || d['용도'] === filterType));
    }
    if (filterStructure !== '전체') {
      filtered = filtered.filter(d => d.X03 === filterStructure);
    }
    setAppliedData(filtered);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500 space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-accent)]"></div>
        <p>데이터를 분석하는 중입니다...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-red-500 space-y-2">
        <p className="font-bold text-lg">데이터 로드 실패</p>
        <p>{error}</p>
      </div>
    );
  }

  if (!rawData || rawData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500 space-y-2">
        <p className="font-bold">데이터가 없습니다.</p>
        <p className="text-sm">데이터 파일(pbs_chungsa_db.csv)이 정상적으로 로드되지 않았습니다.</p>
      </div>
    );
  }

  const x08Stats = getStats(appliedData, 'X08'); // 지하층수
  const x09Stats = getStats(appliedData, 'X09'); // 지상층수
  const areaStats = getStats(appliedData, 'X11'); // 연면적

  return (
    <div className="animate-in fade-in duration-500 pb-12">
      <header className="mb-8 border-b border-[var(--color-border-mid)] pb-6">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-2">
            02. 독립변수 기술통계 (Independent Variables)
          </h1>
          <p className="text-xs font-bold tracking-widest text-[var(--color-text-muted)] uppercase mb-6">
            INDEPENDENT VARIABLES — ENTERPRISE INTELLIGENCE DASHBOARD
          </p>
          <p className="text-[var(--color-text-secondary)] text-sm max-w-5xl leading-relaxed mb-8">
            이번 페이지에서는 분석에 사용될 전체 독립변수들의 평균, 중앙값, 분산 등 기초 기술통계량을 산출합니다. 전체 데이터셋의 형태와 스케일을 파악하여 이후 진행될 고도화된 통계 및 머신러닝 모델링의 기초 기반을 다집니다. 필터를 통해 특정 조건의 데이터를 세밀하게 탐색할 수 있습니다.
          </p>
          
          {/* Status Indicator */}
          <div className="flex items-center space-x-12">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1.5">Status</span>
              <div className="flex items-center space-x-2 text-[var(--color-success)] font-bold text-sm tracking-wide">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-success)] animate-pulse" />
                <span>OPERATIONAL</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1.5">Database</span>
              <div className="text-[var(--color-text-primary)] font-bold text-sm tracking-wide">
                {rawData.length.toLocaleString()} Records Connected
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Filter Section */}
      <section className="mb-6">
        <div className="card-base p-6">
          <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-6 flex items-center">
            섹션 1 — 변수 그룹 및 분석 조건 필터
          </h3>
          
          <div className="flex flex-wrap gap-2 mb-6">
            <button className="px-5 py-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-sm font-semibold rounded-md shadow-sm transition-colors">전체 (All)</button>
            <button className="px-4 py-2 bg-white border border-[var(--color-border)] text-[var(--color-text-secondary)] text-sm font-medium rounded-md hover:bg-[var(--color-bg-muted)] transition-colors flex items-center">
              <Layers size={16} className="mr-2 text-slate-400" /> 규모변수 <span className="ml-2 text-xs text-slate-400">9</span>
            </button>
            <button className="px-4 py-2 bg-white border border-[var(--color-border)] text-[var(--color-text-secondary)] text-sm font-medium rounded-md hover:bg-[var(--color-bg-muted)] transition-colors flex items-center">
              <MapPin size={16} className="mr-2 text-purple-400" /> 입지변수 <span className="ml-2 text-xs text-slate-400">2</span>
            </button>
            <button className="px-4 py-2 bg-white border border-[var(--color-border)] text-[var(--color-text-secondary)] text-sm font-medium rounded-md hover:bg-[var(--color-bg-muted)] transition-colors flex items-center">
              <Edit3 size={16} className="mr-2 text-blue-400" /> 설계변수 <span className="ml-2 text-xs text-slate-400">4</span>
            </button>
          </div>

          <div className="flex flex-col md:flex-row items-end justify-between border-t border-[var(--color-border)] pt-6">
            <div className="flex items-center space-x-8 mb-4 md:mb-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-[var(--color-accent-subtle)] rounded flex items-center justify-center text-[var(--color-accent)] text-xl">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                </div>
                <div>
                  <div className="text-sm font-bold text-[var(--color-text-primary)]">분석 대상 필터</div>
                  <div className="text-xs font-semibold text-[var(--color-accent)]">{appliedData.length.toLocaleString()}건 선택됨</div>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <div className="flex flex-col">
                  <label className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase mb-1.5">X02 용도구분</label>
                  <select 
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="border border-[var(--color-border)] rounded text-sm px-3 py-2 bg-white min-w-[150px] text-[var(--color-text-secondary)] outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]"
                  >
                    <option value="전체">전체 (All)</option>
                    {uniqueTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="flex flex-col">
                  <label className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase mb-1.5">X03 구조형식</label>
                  <select 
                    value={filterStructure}
                    onChange={(e) => setFilterStructure(e.target.value)}
                    className="border border-[var(--color-border)] rounded text-sm px-3 py-2 bg-white min-w-[150px] text-[var(--color-text-secondary)] outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]"
                  >
                    <option value="전체">전체 (All)</option>
                    {uniqueStructures.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>
            
            <button 
              onClick={handleApply}
              className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] active:scale-95 text-white px-6 py-2.5 rounded-md font-bold text-sm transition-all flex items-center shadow-sm"
            >
              <Play size={16} className="mr-2 fill-current" />
              분석 실행 (Apply)
            </button>
          </div>
        </div>
      </section>

      {/* Histogram Section */}
      <section className="mb-8">
        <div className="card-base p-6">
          <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-2 flex items-center">
            섹션 2 — 변수별 데이터 분포 및 왜도 (다중 히스토그램)
          </h3>
          <p className="text-xs font-medium text-[var(--color-text-muted)] mb-6">
            ※ 선택된 조건({appliedData.length}건)의 데이터 분포 형태와 왜도(비대칭 정도)를 비교합니다.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-[var(--color-border-mid)] rounded-lg p-4 bg-white shadow-sm flex flex-col h-72">
              <div className="mb-2">
                <h4 className="font-bold text-[var(--color-text-primary)] text-sm">X08_지하층수</h4>
                <p className="text-xs text-[var(--color-text-muted)]">평균: {x08Stats.mean} | 왜도: {x08Stats.skewText}</p>
              </div>
              <div className="flex-1 min-h-0">
                <DistributionChart data={appliedData} dataKey="X08" title="" bins={5} />
              </div>
            </div>
            <div className="border border-[var(--color-border-mid)] rounded-lg p-4 bg-white shadow-sm flex flex-col h-72">
              <div className="mb-2">
                <h4 className="font-bold text-[var(--color-text-primary)] text-sm">X09_지상층수</h4>
                <p className="text-xs text-[var(--color-text-muted)]">평균: {x09Stats.mean} | 왜도: {x09Stats.skewText}</p>
              </div>
              <div className="flex-1 min-h-0">
                <DistributionChart data={appliedData} dataKey="X09" title="" bins={8} />
              </div>
            </div>
            <div className="border border-[var(--color-border-mid)] rounded-lg p-4 bg-white shadow-sm flex flex-col h-72">
              <div className="mb-2">
                <h4 className="font-bold text-[var(--color-text-primary)] text-sm">X11_연면적</h4>
                <p className="text-xs text-[var(--color-text-muted)]">평균: {areaStats.mean.toLocaleString()} | 왜도: {areaStats.skewText}</p>
              </div>
              <div className="flex-1 min-h-0">
                <DistributionChart data={appliedData} dataKey="X11" title="" bins={10} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories & Scatter Plot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <section>
          <div className="card-base p-6 h-full flex flex-col">
            <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-2 flex items-center">
              섹션 3 — 범주형 변수 구성비
            </h3>
            <p className="text-xs font-medium text-[var(--color-text-muted)] mb-6">
              ※ 시설물유형(X02) 및 용도의 데이터 구성 비율입니다.
            </p>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div className="h-64">
                <ProportionChart data={appliedData} dataKey="X01" title="시설구분(X01)" />
              </div>
              <div className="h-64">
                <ProportionChart data={appliedData} dataKey="X02" title="용도구분(X02)" />
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="card-base p-6 h-full flex flex-col">
            <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-2 flex items-center">
              섹션 4 — 다변량 상관관계 (산점도)
            </h3>
            <p className="text-xs font-medium text-[var(--color-text-muted)] mb-6">
              ※ 지상층수(X)와 건축공사비(Y) 간의 분포 관계를 확인합니다.
            </p>
            <div className="flex-1 h-64">
              <ScatterPlotChart 
                data={appliedData} 
                xAxisKey="X09" 
                yAxisKey="Y201" 
                zAxisKey="X02"
                title="" 
              />
            </div>
          </div>
        </section>
      </div>

      {/* Linear Regression Section */}
      <section>
        <div className="card-base p-6">
          <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-2 flex items-center">
            섹션 5 — OLS 선형 회귀 추론
          </h3>
          <p className="text-xs font-medium text-[var(--color-text-muted)] mb-6">
            ※ 연면적(X) 증가에 따른 총공사비(Y)의 선형적 변화 추이를 회귀선으로 나타냅니다.
          </p>
          <div className="h-80">
            <LinearRegressionChart 
              data={appliedData} 
              xAxisKey="X11" 
              yAxisKey="Y001" 
              title="" 
            />
          </div>
        </div>
      </section>

    </div>
  );
};
