import {loadConfig} from './config.js';
import {createPool} from './db.js';
import {createPostgresStore} from './store.js';
import {createApp} from './app.js';
const config=loadConfig();const pool=createPool(config.databaseUrl);
const store=createPostgresStore(pool);
try{if(!await store.ping())throw new Error('SELECT 1 вернул неверный ответ.');}
catch(e){console.error('Нет подключения к базе:',e.code||e.message);await pool.end();process.exit(1);}
const server=createApp(store,{enableDebugReset:config.enableDebugReset}).listen(config.port,'127.0.0.1',()=>{
  console.log(`ПР12 PostgreSQL API: http://127.0.0.1:${config.port}/api/tasks`);
});
async function shutdown(){server.close(async()=>{await pool.end();process.exit(0);});}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
