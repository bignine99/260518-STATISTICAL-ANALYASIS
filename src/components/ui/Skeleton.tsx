interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className = '' }: SkeletonProps) => {
  return (
    <div className={`animate-pulse bg-slate-800 rounded-md ${className}`} />
  );
};

export const CardSkeleton = () => {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 shadow-lg">
      <Skeleton className="h-4 w-1/3 mb-4" />
      <Skeleton className="h-10 w-1/2 mb-2" />
      <Skeleton className="h-4 w-1/4" />
    </div>
  );
};
