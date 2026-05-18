import { create } from 'zustand';
import type { DataState, ProjectData } from '../types';
import { loadCsvData, preprocessData } from '../utils/dataParser';

export const useDataStore = create<DataState>((set) => ({
  rawData: [],
  processedData: [],
  isLoading: false,
  error: null,
  loadData: async () => {
    set({ isLoading: true, error: null });
    try {
      // Assuming the CSV file is placed in the public directory
      const data = await loadCsvData('/pbs_chungsa_db.csv');
      const processed = preprocessData(data);
      set({ rawData: data, processedData: processed, isLoading: false });
    } catch (err: any) {
      set({ 
        isLoading: false, 
        error: err.message || '데이터를 불러오는 중 오류가 발생했습니다. public 폴더에 pbs_chungsa_db.csv 파일이 있는지 확인하세요.' 
      });
    }
  },
  setProcessedData: (data: ProjectData[]) => set({ processedData: data })
}));
