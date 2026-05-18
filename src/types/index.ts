export interface ProjectData {
  id?: string | number;
  
  // 종속변수
  Y001?: number; // 총공사비

  // 독립변수 (X01 ~ X38)
  X01?: number | string; X02?: number | string; X03?: number | string; X04?: number | string; X05?: number | string;
  X06?: number | string; X07?: number | string; X08?: number | string; X09?: number | string; X10?: number | string;
  X11?: number | string; X12?: number | string; X13?: number | string; X14?: number | string; X15?: number | string;
  X16?: number | string; X17?: number | string; X18?: number | string; X19?: number | string; X20?: number | string;
  X21?: number | string; X22?: number | string; X23?: number | string; X24?: number | string; X25?: number | string;
  X26?: number | string; X27?: number | string; X28?: number | string; X29?: number | string; X30?: number | string;
  X31?: number | string; X32?: number | string; X33?: number | string; X34?: number | string; X35?: number | string;
  X36?: number | string; X37?: number | string; X38?: number | string;

  // 구성비용 등
  A_cost?: number; // 건축공사비
  C_cost?: number; // 토목공사비
  M_cost?: number; // 기계공사비
  E_cost?: number; // 전기공사비
  T_cost?: number; // 통신공사비

  [key: string]: any; // 그 외 유연하게 처리
}

export interface DataState {
  rawData: ProjectData[];
  processedData: ProjectData[];
  isLoading: boolean;
  error: string | null;
  loadData: () => Promise<void>;
  setProcessedData: (data: ProjectData[]) => void;
}
