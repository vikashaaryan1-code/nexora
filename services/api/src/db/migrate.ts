import fs from 'node:fs';
import path from 'node:path';
import { pgPool } from './pool.js';

async function runMigrations() {
  if (!pgPool) {
    console.error('Set DATABASE_URL before running db:migrate.');
    process.exit(1);
  }

  const rootDir = path.resolve(process.cwd(), '../..');
  const migrationFiles = [
    path.join(rootDir, 'database/migrations/001_initial_schema.sql'),
    path.join(rootDir, 'database/policies/002_rls_tenant_isolation.sql'),
  ];

  const client = await pgPool.connect();
  try {
    for (const filePath of migrationFiles) {
      const sql = fs.readFileSync(filePath, 'utf-8');
      console.log(`Applying ${path.basename(filePath)}...`);
      await client.query(sql);
    }
    console.log('Database migrations and RLS policies applied successfully.');
  } finally {
    client.release();
    await pgPool.end();
  }
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
