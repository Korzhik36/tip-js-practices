import express from 'express';
import {createApiRouter} from './routes.js';
import {HttpError} from './validation.js';
export function createApp(store,{enableDebugReset=false}={}){
  const app=express();app.disable('x-powered-by');
  app.use((req,res,next)=>{res.set({'Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Headers':'Accept, Content-Type',
    'Access-Control-Allow-Methods':'GET, HEAD, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Expose-Headers':'Location','Cache-Control':'no-store'});next();});
  app.options(/.*/,(req,res)=>res.status(204).end());
  app.use('/api',createApiRouter(store,{enableDebugReset}));
  app.use((req,res)=>res.status(404).json({error:{code:'NOT_FOUND',message:'Маршрут не найден.'}}));
  app.use((err,req,res,next)=>{
    if(err instanceof SyntaxError||err.type==='entity.parse.failed')err=new HttpError(400,'INVALID_JSON','Повреждён JSON.');
    else if(err.type==='entity.too.large')err=new HttpError(413,'PAYLOAD_TOO_LARGE','Слишком большой JSON.');
    else if(err.type==='encoding.unsupported')err=new HttpError(415,'UNSUPPORTED_MEDIA_TYPE','Неподдерживаемая кодировка.');
    else if(['23503','23502','23514','22001'].includes(err.code))err=new HttpError(400,'VALIDATION_ERROR','Данные нарушают ограничения базы.',{categoryId:'Проверьте обязательные поля, категорию и ограничения.'});
    else if(err.code?.startsWith('08')||err.code==='57P01')err=new HttpError(503,'DATABASE_UNAVAILABLE','База временно недоступна.');
    const status=err.status||500;
    if(status>=500)console.error('Ошибка сервера:',err.code||'unknown');
    res.status(status).json({error:{code:err.code||'INTERNAL_ERROR',message:status>=500?'Внутренняя ошибка.':err.message,
      ...(err.details?{details:err.details}:{})}});
  });return app;
}
