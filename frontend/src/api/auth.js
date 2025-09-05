import { axiosInstance } from '../../config/apiConfig';
import config from '../../config/appConfig';
import { resolveApiResponse, setRequestConfig } from '../utils/helpers';
import { toast } from 'sonner';

const register = async (userData) => {
  const response = await axiosInstance.post(
    `/users/register`,
    userData,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const login = async (credentials) => {
  const response = await axiosInstance.post(
    `/auth/login`,
    credentials,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const logout = async () => {
  try {
    await axiosInstance.post('/auth/logout', {}, setRequestConfig());
  } catch (error) {
   if (config.isDevMode) console.error('Logout failed:', error.response?.data || error.message);
    toast.error(error.message || 'Logout failed. Network configuration problem, try again later.');
  }
};

const getCurrentUser = async () => {
  try {
    const response = await axiosInstance.post('/auth/me', {}, { withCredentials: true });
    const user = resolveApiResponse({ response });
    return user || null;
  } catch (err) {
    if (config.isDevMode) console.error('[getCurrentUser Error]', err.response?.data || err.message);
    return null; //Important: gracefully fail
  }
};

export default {
  register,
  login,
  logout,
  getCurrentUser
};

