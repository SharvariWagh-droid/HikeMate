import { z } from 'zod';

const reviewFields = {
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
};

export const createReviewBody = z.strictObject(reviewFields);

export const updateReviewBody = z
  .strictObject(reviewFields)
  .partial()
  .refine((b) => Object.keys(b).length > 0, { message: 'Nothing to update' });
