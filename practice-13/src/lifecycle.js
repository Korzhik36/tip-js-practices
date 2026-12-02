export function createShutdown({server,pool,logger,tracker,timeoutMs=10000}={}) {
  if (!server || !pool) throw new TypeError('server and pool required');
  let ongoing;
  return function shutdown(signal='SIGTERM') {
    if (ongoing) return ongoing;
    ongoing=(async()=>{
      tracker?.startDraining();
      const closingServer=new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
      let handle;
      const timeout=new Promise((_,reject)=>{handle=setTimeout(()=>reject(new Error('Shutdown timeout')),timeoutMs);});
      try {
        await Promise.race([Promise.all([closingServer,tracker?.waitForZero()??Promise.resolve()]),timeout]);
        await Promise.race([pool.end(),timeout]);
        logger?.info('shutdown_complete',{signal,activeRequests:tracker?.count??0});
      } catch(error){
        logger?.error('shutdown_failed',{signal,reason:error.message});
        throw error;
      } finally {clearTimeout(handle);}
    })();
    return ongoing;
  };
}
