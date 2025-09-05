//import axios from 'axios';
import { axiosInstance } from '../../config/apiConfig';
import { resolveApiResponse, setRequestConfig } from '../utils/helpers';

const getProfile = async () => {
  const response = await axiosInstance.get(
    `users/me`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const updateProfile = async (userData) => {
  const response = await axiosInstance.put(
    `users/me`,
    userData,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

/* const updateProfileImage = async (imageData) => {
  const formData = new FormData();
  
  // Append the image file if it exists
  if (imageData.file) {
    formData.append('avatar', imageData.file);
  }
  
  // Append removeImage flag if it exists
  if (imageData.removeImage) {
    formData.append('removeImage', imageData.removeImage);
  }

  const response = await axios.put(
    '/users/me/update-profile-image',
    formData,
    setRequestConfig({
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  );
  return resolveApiResponse({ response });
}; */

const changePassword = async (passwords) => {
  const response = await axiosInstance.put(
    `users/me/password`,
    passwords,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

export default {
  getProfile,
  updateProfile,
  changePassword,
 // updateProfileImage
};

