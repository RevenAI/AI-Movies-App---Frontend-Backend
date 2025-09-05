import { axiosInstance } from "../../config/apiConfig";
import { setRequestConfig, resolveApiResponse } from "../utils/helpers";

const getUserRatings = async (params = {}) => {
  const response = await axiosInstance.get(
    `/users/me/ratings`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const createRating = async (ratingData) => {
  const response = await axiosInstance.post(
    `/users/me/ratings`,
    ratingData,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const updateRating = async (movieId, ratingData) => {
  const response = await axiosInstance.put(
    `/users/me/ratings/${movieId}`,
    ratingData,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const deleteRating = async (movieId) => {
  const response = await axiosInstance.delete(
    `/users/me/ratings/${movieId}`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

export default {
  getUserRatings,
  createRating,
  updateRating,
  deleteRating,
};
