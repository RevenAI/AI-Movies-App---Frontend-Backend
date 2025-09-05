import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_PROD_URL || import.meta.env.VITE_API_DEV_URL; 

const defaultAxios = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, 
    timeout: 5000,
    headers: {
        'Content-Type': 'multipart/form-data'
      }
  });

export const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, 
    timeout: 5000,    
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
    }
});

export {
    API_BASE_URL
}
export default defaultAxios;

//console.log('[API Config] Connections Info:', {
//    Message: `App should be connected to: ${ API_BASE_URL }`
//})