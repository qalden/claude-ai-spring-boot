import React from 'react';
import { Button } from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  size: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  size,
  onPageChange,
  onSizeChange,
}) => {
  return (
    <nav className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 px-4 bg-white border-t border-slate-200" aria-label="Pagination">
      <div className="flex items-center gap-2">
        <label htmlFor="page-size" className="text-sm font-medium text-slate-700">
          Items per page:
        </label>
        <select
          id="page-size"
          value={size}
          onChange={(e) => onSizeChange(Number(e.target.value))}
          className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent"
        >
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          aria-label="Go to previous page"
        >
          Previous
        </Button>

        <span className="text-sm font-medium text-slate-700" aria-current="page">
          Page {page + 1} of {totalPages}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Go to next page"
        >
          Next
        </Button>
      </div>
    </nav>
  );
};
