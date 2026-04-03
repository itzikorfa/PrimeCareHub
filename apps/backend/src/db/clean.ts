/**
 * db:clean — wipes all user data, keeps schema and enums intact.
 * Run with: pnpm --filter backend db:clean
 */
import 'reflect-metadata';
import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve(__dirname, '../../.env') });

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { sql } from 'drizzle-orm';

async function clean() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);

  console.log('Cleaning all test data…');

  await db.execute(sql`
    TRUNCATE
      reminders,
      password_reset_tokens,
      schedules,
      global_submissions,
      global_medications,
      medications,
      users
    RESTART IDENTITY CASCADE
  `);

  console.log('Done — all tables cleared.');
  await pool.end();
}

clean().catch((e) => {
  console.error(e);
  process.exit(1);
});
