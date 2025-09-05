import { axiosInstance } from "../../config/apiConfig";
import { resolveApiResponse, setRequestConfig } from "../utils/helpers";

const discoverMovies = async (params = {}) => {
  const response = await axiosInstance.get(
    `/movies`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const searchMovies = async (query, params = {}) => {
  const response = await axiosInstance.get(
    `/movies/search`,
    setRequestConfig({ query, ...params })
  );
  return resolveApiResponse({ response });
};

const getMovieDetails = async (movieId, params = {}) => {
  const response = await axiosInstance.get(
    `/movies/${movieId}`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const getSimilarMovies = async (movieId, params = {}) => {
  const response = await axiosInstance.get(
    `/movies/${movieId}/similar`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const getRecommendations = async (movieId, params = {}) => {
  const response = await axiosInstance.get(
    `/movies/${movieId}/recommendations`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const getTrendingMovies = async (params = {}) => {
  const response = await axiosInstance.get(
    `/movies/trending`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const getPopularMovies = async (params = {}) => {
  const response = await axiosInstance.get(
    `/movies/popular`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const getTopRatedMovies = async (params = {}) => {
  const response = await axiosInstance.get(
    `/movies/top-rated`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const getUpcomingMovies = async (params = {}) => {
  const response = await axiosInstance.get(
    `/movies/upcoming`,
    setRequestConfig(params)
  );
  return resolveApiResponse({ response });
};

const addFavorite = async (movieId) => {
  const response = await axiosInstance.post(
    `/users/favorites`,
    { movieId },
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

const removeFavorite = async (movieId) => {
  const response = await axiosInstance.delete(
    `/users/favorites/${movieId}`,
    setRequestConfig()
  );
  return resolveApiResponse({ response });
};

export default {
  discoverMovies,
  searchMovies,
  getMovieDetails,
  getSimilarMovies,
  getRecommendations,
  getTrendingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
  addFavorite,
  removeFavorite,
};
