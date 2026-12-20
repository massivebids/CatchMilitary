import { Pool } from 'pg';
import { env } from './env';

export const db = new Pool({
  connectionString: env.databaseUrl,
  max: 3,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});