import { z } from 'zod';
import * as dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string(),

  PORT: z.coerce.number(),

  ACCESS_TOKEN_SECRET: z.string(),
  REFRESH_TOKEN_SECRET: z.string(),

  ACCESS_TOKEN_EXPIRES: z.string(),
  REFRESH_TOKEN_EXPIRES: z.string(),
  RESEND_API_KEY: z.string(),
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  GOOGLE_REDIRECT_URI: z.string(),
  GOOGLE_CLIENT_REDIRECT_URI: z.string(),
  CLOUDINARY_API_KEY: z.string(),
  CLOUDINARY_API_SECRET: z.string(),
  CLOUDINARY_CLOUD_NAME: z.string(),
  CLOUDINARY_URL: z.string(),
  PAYMENT_API_KEY: z.string(),
  REDIS_LABS_URI: z.string(),
});

export function validateENV(config: Record<string, unknown>) {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    const errorMessages = result.error.issues.map((err: any) => ({
      path: err.path,
      message: err.message,
    }));

    throw new Error(JSON.stringify(errorMessages));
  }

  return result.data;
}

export const envConfig = validateENV(process.env);
