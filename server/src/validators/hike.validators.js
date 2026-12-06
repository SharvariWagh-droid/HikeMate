import { z } from 'zod';
import { objectId } from './common.js';

// A calendar date "YYYY-MM-DD", stored as midnight UTC so it never shifts between timezones.
const hikeDate = z.iso
  .date()
  .transform((s) => new Date(`${s}T00:00:00.000Z`))
  .refine((d) => d.getUTCFullYear() >= 1950, { message: 'Date is too far in the past' })
  // Allow "today" in any timezone: up to one day ahead of the server's UTC date.
  .refine((d) => d.getTime() <= Date.now() + 24 * 60 * 60 * 1000, {
    message: 'Date cannot be in the future',
  });

const hikeFields = {
  completedOn: hikeDate,
  rating: z.number().int().min(1).max(5).optional(),
  durationMin: z
    .number()
    .int()
    .min(1)
    .max(60 * 24 * 7)
    .optional(),
  notes: z.string().trim().max(1000).optional(),
};

export const createHikeBody = z.strictObject({ trailId: objectId, ...hikeFields });

// On update, null removes an optional value (for example clearing the rating).
export const updateHikeBody = z
  .strictObject({
    ...hikeFields,
    rating: hikeFields.rating.unwrap().nullable(),
    durationMin: hikeFields.durationMin.unwrap().nullable(),
  })
  .partial()
  .refine((b) => Object.keys(b).length > 0, { message: 'Nothing to update' });
