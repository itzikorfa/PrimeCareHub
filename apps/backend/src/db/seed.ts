import 'reflect-metadata';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { users } from './schema';
import { eq } from 'drizzle-orm';

dotenv.config();

async function seed() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);

  const email = process.env.ADMIN_SEED_EMAIL ?? 'admin@primecarehuib.local';
  const password = process.env.ADMIN_SEED_PASSWORD ?? 'Admin1234!';
  const passwordHash = await bcrypt.hash(password, 12);

  await db
    .insert(users)
    .values({ email, passwordHash, role: 'admin' })
    .onConflictDoUpdate({
      target: users.email,
      set: { passwordHash, role: 'admin', updatedAt: new Date() },
    });

  console.log(`Admin user upserted: ${email}`);
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
