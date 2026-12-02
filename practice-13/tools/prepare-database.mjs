import {readFile} from 'node:fs/promises';
import pg from 'pg';
const url=process.env.DATABASE_URL;
if(!url)throw Error('DATABASE_URL is required. Use a disposable test database.');
const pool=new pg.Pool({connectionString:url});
try{for(const file of ['sql/01_schema.sql','sql/02_seed.sql']){
  const sql=await readFile(file,'utf8');await pool.query(sql);
}console.log('Schema and seed prepared');}
finally{await pool.end();}
