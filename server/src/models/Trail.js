import mongoose from 'mongoose';

export const DIFFICULTIES = ['Easy', 'Moderate', 'Hard'];
// Seasons as Indian hikers use them: Monsoon (Jun-Sep), Winter (Oct-Feb), Summer (Mar-May).
export const SEASONS = ['Monsoon', 'Winter', 'Summer'];

const trailSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    region: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    // Summit (or fort top) coordinates: used for the map pin, weather and elevation.
    location: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
    },
    distanceKm: { type: Number, required: true, min: 0 },
    elevationGainM: { type: Number, required: true, min: 0 },
    peakElevationM: { type: Number, required: true, min: 0 },
    difficulty: { type: String, required: true, enum: DIFFICULTIES },
    durationHours: { type: Number, required: true, min: 0 },
    // Usual number of days for multi-day treks; left out for day hikes.
    days: { type: Number, min: 2 },
    bestSeason: { type: [String], enum: SEASONS, default: [] },
    description: { type: String, required: true },
    highlights: { type: [String], default: [] },
    // A real, openly licensed photo of the place (Wikimedia Commons). `src` is the path of the
    // optimised copies the client serves: `${src}-640.webp`, `-1280.webp` and `-1920.webp`.
    // Author, licence and source are stored because the licences require a credit.
    photo: {
      src: String,
      alt: String,
      author: String,
      license: String,
      licenseUrl: String,
      sourceUrl: String,
    },
    // Our numbers come from public trek guides, not surveys, so we say so.
    dataQuality: { type: String, enum: ['approximate', 'verified'], default: 'approximate' },
    // Denormalised from reviews so lists can sort by rating without a join.
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

// Indexes match the Explore page filters and sorts.
trailSchema.index({ difficulty: 1, distanceKm: 1 });
trailSchema.index({ state: 1 });
trailSchema.index({ bestSeason: 1 });
trailSchema.index({ ratingAvg: -1 });

export const Trail = mongoose.model('Trail', trailSchema);
