import { AGENTS_55 } from '../data/agents55.js';
import { pgPool } from './pool.js';

async function seedDatabase() {
  if (!pgPool) {
    console.error('Set DATABASE_URL before running db:seed.');
    process.exit(1);
  }

  const client = await pgPool.connect();
  try {
    await client.query('BEGIN');

    // Seed default agency organization
    const orgId = '00000000-0000-4000-8000-000000000001';
    await client.query(
      `INSERT INTO organizations (id, name, slug, default_currency)
       VALUES ($1, 'Global Agency OS', 'global-agency-os', 'USD')
       ON CONFLICT (slug) DO NOTHING`,
      [orgId]
    );

    // Seed all 55 agents
    for (const agent of AGENTS_55) {
      await client.query(
        `INSERT INTO agents (id, tenant_id, name, department, version, status, configuration)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, configuration = EXCLUDED.configuration`,
        [
          agent.id,
          orgId,
          agent.name,
          agent.department,
          agent.version,
          agent.status,
          JSON.stringify(agent),
        ]
      );
    }

    await client.query('COMMIT');
    console.log(`Seeded organization and ${AGENTS_55.length} AI agents.`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pgPool.end();
  }
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
