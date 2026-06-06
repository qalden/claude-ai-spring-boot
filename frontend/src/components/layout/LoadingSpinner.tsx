export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="flex flex-col items-center gap-4" role="status" aria-label="Loading...">
        <div className="h-12 w-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" aria-hidden="true" />
        <p className="text-sm text-slate-600">
          <span className="sr-only">Loading...</span>
          Loading...
        </p>
      </div>
    </div>
  );
};
