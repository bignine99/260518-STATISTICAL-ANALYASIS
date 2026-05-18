import Papa from 'papaparse';
import type { ProjectData } from '../types';
import {
  fillContinuousMissingValues,
  fillCategoricalMissingValues,
  applyWinsorizing,
  scaleData
} from './preprocessing';

export const loadCsvData = async (url: string): Promise<ProjectData[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      dynamicTyping: true, // Automatically convert numbers and booleans
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          console.warn('Errors while parsing CSV:', results.errors);
        }
        
        // Normalize keys (e.g., 'X11_연면적(M2)' -> 'X11')
        const normalizedData = results.data.map((row: any) => {
          const newRow: any = { ...row };
          for (const [key, value] of Object.entries(row)) {
            const match = key.match(/^([XY]\d{2,3})_/);
            if (match) {
              newRow[match[1]] = value;
            }
          }
          return newRow;
        });

        resolve(normalizedData as ProjectData[]);
      },
      error: (error: Error) => {
        reject(error);
      }
    });
  });
};

export const preprocessData = (data: ProjectData[]): ProjectData[] => {
  if (!data || data.length === 0) return [];

  // 정의된 파이프라인 순서대로 데이터 전처리 수행
  
  // 1. 연속형 변수 결측치 처리 (총공사비 - Y001, 연면적 - X11, 용도 - X02)
  let processed = fillContinuousMissingValues(data, 'X02', 'X11', 'Y001');

  // 2. 범주형 변수 결측치 처리
  processed = fillCategoricalMissingValues(processed, ['X01', 'X03', 'X04', 'X05', 'X07'], 'X02');

  // 3. 이상치 윈저라이징 (수치형 변수 대상: 연면적, 층수, 공사비 등)
  const continuousColumns = ['Y001', 'X08', 'X09', 'X10', 'X11', 'X12', 'X13', 'X14', 'X22', 'Y201', 'Y202', 'Y203', 'Y204', 'Y205', 'Y206', 'Y207', 'Y208'];
  processed = applyWinsorizing(processed, continuousColumns);

  // 4. 모델 학습용 스케일링 적용 (표준화)
  processed = scaleData(processed, continuousColumns, 'standardization');

  return processed;
};
