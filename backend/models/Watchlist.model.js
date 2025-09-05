import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required']
    },
    name: {
      type: String,
      required: [true, 'List name is required'],
      trim: true,
      maxlength: [100, 'List name cannot exceed 100 characters'],
      minlength: [3, 'List name must be at least 3 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: ''
    },
    movies: [{
      movieId: {
        type: Number,
        required: [true, 'Movie ID is required']
      },
      addedAt: {
        type: Date,
        default: Date.now
      },
      _id: false
    }],
    isPublic: {
      type: Boolean,
      default: false
    },
    tags: {
      type: [String],
      default: []
    },
    coverImage: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    toJSON: { 
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v; // Remove version key
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// =====================
// Indexes (Defined After Schema)
// =====================
watchlistSchema.index({ userId: 1 }); // Basic user query
watchlistSchema.index({ userId: 1, name: 1 }, { unique: true }); // Unique list names per user
watchlistSchema.index({ 'movies.movieId': 1 }); // Movie searches
watchlistSchema.index({ isPublic: 1, createdAt: -1 }); // Public lists sorting
watchlistSchema.index({ tags: 1 }); // For tag filtering

// =====================
// Virtuals
// =====================
watchlistSchema.virtual('movieCount').get(function() {
  return this.movies?.length || 0;
});

// =====================
// Hooks
// =====================
watchlistSchema.pre('save', function(next) {
  if (this.movies && this.movies.length > 1000) {
    throw new Error('Movie list cannot exceed 1000 items');
  }
  next();
});

const Watchlist = mongoose.model('Watchlist', watchlistSchema);

export default Watchlist;