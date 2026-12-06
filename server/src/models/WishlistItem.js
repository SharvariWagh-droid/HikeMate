import mongoose from 'mongoose';

const wishlistItemSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true },
    trail: { type: mongoose.Schema.Types.ObjectId, ref: 'Trail', required: true },
  },
  { timestamps: true },
);

// A trail can be bookmarked once per user.
wishlistItemSchema.index({ uid: 1, trail: 1 }, { unique: true });

export const WishlistItem = mongoose.model('WishlistItem', wishlistItemSchema);
