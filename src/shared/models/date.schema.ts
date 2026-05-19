import { z } from 'zod';

/**
 * A Zod schema for datetime values that:
 * 1. Accepts `Date` objects (returned by Prisma) and converts them to ISO strings
 * 2. Accepts ISO datetime strings directly
 * 3. Produces a proper JSON Schema `{ type: 'string', format: 'date-time' }` for Swagger
 *
 * Use this instead of `z.coerce.date()` in any schema exposed to Swagger (DTOs, response schemas).
 */
export const coerceDateSchema = z.preprocess(
  (val) => (val instanceof Date ? val.toISOString() : val),
  z.iso.datetime(),
);

/**
 * Nullable version of coerceDateSchema.
 */
export const coerceDateNullableSchema = z.preprocess(
  (val) => (val instanceof Date ? val.toISOString() : val),
  z.iso.datetime().nullable(),
);
