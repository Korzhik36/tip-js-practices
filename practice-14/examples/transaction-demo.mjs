import {withTransaction} from '../src/transaction.js';
const statements=[];
const pool={connect:async()=>({
  query:async sql=>{statements.push(sql);if(sql==='INSERT INVALID')throw Error('23514 CHECK constraint (intentional test failure)');},
  release:()=>statements.push('RELEASE')
})};
try{await withTransaction(pool,async client=>{
  await client.query('INSERT FIRST');await client.query('INSERT INVALID');
});}catch(error){console.log('Expected error:',error.message);}
console.log('scriptedPool log (not a real PostgreSQL run):');
console.log(statements.join(' -> '));
if(statements.join('|')!=='BEGIN|INSERT FIRST|INSERT INVALID|ROLLBACK|RELEASE')process.exitCode=1;
