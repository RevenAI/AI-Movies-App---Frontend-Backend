import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const ratingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required']
    },
    movieId: {
      type: Number,
      required: [true, 'Movie ID is required']
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating cannot be less than 1'],
      max: [10, 'Rating cannot exceed 10'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be an integer'
      }
    },
    review: {
      type: String,
      trim: true,
      maxlength: [2000, 'Review cannot exceed 2000 characters']
    },
    containsSpoilers: {
      type: Boolean,
      default: false
    },
    likes: {
      type: Number,
      default: 0,
      min: 0
    },
    helpfulVotes: {  // New field for tracking helpful votes
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true,
    toJSON: { 
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;  // Remove version key from output
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// Add pagination plugin
ratingSchema.plugin(mongoosePaginate);

// =====================
// Indexes (Defined After Schema)
// =====================
// Unique compound index (enforces one rating per user per movie)
ratingSchema.index({ userId: 1, movieId: 1 }, { unique: true });

// Query optimization indexes
ratingSchema.index({ movieId: 1, rating: -1 });  // For top-rated reviews
ratingSchema.index({ movieId: 1, likes: -1 });   // For popular reviews
ratingSchema.index({ movieId: 1, createdAt: -1 }); // For newest reviews
ratingSchema.index({ userId: 1, createdAt: -1 }); // For user's rating history

// =====================
// Virtual Properties
// =====================
ratingSchema.virtual('formattedRating').get(function() {
  return `${this.rating}/10`;
});

ratingSchema.virtual('isHelpful').get(function() {
  return this.helpfulVotes >= 5;  // Considered helpful if ≥5 votes
});

// =====================
// Instance Methods
// =====================
ratingSchema.methods.markHelpful = function() {
  this.helpfulVotes += 1;
  return this.save();
};

ratingSchema.methods.markUnhelpful = function() {
  this.helpfulVotes = Math.max(0, this.helpfulVotes - 1);
  return this.save();
};

// =====================
// Hooks
// =====================
ratingSchema.pre('save', function(next) {
  if (this.review && this.review.length < 20) {
    throw new Error('Review must be at least 20 characters if provided');
  }
  next();
});

const Rating = mongoose.model('Rating', ratingSchema);

export default Rating;