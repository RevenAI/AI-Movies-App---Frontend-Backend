

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import usersService from '../../api/users';
import { toast } from 'sonner';
import { LockClosedIcon, ArrowLeftIcon, CheckCircleIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

const ChangePassword = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    specialChar: false
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Validate new password in real-time
    if (name === 'newPassword') {
      setPasswordRequirements({
        length: value.length >= 8,
        uppercase: /[A-Z]/.test(value),
        lowercase: /[a-z]/.test(value),
        number: /[0-9]/.test(value),
        specialChar: /[^A-Za-z0-9]/.test(value)
      });
    }
  };

  const validatePassword = (password) => {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (formData.newPassword !== formData.confirmPassword) {
      const msg = 'New passwords do not match';
      setError(msg);
      toast.error(msg);
      setIsSubmitting(false);
      return;
    }

    if (!validatePassword(formData.newPassword)) {
      const msg = 'Password does not meet requirements';
      setError(msg);
      toast.error(msg);
      setIsSubmitting(false);
      return;
    }
    
    try {
      const result = await usersService.changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });
      
      console.log('[ChangePassword] Success:', result);
      const successMsg = result.message || 'Password changed successfully!';
      toast.success(successMsg);
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      navigate(-1); // Go back after successful change
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password';
      console.error('[ChangePassword] Error:', msg, err);
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }    
  };

  return (
    <div className="space-y-4 p-4 md:p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-xs text-indigo-400 hover:text-indigo-300"
        >
          <ArrowLeftIcon className="h-3 w-3 mr-1" />
          Back
        </button>
        <h2 className="text-lg font-bold flex items-center">
          <LockClosedIcon className="h-4 w-4 mr-2" />
          Change Password
        </h2>
        <div className="w-4"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="currentPassword" className="block text-xs font-medium text-gray-300 mb-1">
            Current Password
          </label>
          <div className="relative">
            <input
              type={showCurrentPassword ? "text" : "password"}
              id="currentPassword"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              required
              className="w-full text-sm bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
            >
              {showCurrentPassword ? (
                <EyeSlashIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
        
        <div>
          <label htmlFor="newPassword" className="block text-xs font-medium text-gray-300 mb-1">
            New Password
          </label>
          <div className="relative">
            <input
              type={showNewPassword ? "text" : "password"}
              id="newPassword"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              required
              className="w-full text-sm bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
            >
              {showNewPassword ? (
                <EyeSlashIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
          
          <div className="mt-2 space-y-1">
            <p className="text-xs text-gray-400">Password requirements:</p>
            <ul className="text-xs space-y-1">
              <li className={`flex items-center ${passwordRequirements.length ? 'text-green-400' : 'text-gray-500'}`}>
                {passwordRequirements.length ? '✓' : '•'} At least 8 characters
              </li>
              <li className={`flex items-center ${passwordRequirements.uppercase ? 'text-green-400' : 'text-gray-500'}`}>
                {passwordRequirements.uppercase ? '✓' : '•'} Uppercase letter
              </li>
              <li className={`flex items-center ${passwordRequirements.lowercase ? 'text-green-400' : 'text-gray-500'}`}>
                {passwordRequirements.lowercase ? '✓' : '•'} Lowercase letter
              </li>
              <li className={`flex items-center ${passwordRequirements.number ? 'text-green-400' : 'text-gray-500'}`}>
                {passwordRequirements.number ? '✓' : '•'} Number
              </li>
              <li className={`flex items-center ${passwordRequirements.specialChar ? 'text-green-400' : 'text-gray-500'}`}>
                {passwordRequirements.specialChar ? '✓' : '•'} Special character
              </li>
            </ul>
          </div>
        </div>
        
        <div>
          <label htmlFor="confirmPassword" className="block text-xs font-medium text-gray-300 mb-1">
            Confirm New Password
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            className="w-full text-sm bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {error && (
          <div className="text-xs text-red-400">
            {error}
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-2">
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
              'Changing...'
            ) : (
              <>
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                Change Password
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;







/* import { useState } from 'react';
import usersService from '../../api/users';
import { toast } from 'sonner';
import { useEffect } from 'react';

const ChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.newPassword !== formData.confirmPassword) {
      const msg = 'New passwords do not match';
      setError(msg);
      toast.error(msg);
      return;
    }
    
    try {
      const result = await usersService.changePassword(
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        },
      );
    
      const successMsg = result.message || 'Password changed successfully!';
      setSuccess(successMsg);
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password';
      setError(msg);
    }    
  };

    useEffect(() => {
      if (error) toast.error(error);
    }, [error]);
  
    useEffect(() => {
      if (success) toast.success(success);
    }, [success]);

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
      <div className="bg-indigo-600 p-6 text-white">
        <h1 className="text-2xl font-bold">Change Password</h1>
      </div>
      
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
              Current Password
            </label>
            <input
              type="password"
              id="currentPassword"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
            />
          </div>
          
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
            />
            <p className="mt-1 text-sm text-gray-500">
              Password must be at least 8 characters with uppercase, lowercase, number, and special character
            </p>
          </div>
          
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              Confirm New Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
            />
          </div>
          
          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Change Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword; */