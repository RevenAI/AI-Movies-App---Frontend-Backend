import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import usersService from '../../api/users';
import { toast } from 'sonner';
import useAuth from '../../hooks/useAuth';
import { ArrowLeftIcon, CheckCircleIcon, PhotoIcon, TrashIcon } from '@heroicons/react/24/outline';
import { imageUploader } from '../../utils/profileImageUploader';
import config from '../../../config/appConfig';

const EditProfile = () => {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    bio: ''
  });
  const [avatar, setAvatar] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await usersService.getProfile();
        const { profile, username, email } = response.user;
        setFormData({
          name: profile.name || '',
          username: username || '',
          email: email || '',
          bio: profile.bio || ''
        });
        setAvatar(profile.avatar || '');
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show preview immediately
    const previewUrl = URL.createObjectURL(file);
    setAvatar(previewUrl);

    // Clear the file input to allow selecting the same file again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveImage = () => {
    setAvatar('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      // 1. Handle image operations only if there are changes
      const fileInput = fileInputRef.current;
      const hasNewImage = fileInput?.files?.length > 0;
    //  const isRemovingImage = !avatar && fileInput?.files?.length === 0;
      
      // Only proceed with image operations if there's a new image or explicit removal
      if (hasNewImage) {
        const uploadResult = await imageUploader.uploadImage(fileInput.files[0], authUser._id);
        if (!uploadResult.success) {
          throw new Error(uploadResult.error);
        }
        setAvatar(uploadResult.imageUrl);
      } 
      
      //else if (isRemovingImage) {
        // Only attempt removal if user explicitly removed the image (avatar is empty AND no new file selected)
       // const removalResult = await imageUploader.removeImage(authUser._id);
       // if (!removalResult.success) {
      //    throw new Error(removalResult.error);
      //  }
    //  }
  
      // 2. Update profile data (non-image fields)
      const updateData = {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        bio: formData.bio
      };
  
      const profileResponse = await usersService.updateProfile(updateData);
      if (config.isDevMode) console.log('[Edit Profile]', profileResponse);
      
      toast.success('Profile updated successfully!');
      navigate(-1);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update profile';
      console.error('Update error:', err);
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6 p-4 md:p-6">
        <div className="h-8 w-1/3 bg-gray-800 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-1/4 bg-gray-800 rounded" />
              <div className="h-8 bg-gray-800 rounded" />
            </div>
          ))}
        </div>
        <div className="h-10 w-24 bg-gray-800 rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-sm text-indigo-400 hover:text-indigo-300"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back
        </button>
        <h2 className="text-lg font-bold">Edit Profile</h2>
        <div className="w-4"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-gray-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full text-sm bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="username" className="block text-xs font-medium text-gray-300 mb-1">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                className="w-full text-sm bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-medium text-gray-300 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full text-sm bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                Profile Picture
              </label>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  {avatar ? (
                    <>
                      <img
                        src={avatar}
                        alt="Avatar preview"
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5 hover:bg-red-600"
                      >
                        <TrashIcon className="h-3 w-3 text-white" />
                      </button>
                    </>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center">
                      <PhotoIcon className="h-5 w-5 text-gray-500" />
                    </div>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    accept="image/*"
                    className="hidden"
                    id="avatar-upload"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="text-xs px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md cursor-pointer transition-colors"
                  >
                    {avatar ? 'Change' : 'Upload'}
                  </label>
                  <p className="text-xs text-gray-400 mt-1">JPG, PNG (max 2MB)</p>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="bio" className="block text-xs font-medium text-gray-300 mb-1">
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows="3"
                value={formData.bio}
                onChange={handleChange}
                className="w-full text-sm bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="text-xs text-red-400">
            {error}
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-xs px-3 py-1.5 border border-gray-600 rounded-md hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors disabled:opacity-50"
          >
            {isSubmitting ? (
              'Saving...'
            ) : (
              <>
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                Save
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;

