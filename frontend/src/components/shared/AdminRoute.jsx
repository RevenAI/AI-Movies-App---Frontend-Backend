import { Navigate, Outlet } from 'react-router-dom';
import { USER_ROLES } from '../../utils/constants';
import useAuth from '../../hooks/useAuth';

const AdminRoute = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

   //debugging
   console.log('[useAuth]', { 
    user: user,
    isAuthenticated,
    isLoading
   }) 

  // Show spinner/skeleton
  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-4 animate-pulse">
        <div className="h-10 w-1/3 bg-gray-300 rounded" />
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-gray-300 rounded-full" />
          <div className="flex-1 space-y-3">
            <div className="h-4 bg-gray-300 rounded w-1/2" />
            <div className="h-4 bg-gray-300 rounded w-1/3" />
            <div className="h-4 bg-gray-300 rounded w-1/4" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-24 bg-gray-200 rounded" />
          <div className="h-24 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return user?.role === USER_ROLES.ADMIN ? <Outlet /> : <Navigate to="/" replace />; 
}; 

export default AdminRoute;