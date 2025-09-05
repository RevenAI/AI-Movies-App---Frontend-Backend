
function formatDate(date) {
  return new Date(date).toLocaleDateString();
}


 function resolveApiResponse({ response, dataStore = 'data' }) {
    if (!response || !response.data) {
      throw new Error('Invalid or missing response object');
    }
  
    if (response.data.data && response.data.data[dataStore]) {
      return response.data.data[dataStore];
    }
  
    if (response.data[dataStore]) {
      return response.data[dataStore];
    }
  
    return response.data.data || response.data;
  }



  /**
 * 
 * @param {string} token - JWT auth token
 * @param {string} params - query params for search, filtring etc...
 * @returns {Object} - Request configuration object
*/

//const setRequestConfig = ({ token = null, params = {} } = {}) => {
const setRequestConfig = (params = {}) => {
  const config = {
    withCredentials: true,
  };

  if (params && typeof params === 'object' && Object.keys(params).length) {
    config.params = params;
  }

  return config;
};



/* 
const setRequestConfig = ({ token = null, params = {} } = {}) => {
  const config = {
    withCredentials: true,
  };

  if (token) {
    config.headers = {
      Authorization: `Bearer ${token}`,
    };
  }

  if (params && typeof params === 'object' && Object.keys(params).length) {
    config.params = params;
  }

  return config;
};*/



//const setRequestConfig = ({ token = null, params = {} } = {}) => ({
//  ...(token && { headers: { Authorization: `Bearer ${token}` } }),
//  withCredentials: true,
//  ...(Object.keys(params).length && { params })
//});

 
 // const setRequestConfig = (token, params = {}) => ({
 //   headers: {
 //     Authorization: `Bearer ${token}`,
 //   },
 //   withCredentials: true,
 //   ...(Object.keys(params).length && { params })
 // });
 

 
  /**
 * Generate Axios request configuration with optional token and query parameters.
 *
 * @param {object} options
 * @param {string} [options.token] - JWT auth token (optional).
 * @param {object} [options.params={}] - Query params for search, filtering, etc.
 * @returns {object} Axios config object.
 */
/* const setRequestConfig = ({ token = null, params = {} } = {}) => {
  const config = {
    withCredentials: true,
    ...(Object.keys(params).length > 0 && { params })
  };

  if (token) {
    config.headers = {
      Authorization: `Bearer ${token}`
    };
  }

  return config;
}; */

export {
  formatDate,
  resolveApiResponse,
  setRequestConfig
}