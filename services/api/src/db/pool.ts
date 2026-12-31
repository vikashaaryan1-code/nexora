import { Pool, PoolClient } from 'pg';

const connectionString = process.env.DATABASE_URL;

export const pgPool = connectionString
  ? new Pool({ connectionString })
  : null;

/**
 * Executes a callback inside a transaction with PostgreSQL RLS tenant context set.
 * Ensures Row-Level Security policies enforce tenant_id isolation at the DB layer.
 */
export async function withTenantTransaction<T>(
  tenantId: string,
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  if (!pgPool) {
    throw new Error('DATABASE_URL is not configured; PostgreSQL pool unavailable.');
  }

  const client = await pgPool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SELECT set_config('app.current_tenant_id', $1, true)`, [tenantId]);
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
