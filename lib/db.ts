import { neon, NeonQueryFunction } from '@neondatabase/serverless';

let _sql: NeonQueryFunction<false, false> | null = null;

function getDb(): NeonQueryFunction<false, false> {
  if (!_sql) _sql = neon(process.env.DATABASE_URL!);
  return _sql;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sql = (query: string, params?: any[]) => getDb()(query, params);
export default sql;
