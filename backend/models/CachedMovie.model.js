import mongoose from 'mongoose';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, SupportedLanguages } from '../lib/constants.js';
import AppError from '../utils/tools/appError.js';

const ENGLISH = DEFAULT_LANGUAGE //default language

const cachedMovieSchema = new mongoose.Schema(
  {
    movieId: {
      type: Number,
      required: [true, 'TMDB Movie ID is required']
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Movie data is required'],
      validate: {
        validator: function(data) {
          return data?.id && data?.title && typeof data === 'object';
        },
        message: 'Data must contain TMDB movie ID and title'
      }
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days TTL
    },
    language: {
      type: String,
      default: ENGLISH,
      enum: {
        values: SupportedLanguages,
        message: `Unsupported language. Supported: ${SupportedLanguages.join(', ')}`
      }
    },
    lastAccessed: {
      type: Date,
      default: Date.now
    },
    // New field to track data source version
    dataVersion: {
      type: Number,
      default: 1
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        delete ret._id;
        // Include language name in output
        ret.languageName = SUPPORTED_LANGUAGES[ret.language] || ret.language;
        return ret;
      }
    }
  }
);

// Indexes
cachedMovieSchema.index({ movieId: 1, language: 1 }, { unique: true });
cachedMovieSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
cachedMovieSchema.index({ lastAccessed: 1 });
cachedMovieSchema.index({ 'data.popularity': -1 }); // For popular movies

// Pre-save hooks
cachedMovieSchema.pre('save', function(next) {
  // Normalize data
  if (this.data?.runtime) this.data.runtime = parseInt(this.data.runtime);
  if (this.data?.vote_average) this.data.vote_average = parseFloat(this.data.vote_average);
  next();
});

// Static methods
cachedMovieSchema.statics = {
  async fetchMovie(movieId, language = ENGLISH) {

    if (!SupportedLanguages.includes(language)) {
      throw new AppError(400, `Unsupported language: ${language}`);
    }
    
    const cached = await this.findOneAndUpdate(
      { movieId, language },
      { $set: { lastAccessed: new Date() } },
      { new: true }
    );
    
    return cached?.expiresAt > new Date() ? cached.data : null;
  },

  async refreshMovie(movieId, data, language = ENGLISH) {
    return this.findOneAndUpdate(
      { movieId, language },
      { 
        $set: { 
          data,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          lastAccessed: new Date(),
          dataVersion: this.dataVersion ? this.dataVersion + 1 : 1
        }
      },
      { upsert: true, new: true }
    );
  }
};

const CachedMovie = mongoose.model('CachedMovie', cachedMovieSchema);

export default CachedMovie;