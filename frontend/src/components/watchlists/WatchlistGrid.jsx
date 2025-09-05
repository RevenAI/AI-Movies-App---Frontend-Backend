import WatchlistCard from './WatchlistCard';

const WatchlistGrid = ({ watchlists, onDelete }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {watchlists.map((watchlist) => (
        <WatchlistCard
          key={watchlist._id}
          watchlist={watchlist}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default WatchlistGrid;