import { Hike } from '../models/Hike.js';
import { Review } from '../models/Review.js';
import { WishlistItem } from '../models/WishlistItem.js';
import { refreshTrailRating } from './review.service.js';

// Deletes everything HikeMate stores about a user. Their Firebase account itself is
// managed by Firebase; the client can delete it after this call succeeds.
export async function deleteMyData(uid) {
  const reviewedTrails = await Review.distinct('trail', { uid });
  const [hikes, reviews, wishlist] = await Promise.all([
    Hike.deleteMany({ uid }),
    Review.deleteMany({ uid }),
    WishlistItem.deleteMany({ uid }),
  ]);
  // Removing reviews changes those trails' average ratings.
  await Promise.all(reviewedTrails.map(refreshTrailRating));
  return {
    hikes: hikes.deletedCount,
    reviews: reviews.deletedCount,
    wishlist: wishlist.deletedCount,
  };
}
