import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
}

export const LoadingSpinner = ({ message = '데이터를 불러오는 중입니다...' }: LoadingSpinnerProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 h-full w-full">
      <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mb-4" />
      <p className="text-lg text-slate-300 font-medium">{message}</p>
    </div>
  );
};
