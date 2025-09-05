import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import watchlistService from '../api/watchlists';
import WatchlistGrid from '../components/watchlists/WatchlistGrid';
import CreateWatchlistForm from '../components/watchlists/CreateWatchlistForm';
import Modal from '../components/shared/Modal';
import Skeleton from '../components/movies/Skeleton';
import config from '../../config/appConfig';
import useAuth from '../hooks/useAuth';

const WatchlistsPage = () => {
  const { isAuthenticated } = useAuth();
  const [watchlists, setWatchlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const isDev = config.isDevMode;

  useEffect(() => {
    if (isAuthenticated) {

      const fetchWatchlists = async () => {
        try {
          setLoading(true);
          const response = await watchlistService.getWatchlists();
          setWatchlists(response.watchlists);
        } catch (error) {
          const msg = 'Failed to load watchlists';
          if (isDev) console.log(msg, error);
          toast.error(msg);
        } finally {
          setLoading(false);
        }
      };

      fetchWatchlists();
    }
  }, [isAuthenticated, isDev]);

  const handleCreateWatchlist = async (formData) => {
    try {
      const newWatchlist = await watchlistService.createWatchlist(formData);
      setWatchlists(prev => [newWatchlist, ...prev]);
      setShowCreateModal(false);
      toast.success('Watchlist created successfully');
    } catch (error) {
      const msg = 'Failed to create watchlist';
      if (isDev) console.log(msg, error);
      toast.error(error.response?.data?.message || msg);
    }
  };

  const handleDeleteWatchlist = async (watchlistId) => {
    try {
      await watchlistService.deleteWatchlist(watchlistId);
      setWatchlists(prev => prev.filter(w => w._id !== watchlistId));
      toast.success('Watchlist deleted successfully');
    } catch (error) {
      const msg = 'Failed to delete watchlist';
      if (isDev) console.log(msg, error);
      toast.error(msg);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md p-6 bg-gray-800 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">Watchlists</h2>
          <p className="mb-6 text-gray-300">
            Please sign in to view and create your movie watchlists.
          </p>
          <div className="flex justify-center space-x-4">
            <a
              href="/login"
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              Sign In
            </a>
            <a
              href="/register"
              className="px-6 py-2 border border-gray-700 hover:bg-gray-700 rounded-lg"
            >
              Register
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Your Watchlists</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg"
          >
            Create New Watchlist
          </button>
        </div>

        {loading ? (
          <Skeleton count={4} className="h-48" />
        ) : watchlists.length > 0 ? (
          <WatchlistGrid
            watchlists={watchlists}
            onDelete={handleDeleteWatchlist}
          />
        ) : (
          <div className="text-center py-12 bg-gray-800 rounded-lg">
            <h3 className="text-xl font-medium mb-2">No watchlists yet</h3>
            <p className="text-gray-400 mb-6">
              Create your first watchlist to organize your favorite movies
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              Create Watchlist
            </button>
          </div>
        )}
      </div>

      {/* Create Watchlist Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Watchlist"
      >
        <CreateWatchlistForm
          onSuccess={handleCreateWatchlist}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </div>
  );
};

export default WatchlistsPage;