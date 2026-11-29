import 'dotenv/config';
import { z } from 'zod';

export function parseCorsOrigins(rawOrigin: string): string[] {
  return rawOrigin
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter((origin) => origin.length > 0);
}

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z
    .string()
    .min(1)
    .default('http://localhost:5173')
    .refine((value) => parseCorsOrigins(value).length > 0, {
      message: 'CORS_ORIGIN debe contener al menos un origen válido',
    }),
});

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error(`Variables de entorno inválidas: ${z.prettifyError(result.error)}`);
    throw new Error('Variables de entorno inválidas');
  }

  return result.data;
}

export const env: Env = parseEnv();
