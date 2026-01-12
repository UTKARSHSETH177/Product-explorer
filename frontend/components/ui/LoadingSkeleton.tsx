export function LoadingSkeleton({ count = 1 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-lg shadow-md border border-gray-200 p-6"
        >
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4 skeleton"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 skeleton"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3 skeleton"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
      <div className="animate-pulse">
        <div className="h-64 bg-gray-200 skeleton"></div>
        <div className="p-4 space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4 skeleton"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 skeleton"></div>
          <div className="h-6 bg-gray-200 rounded w-1/3 skeleton"></div>
        </div>
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-96 bg-gray-200 rounded skeleton"></div>
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4 skeleton"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 skeleton"></div>
            <div className="h-6 bg-gray-200 rounded w-1/3 skeleton"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded skeleton"></div>
              <div className="h-4 bg-gray-200 rounded skeleton"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6 skeleton"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

