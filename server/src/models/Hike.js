import mongoose from 'mongoose';

// A hike the user has completed. `uid` is the Firebase user id from the verified token.
const hikeSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true },
    trail: { type: mongoose.Schema.Types.ObjectId, ref: 'Trail', required: true },
    completedOn: { type: Date, required: true },
    rating: { type: Number, min: 1, max: 5 },
    durationMin: { type: Number, min: 1 },
    notes: { type: String, maxlength: 1000, default: '' },
  },
  { timestamps: true },
);

// The dashboard and history always read "this user's hikes, newest first".
hikeSchema.index({ uid: 1, completedOn: -1 });

export const Hike = mongoose.model('Hike', hikeSchema);
