import type { ProjectData } from '../types';

/**
 * Step 1.3.1: 연속형 변수 결측치 처리
 * (동일 시설 용도의 연면적당 평균 단가 기반 추정값 역산)
 */
export const fillContinuousMissingValues = (
  data: ProjectData[],
  categoryKey: string = '용도',
  areaKey: string = '연면적',
  costKey: string = '총공사비'
): ProjectData[] => {
  // 1. 용도별 평균 단가(총공사비 / 연면적) 계산
  const categoryStats: Record<string, { totalArea: number; totalCost: number }> = {};
  
  data.forEach(item => {
    const category = item[categoryKey] as string;
    const area = Number(item[areaKey]);
    const cost = Number(item[costKey]);
    
    if (category && !isNaN(area) && !isNaN(cost) && area > 0) {
      if (!categoryStats[category]) {
        categoryStats[category] = { totalArea: 0, totalCost: 0 };
      }
      categoryStats[category].totalArea += area;
      categoryStats[category].totalCost += cost;
    }
  });

  const categoryAverageUnitCost: Record<string, number> = {};
  for (const [cat, stats] of Object.entries(categoryStats)) {
    categoryAverageUnitCost[cat] = stats.totalCost / stats.totalArea;
  }

  // 전체 평균 단가 (용도를 모를 경우 대비)
  const globalTotalArea = Object.values(categoryStats).reduce((sum, s) => sum + s.totalArea, 0);
  const globalTotalCost = Object.values(categoryStats).reduce((sum, s) => sum + s.totalCost, 0);
  const globalAverageUnitCost = globalTotalArea > 0 ? globalTotalCost / globalTotalArea : 0;

  // 2. 결측치 채우기
  return data.map(item => {
    const newItem = { ...item };
    const category = String(item[categoryKey] || '');
    const unitCost = categoryAverageUnitCost[category] || globalAverageUnitCost;

    // 총공사비 결측치 처리 (연면적 * 단가)
    if (newItem[costKey] == null || isNaN(Number(newItem[costKey]))) {
      const area = Number(newItem[areaKey]);
      if (!isNaN(area) && area > 0) {
        newItem[costKey] = area * unitCost;
      }
    }

    // 연면적 결측치 처리 (총공사비 / 단가)
    if (newItem[areaKey] == null || isNaN(Number(newItem[areaKey]))) {
      const cost = Number(newItem[costKey]);
      if (!isNaN(cost) && cost > 0 && unitCost > 0) {
        newItem[areaKey] = cost / unitCost;
      }
    }

    return newItem;
  });
};

/**
 * Step 1.3.2: 범주형 변수 결측치 처리
 * (유사 규모/용도 그룹 내 최빈값 대체)
 */
export const fillCategoricalMissingValues = (
  data: ProjectData[],
  categoricalColumns: string[],
  groupKey: string = '용도'
): ProjectData[] => {
  const result = [...data];
  
  categoricalColumns.forEach(col => {
    // 그룹별 최빈값 계산
    const modeByGroup: Record<string, string> = {};
    const globalFreq: Record<string, number> = {};
    let globalMode = '';
    let maxGlobalFreq = 0;

    const groupFreq: Record<string, Record<string, number>> = {};

    data.forEach(item => {
      const group = String(item[groupKey] || 'Unknown');
      const val = String(item[col] || '').trim();
      
      if (val && val !== 'null' && val !== 'undefined') {
        if (!groupFreq[group]) groupFreq[group] = {};
        groupFreq[group][val] = (groupFreq[group][val] || 0) + 1;
        
        globalFreq[val] = (globalFreq[val] || 0) + 1;
        if (globalFreq[val] > maxGlobalFreq) {
          maxGlobalFreq = globalFreq[val];
          globalMode = val;
        }
      }
    });

    // 그룹별 최빈값 설정
    for (const [group, freqs] of Object.entries(groupFreq)) {
      let maxFreq = 0;
      let mode = '';
      for (const [val, freq] of Object.entries(freqs)) {
        if (freq > maxFreq) {
          maxFreq = freq;
          mode = val;
        }
      }
      modeByGroup[group] = mode;
    }

    // 결측치 채우기
    result.forEach(item => {
      const val = String(item[col] || '').trim();
      if (!val || val === 'null' || val === 'undefined') {
        const group = String(item[groupKey] || 'Unknown');
        item[col] = modeByGroup[group] || globalMode;
      }
    });
  });

  return result;
};

/**
 * Step 1.3.3 & 1.3.4: IQR 활용 이상치 탐지 및 윈저라이징
 */
export const applyWinsorizing = (data: ProjectData[], columns: string[]): ProjectData[] => {
  const result = data.map(item => ({ ...item }));

  columns.forEach(col => {
    // 1. 사분위수(Q1, Q3) 계산을 위한 정렬된 배열 생성
    const values = data
      .map(item => Number(item[col]))
      .filter(val => !isNaN(val))
      .sort((a, b) => a - b);

    if (values.length === 0) return;

    const q1Index = Math.floor(values.length * 0.25);
    const q3Index = Math.floor(values.length * 0.75);
    
    const q1 = values[q1Index];
    const q3 = values[q3Index];
    const iqr = q3 - q1;

    // 상/하한값 설정
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    // 2. 윈저라이징 적용 (이상치를 상/하한값으로 대체)
    result.forEach(item => {
      const val = Number(item[col]);
      if (!isNaN(val)) {
        if (val < lowerBound) {
          item[col] = lowerBound;
        } else if (val > upperBound) {
          item[col] = upperBound;
        }
      }
    });
  });

  return result;
};

/**
 * Step 1.3.5: 데이터 스케일링 (정규화/표준화)
 */
export const scaleData = (
  data: ProjectData[], 
  columns: string[], 
  method: 'standardization' | 'normalization' = 'standardization'
): ProjectData[] => {
  const result = data.map(item => ({ ...item }));

  columns.forEach(col => {
    const values = data
      .map(item => Number(item[col]))
      .filter(val => !isNaN(val));

    if (values.length === 0) return;

    if (method === 'standardization') {
      // 표준화 (Z-score): (X - mean) / std
      const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
      const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
      const std = Math.sqrt(variance);

      result.forEach(item => {
        const val = Number(item[col]);
        if (!isNaN(val) && std !== 0) {
          item[`${col}_scaled`] = (val - mean) / std;
        } else if (!isNaN(val)) {
          item[`${col}_scaled`] = 0;
        }
      });
    } else {
      // 정규화 (Min-Max): (X - min) / (max - min)
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = max - min;

      result.forEach(item => {
        const val = Number(item[col]);
        if (!isNaN(val) && range !== 0) {
          item[`${col}_scaled`] = (val - min) / range;
        } else if (!isNaN(val)) {
          item[`${col}_scaled`] = 0;
        }
      });
    }
  });

  return result;
};
