export function LoadingSpinner({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      <p className="mt-4 text-gray-600 text-sm">{message || 'Analyzing code...'}</p>
      <p className="mt-1 text-gray-400 text-xs">Running static analysis and AI agents</p>
    </div>
  );
}
