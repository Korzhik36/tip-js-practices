import express from 'express';
import {apiRouter} from './routes.js';
import {HttpError} from './validation.js';
export function createApp(){
  const app=express();app.disable('x-powered-by');
  app.use((_req,res,next)=>{res.set('Access-Control-Allow-Origin','*');
    res.set('Access-Control-Allow-Headers','Accept, Content-Type');
    res.set('Access-Control-Allow-Methods','GET, HEAD, POST, OPTIONS');
    res.set('Cache-Control','no-store');next();});
  app.options(/.*/,(_req,res)=>res.sendStatus(204));
  app.use(express.json({limit:'16kb',strict:true}));
  app.use('/api',apiRouter);
  app.use((_req,_res,next)=>next(new HttpError(404,'NOT_FOUND','Неизвестный маршрут.')));
  app.use((err,_req,res,_next)=>{
    const status=err.status||err.statusCode||500;
    const code=err.code||((status===400)?'INVALID_JSON':'INTERNAL_ERROR');
    if(status>=500)console.error(err);
    const error={code,message:status>=500?'Внутренняя ошибка сервера.':err.message};
    if(err.details)error.details=err.details;
    res.status(status).json({error});
  });
  return app;
}
