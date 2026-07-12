import dotenv from 'dotenv';

dotenv.config();

const parsePort = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);

  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }

  return fallback;
};

export const appConfig = {
  environment: process.env.NODE_ENV ?? 'development',
  host: process.env.HOST ?? '0.0.0.0',
  port: parsePort(process.env.PORT, 8000),
  apiPrefix: process.env.API_PREFIX ?? '/api/v1',
  database_url: process.env.DATABASE_URL ?? "",
  redisUrl: process.env.REDIS_URL ?? "",
  clerkSecretKey: process.env.CLERK_SECRET_KEY ?? "",
  redisKeySecret: process.env.REDIS_KEY_SECRET ?? "",
} as const;

export const VERSION = "v1";
export const REDIS_HARD_TTL = 10 * 60;
export const LRU_SOFT_TTL_MS = 5 * 60 * 1000;
export const LAST_USED_DEBOUNCE_SEC = 60;
export const LAST_USED_HASH = `vmx:api_key:last_used:${VERSION}`;

export type CachedKey = {
  userId: string;
  apiKeyDigest: string;
  expiresAt: number;
};
