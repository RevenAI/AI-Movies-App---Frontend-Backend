import { axiosInstance } from '../../config/apiConfig';
import { resolveApiResponse, setRequestConfig } from '../utils/helpers';

const getAllUsers = async (params = {}) => {
  const response = await axiosInstance.get(
    `/admins/users`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const getUserById = async (userId) => {
  const response = await axiosInstance.get(
    `/admins/users/${userId}`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const updateUser = async (userId, userData) => {
  const response = await axiosInstance.put(
    `/admins/users/${userId}`,
    userData,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const deleteUser = async (userId) => {
  const response = await axiosInstance.delete(
    `/admins/users/${userId}`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const getAppStats = async () => {
  const response = await axiosInstance.get(
    `/admins/stats`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

export default {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAppStats
};
