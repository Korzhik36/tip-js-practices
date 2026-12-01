import express from 'express';
import {createMemoryStore} from './store.js';
import {createApiRouter} from './routes.js';
import {HttpError} from './validation.js';
export function createApp(store=createMemoryStore()) {
  const app=express();app.disable('x-powered-by');
  app.use((req,res,next)=>{
    res.set({'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Accept, Content-Type',
      'Access-Control-Allow-Methods':'GET, HEAD, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Expose-Headers':'Location','Cache-Control':'no-store'});next();
  });
  app.options(/.*/,(req,res)=>res.status(204).end());
  app.use('/api',createApiRouter(store));
  app.use((req,res)=>res.status(404).json({error:{code:'NOT_FOUND',message:'Маршрут не найден.'}}));
  app.use((err,req,res,next)=>{
    if(err instanceof SyntaxError || err.type==='entity.parse.failed' || err.type==='entity.verify.failed')
      err=new HttpError(400,'INVALID_JSON','Поврежденный JSON.');
    else if(err.type==='entity.too.large')err=new HttpError(413,'PAYLOAD_TOO_LARGE','Слишком большой запрос.');
    else if(err.type==='encoding.unsupported' || err.type==='charset.unsupported')
      err=new HttpError(415,'UNSUPPORTED_MEDIA_TYPE','Неподдерживаемая кодировка.');
    const status=err.status||500;
    if(status>=500) console.error(err);
    res.status(status).json({error:{code:err.code||'INTERNAL_ERROR',message:status>=500?'Внутренняя ошибка.':err.message,
      ...(err.details?{details:err.details}:{})}});
  });
  return app;
}
