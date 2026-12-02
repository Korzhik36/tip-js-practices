import {Router} from 'express';
import {HttpError,parseFilters,parsePositiveId} from './validation.js';
import {registerWriteRoutes} from './write-routes.js';
const asyncRoute=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res,next)).catch(next);
export function createApiRouter(store,{enableDebugReset=false}={}){
  const router=Router();
  router.get('/health',asyncRoute(async(_req,res)=>{
    if(!await store.ping())throw new HttpError(503,'DATABASE_UNAVAILABLE','База недоступна.');
    res.json({data:{status:'ok',database:'connected'}});
  }));
  router.get('/categories',asyncRoute(async(_req,res)=>{
    const a=await store.listCategories();res.json({data:a,meta:{total:a.length}});
  }));
  router.get('/tasks',asyncRoute(async(req,res)=>{
    const filters=parseFilters(new URL(req.originalUrl,'http://localhost').searchParams);
    const tasks=await store.listTasks(filters);res.json({data:tasks,meta:{total:tasks.length,filters}});
  }));
  router.get('/tasks/:id',asyncRoute(async(req,res)=>{
    const id=parsePositiveId(req.params.id),task=await store.getTask(id);
    if(!task)throw new HttpError(404,'TASK_NOT_FOUND','Задача не найдена.',{id});
    res.json({data:task});
  }));
  registerWriteRoutes(router,store);
  if(enableDebugReset)router.post('/debug/reset',asyncRoute(async(req,res)=>{
    const total=await store.reset();res.json({data:{reset:true,total}});
  }));
  return router;
}
