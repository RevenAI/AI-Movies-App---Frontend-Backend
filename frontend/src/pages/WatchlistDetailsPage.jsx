import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import watchlistService from '../api/watchlists';
import WatchlistDetails from '../components/watchlists/WatchlistDetails';
import Skeleton from '../components/movies/Skeleton';
import config from '../../config/appConfig';

const WatchlistDetailsPage = () => {
  const { watchlistId } = useParams();
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isDev = config.isDevMode;

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        setLoading(true);
        const data = await watchlistService.getWatchlistDetails(watchlistId);
        setWatchlist(data);
      } catch (err) {
        const msg = 'Failed to load watchlist';
        if (isDev) console.log(msg, err);
        setError(err.message);
        toast.error(msg);
        navigate('/watchlists');
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, [watchlistId, navigate, isDev]);

  const handleUpdate = (updatedWatchlist) => {
    setWatchlist(updatedWatchlist);
  };

  const handleDelete = async () => {
    try {
      await watchlistService.deleteWatchlist(watchlist._id);
      toast.success('Watchlist deleted successfully');
      navigate('/watchlists');
    } catch (error) {
      const msg = 'Failed to delete watchlist';
      if (isDev) console.log(msg, error);
      toast.error(msg);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-900 text-white min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-1/3 mb-8" />
          <Skeleton count={6} className="h-64" />
        </div>
      </div>
    );
  }

  if (error || !watchlist) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Watchlist not found</h1>
          <button
            onClick={() => navigate('/watchlists')}
            className="px-6 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-700"
          >
            Back to Watchlists
          </button>
        </div>
      </div>
    );
  }

  return (
    <WatchlistDetails 
      watchlist={watchlist} 
      onUpdate={handleUpdate}
      onDelete={handleDelete}
    />
  );
};

export default WatchlistDetailsPage;