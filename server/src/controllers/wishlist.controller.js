import * as wishlistService from '../services/wishlist.service.js';

export async function list(req, res) {
  res.json({ data: await wishlistService.listWishlist(req.user.uid) });
}

export async function add(req, res) {
  const { item, created } = await wishlistService.addToWishlist(
    req.user.uid,
    req.validated.body.trailId,
  );
  res.status(created ? 201 : 200).json({ data: item });
}

export async function remove(req, res) {
  await wishlistService.removeFromWishlist(req.user.uid, req.validated.params.trailId);
  res.status(204).end();
}
