import React from 'react';
import { useDataStore } from '../stores/useDataStore';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Card, CardContent } from '../components/ui/Card';

export const Overview: React.FC = () => {
  const { rawData, isLoading, error } = useDataStore();

  return (
    <>
      <header className="mb-8 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          건설 사업 공사비 분석 대시보드
        </h1>
        <p className="text-slate-500 mt-2">과거 데이터를 기반으로 한 공사비 시뮬레이션 및 분석</p>
      </header>

      {isLoading && (
        <div className="space-y-8">
          <LoadingSpinner message="공사비 데이터를 불러오고 파싱하는 중입니다..." />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-50">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-red-700 mb-2">데이터 로드 실패</h2>
          <p className="text-red-600">{error}</p>
          <div className="mt-4 p-4 bg-white border border-red-100 rounded text-sm font-mono text-slate-600">
            <p className="font-semibold text-slate-800">해결 방법:</p>
            <ul className="list-disc ml-5 mt-2 space-y-1">
              <li><code>pbs_chungsa_db.csv</code> 파일이 <code>public</code> 폴더에 위치해 있는지 확인해주세요.</li>
              <li>또는 <code>.raw_data</code> 폴더에 파일을 추가해주세요.</li>
            </ul>
          </div>
        </div>
      )}

      {!isLoading && !error && rawData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent>
              <h3 className="text-slate-500 text-sm font-medium mb-1">총 데이터 건수</h3>
              <p className="text-3xl font-bold text-slate-900">{rawData.length.toLocaleString()} 건</p>
            </CardContent>
          </Card>
          
          <Card className="md:col-span-2">
            <CardContent>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">데이터 파이프라인 준비 완료</h3>
              <p className="text-slate-600">
                성공적으로 전처리가 완료된 {rawData.length}건의 데이터를 기반으로 탐색적 데이터 분석(EDA)을 진행합니다. 좌측 메뉴에서 '기술통계'를 클릭하세요.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};
