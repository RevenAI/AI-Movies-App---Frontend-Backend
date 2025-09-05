import { axiosInstance } from "../../config/apiConfig";
import { setRequestConfig, resolveApiResponse } from "../utils/helpers";

const getWatchlists = async (params = {}) => {
  const response = await axiosInstance.get(
    `/users/me/watchlists`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const getWatchlistDetails = async (watchlistId) => {
  const response = await axiosInstance.get(
    `/users/me/watchlists/${watchlistId}`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const createWatchlist = async (watchlistData) => {
  const response = await axiosInstance.post(
    `/users/me/watchlists`,
    watchlistData,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const updateWatchlist = async (watchlistId, updateData) => {
  const response = await axiosInstance.put(
    `/users/me/watchlists/${watchlistId}`,
    updateData,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const deleteWatchlist = async (watchlistId) => {
  const response = await axiosInstance.delete(
    `/users/me/watchlists/${watchlistId}`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const addMovieToWatchlist = async (watchlistId, movieId) => {
  const response = await axiosInstance.post(
    `/users/me/watchlists/${watchlistId}/movies`,
    { movieId },
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const removeMovieFromWatchlist = async (watchlistId, movieId) => {
  const response = await axiosInstance.delete(
    `/users/me/watchlists/${watchlistId}/movies/${movieId}`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

export default {
  getWatchlists,
  getWatchlistDetails,
  createWatchlist,
  updateWatchlist,
  deleteWatchlist,
  addMovieToWatchlist,
  removeMovieFromWatchlist
};
