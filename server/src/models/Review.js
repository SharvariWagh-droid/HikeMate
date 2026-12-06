import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true },
    // Stored so the public review list can show a name without calling Firebase.
    userName: { type: String, required: true, maxlength: 80 },
    trail: { type: mongoose.Schema.Types.ObjectId, ref: 'Trail', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, maxlength: 1000, default: '' },
  },
  { timestamps: true },
);

// One review per user per trail, enforced by the database.
reviewSchema.index({ uid: 1, trail: 1 }, { unique: true });
reviewSchema.index({ trail: 1, createdAt: -1 });

export const Review = mongoose.model('Review', reviewSchema);
