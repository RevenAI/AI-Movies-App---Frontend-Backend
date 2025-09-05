//regular modules
import AppError from '../../utils/tools/appError.js';
//import { formatString } from '../../utils/helpers/format.helpers.js';

//models
import User from '../User.model.js';
import Rating from '../Rating.model.js';
import Watchlist from '../Watchlist.model.js';
import CachedMovie from '../CachedMovie.model.js';

/**
 * App model names constants
 * @constant {Object}
 */
const MODEL_NAMES = {
  USER: 'User',
  RATING: 'Rating',
  WATCHLIST: 'Watchlist',
  CACHED_MOVIE: 'CachedMovie'
};

/**
 * Standard app models
 * @typedef {Object} Models
 */
const MODELS = {
  [MODEL_NAMES.USER]: User,
  [MODEL_NAMES.RATING]: Rating,
  [MODEL_NAMES.WATCHLIST]: Watchlist,
  [MODEL_NAMES.CACHED_MOVIE]: CachedMovie
};

/**
 * Gets model instances for the given model names
 * @param {string[]} modelNames - Array of model names to retrieve
 * @returns {Object} An object containing the requested models
 * @throws {AppError}  If invalid model names are provided or if a model is not recognized
 */
const getModels = (modelNames) => {
if (!modelNames || !Array.isArray(modelNames)) {
    throw new AppError(400, 'Invalid model names provided');
}

const Models = {};

for (const name of modelNames) { 
   // const normalizedName = formatString(name, 2);
    
    if (!Object.values(MODEL_NAMES).includes(name)) {
      throw new AppError(400, `Model name ${name} is not recognized`);
    }

    if (!Models[name]) {
       Models[name] = MODELS[name];
    }
}

return Models;
};

export default getModels;
export { 
    MODEL_NAMES,
    MODELS,
};
 