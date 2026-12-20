import { db } from './config/db';

async function testConnection() {
  try {
    const result = await db.query(
      'SELECT NOW() AS database_time'
    );

    console.log('Neon connected successfully!');
    console.log('Database time:', result.rows[0].database_time);

  } catch (error) {
    console.error('Database connection failed:', error);
    process.exitCode = 1;

  } finally {
    await db.end();
  }
}

void testConnection();