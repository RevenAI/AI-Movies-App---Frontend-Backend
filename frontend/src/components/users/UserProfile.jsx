

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import usersService from '../../api/users';
import { toast } from 'sonner';
import useAuth from '../../hooks/useAuth';
import { PencilIcon } from '@heroicons/react/24/solid';
import { StarIcon, BookmarkIcon, UserIcon } from '@heroicons/react/24/outline';
import config from '../../../config/appConfig';

const UserProfile = () => {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await usersService.getProfile();
        if (config.isDevMode) console.log('[UserProfile] Profile data:', response.user);
        setProfile(response.user);
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to fetch profile';
        if (config.isDevMode) console.error('[UserProfile] Error:', msg, err);
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    };

    if (authUser) {
      fetchProfile();
    }
  }, [authUser]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  if (isLoading || !profile) {
    return (
      <div className="animate-pulse space-y-6 p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="h-8 w-1/2 bg-gray-800 rounded" />
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-800 rounded w-full" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-8 w-1/2 bg-gray-800 rounded" />
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-800 rounded w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Account Information Section */}
      <div className="bg-gray-800 rounded-lg p-4 md:p-6">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-xl font-bold flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Account Information
          </h2>
          <button
            onClick={() => navigate('edit')}
            className="flex items-center px-3 py-1 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm"
          >
            <PencilIcon className="h-4 w-4 mr-1" />
            Edit
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex">
              <span className="text-gray-400 w-24">Username</span>
              <span>{profile.username || 'Not set'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-400 w-24">Email</span>
              <span>{profile.email || 'Not set'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-400 w-24">Role</span>
              <span className="capitalize">{profile.role?.toLowerCase() || 'user'}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex">
              <span className="text-gray-400 w-24">Status</span>
              <span className="capitalize">{profile.status?.toLowerCase() || 'online'}</span>
            </div>
            <div className="flex">
              <span className="text-gray-400 w-24">Member Since</span>
              <span>
                {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bio Section */}
      {profile.profile?.bio && (
        <div className="bg-gray-800 rounded-lg p-4 md:p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <BookmarkIcon className="h-5 w-5 mr-2" />
            About Me
          </h2>
          <p className="text-gray-300 whitespace-pre-line">
            {profile.profile.bio}
          </p>
        </div>
      )}

      {/* Stats Section - Only if needed */}
        <div className="bg-gray-800 rounded-lg p-4 md:p-6">
        {/* <h2 className="text-xl font-bold mb-4 flex items-center">
          <StarIcon className="h-5 w-5 mr-2" />
          Activity
        </h2> */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* <div className="bg-gray-700 p-3 rounded-lg">
            <p className="text-gray-400 text-sm">Watchlists</p>
            <p className="text-xl font-bold">0</p>
          </div> */}
          <div className="bg-gray-700 p-3 rounded-lg">
            {/* <p className="text-gray-400 text-sm">Ratings</p>
            <p className="text-xl font-bold">0</p> */}
          </div>
          <div className="bg-gray-700 p-3 rounded-lg">
           {/*  <p className="text-gray-400 text-sm">Reviews</p>
            <p className="text-xl font-bold">0</p> */}
          </div>    
          <div className="bg-gray-700 p-3 rounded-lg">
            {/* <p className="text-gray-400 text-sm">Following</p>
            <p className="text-xl font-bold">0</p> */}
          </div>
       
        </div>
      </div>
    </div>
  );
}; 

export default UserProfile;


/* import { useEffect, useState } from 'react';
import usersService from '../../api/users';
import { toast } from 'sonner';
import useAuth from '../../hooks/useAuth';

const UserProfile = () => {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await usersService.getProfile();
        setProfile(response.user);
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to fetch profile';
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    };

    if (authUser) {
      fetchProfile();
    }
  }, [authUser]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  // Show spinner/skeleton
  if (isLoading || !profile) {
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

  // Show actual profile
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
      <div className="bg-indigo-600 p-6 text-white">
        <h1 className="text-2xl font-bold">User Profile</h1>
      </div>

      <div className="p-6">
        <div className="flex items-center space-x-6 mb-6">
          <img
            src={profile.profile.avatar}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover"
          />
          <div>
            <h2 className="text-xl font-semibold">{profile.profile.name}</h2>
            <p className="text-gray-600">@{profile.username}</p>
            <p className="text-gray-600">{profile.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Account Details</h3>
            <p><span className="font-medium">Role:</span> {profile.role}</p>
            <p><span className="font-medium">Status:</span> {profile.status}</p>
          </div>

          {profile.profile.bio && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Bio</h3>
              <p>{profile.profile.bio}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
 */