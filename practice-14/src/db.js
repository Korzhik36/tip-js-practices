import pg from 'pg';
export function createPool(databaseUrl){
  const pool=new pg.Pool({connectionString:databaseUrl,max:8,connectionTimeoutMillis:3000});
  pool.on('error',err=>console.error('Ошибка неиспользуемого соединения:',err.code||'unknown'));
  return pool;
}
