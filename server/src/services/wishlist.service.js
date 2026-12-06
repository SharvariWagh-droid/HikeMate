import { WishlistItem } from '../models/WishlistItem.js';
import { Trail } from '../models/Trail.js';
import { AppError } from '../utils/AppError.js';

export async function listWishlist(uid) {
  const items = await WishlistItem.find({ uid }).sort({ createdAt: -1 }).populate('trail').lean();
  return items.filter((item) => item.trail);
}

// Adding a trail that is already saved is not an error: the result is the same.
export async function addToWishlist(uid, trailId) {
  if (!(await Trail.exists({ _id: trailId }))) throw AppError.notFound('Trail not found');
  const existing = await WishlistItem.findOne({ uid, trail: trailId });
  if (existing) return { item: existing, created: false };
  return { item: await WishlistItem.create({ uid, trail: trailId }), created: true };
}

export async function removeFromWishlist(uid, trailId) {
  const result = await WishlistItem.deleteOne({ uid, trail: trailId });
  if (result.deletedCount === 0) throw AppError.notFound('Trail is not in your wishlist');
}
