
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});

export interface AppConfig {
  port: number;
  nodeEnv: string;
  corsOrigin: string[];
  databaseUrl: string;
}

function parseOrigins(raw: string | undefined): string[] {
  if (!raw || raw.trim() === '') {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }

  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const parsedPort = Number.parseInt(process.env.PORT ?? '4000', 10);
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing from backend/.env');
}

export const env: AppConfig = {
  port: Number.isNaN(parsedPort) ? 4000 : parsedPort,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  corsOrigin: parseOrigins(process.env.CORS_ORIGIN),
  databaseUrl,
};
