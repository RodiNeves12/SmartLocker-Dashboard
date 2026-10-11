import React from 'react';

export const CardSkeleton: React.FC = () => (
  <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 animate-pulse space-y-3">
    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
    <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-2/3"></div>
    <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="divide-y divide-slate-200 dark:divide-slate-800">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="py-4 px-6 flex items-center justify-between animate-pulse">
        <div className="flex items-center gap-4 w-1/3">
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
        </div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-28"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
      </div>
    ))}
  </div>
);

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="text-center py-12 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50">
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mb-4">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">{title}</h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-5 leading-relaxed">
      {description}
    </p>
    {action && <div className="flex justify-center">{action}</div>}
  </div>
);
