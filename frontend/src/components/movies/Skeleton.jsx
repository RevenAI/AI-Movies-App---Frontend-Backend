const Skeleton = ({ count = 1, className = '' }) => {
    const items = Array.from({ length: count }, (_, i) => i);
    
    return (
      <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 ${className}`}>
        {items.map((item) => (
          <div key={item} className="animate-pulse">
            <div className="aspect-[2/3] bg-gray-800 rounded-lg"></div>
            <div className="mt-2 h-4 bg-gray-800 rounded"></div>
            <div className="mt-1 h-3 bg-gray-800 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  };
  
  export default Skeleton;