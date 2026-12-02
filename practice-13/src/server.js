import {readConfig} from './config.js';
import {createPool} from './db.js';
import {createPostgresStore} from './store.js';
import {createApp} from './app.js';
import {createLogger} from './logger.js';
import {createShutdown} from './lifecycle.js';
import {createActiveRequestTracker} from './active-requests.js';
const config=readConfig(process.env);
const logger=createLogger({level:config.logLevel});
const pool=createPool(config.connectionString);
const store=createPostgresStore(pool);
const tracker=createActiveRequestTracker();
try {
  if(!await store.ping())throw Error('Database unavailable');
  const app=createApp(store,{enableDebugReset:config.enableDebugReset,logger,tracker,releaseVersion:config.releaseVersion});
  const server=app.listen(config.port,config.host,()=>logger.info('server_listening',
    {host:config.host,port:config.port,version:config.releaseVersion}));
  const shutdown=createShutdown({server,pool,logger,tracker});
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>shutdown(signal).catch(()=>{process.exitCode=1;}));
} catch(err) {
  logger.error('startup_failed',{code:err.code??'UNAVAILABLE'});
  await pool.end();process.exitCode=1;
}
