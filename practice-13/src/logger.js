import {randomUUID} from 'node:crypto';
import {performance} from 'node:perf_hooks';
const levels = {debug:10, info:20, warn:30, error:40};
const secrets = new Set(['password','authorization','cookie','connectionstring']);
export function redact(value, depth=0) {
  if (depth > 12) return '[REDACTED_DEPTH]';
  if (Array.isArray(value)) return value.map(v => redact(v,depth+1));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(
    ([key,v]) => [key,secrets.has(key.toLowerCase())?'[REDACTED]':redact(v,depth+1)]));
  return value;
}
export function createLogger({level='info',output=process.stdout,clock=()=>new Date()}={}) {
  if (!(level in levels)) throw new Error('Invalid log level');
  function log(eventLevel,event,fields={}) {
    if (!(eventLevel in levels)) throw new Error('Invalid event level');
    if (levels[eventLevel] < levels[level]) return;
    const timestamp=clock();
    output.write(JSON.stringify(redact({timestamp:timestamp instanceof Date?timestamp.toISOString():String(timestamp),
      level:eventLevel,event,...fields}))+'\n');
  }
  return {log,debug:(event,data)=>log('debug',event,data),info:(event,data)=>log('info',event,data),
    warn:(event,data)=>log('warn',event,data),error:(event,data)=>log('error',event,data)};
}
export function requestLogger({logger,createRequestId=randomUUID,clock=()=>performance.now(),tracker}={}) {
  if (!logger) throw new TypeError('logger required');
  return (req,res,next) => {
    const id=createRequestId(); const started=clock();
    if(tracker && !tracker.enter()){
      res.statusCode=503;res.setHeader('Content-Type','application/json');
      res.end(JSON.stringify({error:{code:'SHUTTING_DOWN',message:'Service is stopping'}}));
      return;
    }
    res.setHeader('X-Request-Id',id);
    res.on('finish',()=>{
      tracker?.leave();
      logger.info('http_request',{requestId:id,method:req.method,path:req.path,status:res.statusCode,
        durationMs:Math.max(0,Math.round((clock()-started)*100)/100)});
    });
    res.on('close',()=>{if (!res.writableFinished) tracker?.leave();});
    next();
  };
}
