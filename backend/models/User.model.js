import mongoose from 'mongoose'; 
import { USER_ROLES, USER_STATUS } from '../lib/constants.js';
import { defaultAvatar } from '../config/settingsConfig.js';
import mongoosePaginate from 'mongoose-paginate-v2';

const userSchema = new mongoose.Schema(
  {
    username: { 
      type: String, 
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 30
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email address cannot exceed 254 characters']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      maxlength: [128, 'Password cannot exceed 128 characters'],
      select: false
    },  
    role: { 
      type: String, 
      enum: Object.values(USER_ROLES), 
      default: USER_ROLES.USER 
    },
    profile: {
      name: { 
        type: String,
        trim: true,
        maxlength: 50
      },
      avatar: { 
        type: String,
        default: defaultAvatar, // Fixed variable name
      },
      bio: {
        type: String,
        maxlength: 200
      }
    },
    favorites: [{ 
      movieId: { 
        type: Number, 
        required: true 
      },
      addedAt: { 
        type: Date, 
        default: Date.now 
      }
    }],
    refreshToken: {
      type: String,
      select: false
    },
    refreshTokenExpiresAt: {
      type: Date,
      select: false
    },
    passwordResetToken: {
      type: String,
      select: false
    },
    passwordResetExpires: {
      type: Date,
      select: false
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.OFFLINE
    },
    restrictionReason: {
      type: String,
      default: null
    },
    suspendedAt: {
      type: Date,
      default: null
    },
    bannedAt: {
      type: Date,
      default: null
    },
    lastSeen: {
      type: Date,
      default: null
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Add pagination plugin
userSchema.plugin(mongoosePaginate);

// =====================
// Virtual Properties
// =====================
userSchema.virtual('isOnline').get(function() {
  return this.status === USER_STATUS.ONLINE;
});

userSchema.virtual('isOffline').get(function() {
  return this.status === USER_STATUS.OFFLINE;
});

userSchema.virtual('isSuspended').get(function() {
  return this.status === USER_STATUS.SUSPENDED;
});

userSchema.virtual('isBanned').get(function() {
  return this.status === USER_STATUS.BANNED;
});

userSchema.virtual('isDeleted').get(function() {
  return this.status === USER_STATUS.DELETED;
});

userSchema.virtual('isActiveNow').get(function() { // Removed duplicate semicolon
  if (!this.lastSeen) return false;
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  return this.lastSeen >= fifteenMinutesAgo && this.status === USER_STATUS.ONLINE;
});

userSchema.virtual('profileUrl').get(function() {
  return `/users/${this.username}`;
});

// =====================
// Instance Methods
// =====================
userSchema.methods.goOnline = function() {
  this.status = USER_STATUS.ONLINE;
  this.lastSeen = new Date();
  return this.save();
};

userSchema.methods.goOffline = function() {
  this.status = USER_STATUS.OFFLINE;
  this.lastSeen = new Date();
  return this.save();
};

userSchema.methods.suspendAccount = function(reason) {
  this.status = USER_STATUS.SUSPENDED;
  this.restrictionReason = reason;
  this.suspendedAt = new Date();
  return this.save();
};

userSchema.methods.banAccount = function(reason) {
  this.status = USER_STATUS.BANNED;
  this.restrictionReason = reason;
  this.bannedAt = new Date();
  return this.save();
};

userSchema.methods.reactivateAccount = function() {
  if (this.status === USER_STATUS.SUSPENDED || this.status === USER_STATUS.BANNED) {
    this.status = USER_STATUS.OFFLINE;
    this.restrictionReason = null;
    this.suspendedAt = null;
    this.bannedAt = null;
    return this.save();
  }
  throw new Error('Only suspended or banned accounts can be reactivated');
};

// =====================
// Indexes (Defined After Schema)
// =====================
userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ 'favorites.movieId': 1 }); // Nested field index
userSchema.index({ status: 1, lastSeen: -1 }); // Compound index for active users
userSchema.index({ createdAt: -1 }); // For sorting new users
userSchema.index({ updatedAt: -1 }); // For tracking recent activity

const User = mongoose.model('User', userSchema);
export default User;