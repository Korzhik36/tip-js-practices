import express from 'express';
import {createApiRouter} from './routes.js';
import {createHealthRouter} from './health.js';
import {requestLogger,createLogger} from './logger.js';
import {HttpError} from './validation.js';
export function createApp(store,{enableDebugReset=false,releaseVersion='1.0.0',logger=createLogger(),tracker}={}){
  const app=express();app.disable('x-powered-by');
  app.use(requestLogger({logger,tracker}));
  app.use((_req,res,next)=>{res.set({'Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Headers':'Accept, Content-Type',
    'Access-Control-Allow-Methods':'GET, HEAD, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Expose-Headers':'Location, X-Request-Id', 'Cache-Control':'no-store'});next();});
  app.options(/.*/,(_req,res)=>res.status(204).end());
  app.use('/health',createHealthRouter({store,releaseVersion,tracker}));
  app.get('/api/health',async(_req,res)=>{
    try{if(!await store.ping())throw new Error('not ready');
      res.json({status:'ok',uptimeSeconds:Math.round(process.uptime()),memory:process.memoryUsage().rss,version:releaseVersion});
    }catch{res.status(503).json({status:'not_ready',version:releaseVersion});}
  });
  app.use('/api',createApiRouter(store,{enableDebugReset}));
  app.use((_req,res)=>res.status(404).json({error:{code:'NOT_FOUND',message:'Маршрут не найден.'}}));
  app.use((err,_req,res,_next)=>{
    if(err instanceof SyntaxError||err.type==='entity.parse.failed')err=new HttpError(400,'INVALID_JSON','Повреждён JSON.');
    else if(err.type==='entity.too.large')err=new HttpError(413,'PAYLOAD_TOO_LARGE','Слишком большой JSON.');
    else if(err.type==='encoding.unsupported')err=new HttpError(415,'UNSUPPORTED_MEDIA_TYPE','Неподдерживаемая кодировка.');
    else if(['23503','23502','23514','22001'].includes(err.code))err=new HttpError(400,'VALIDATION_ERROR','Данные нарушают ограничения базы.');
    else if(err.code?.startsWith('08')||err.code==='57P01')err=new HttpError(503,'DATABASE_UNAVAILABLE','База временно недоступна.');
    const status=err.status||500;
    if(status>=500)logger.error('request_error',{code:err.code||'INTERNAL_ERROR'});
    res.status(status).json({error:{code:status>=500?(status===503?'DATABASE_UNAVAILABLE':'INTERNAL_ERROR'):err.code,
      message:status>=500?'Сервис временно недоступен.':err.message,
      ...(err.details?{details:err.details}:{})}});
  });return app;
}
