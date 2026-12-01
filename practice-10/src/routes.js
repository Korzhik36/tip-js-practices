import {Router} from 'express';
import {HttpError,parseFilters,parsePositiveId} from './validation.js';
import {registerWriteRoutes} from './write-routes.js';
const asyncRoute=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res,next)).catch(next);
export function createApiRouter(store) {
  const router=Router();
  // GET — только чтение, не меняет состояние сервера.
  router.get('/health',asyncRoute((req,res)=>res.json({data:{status:'ok'}})));
  router.get('/categories',asyncRoute((req,res)=>{
    const categories=store.listCategories();res.json({data:categories,meta:{total:categories.length}});
  }));
  router.get('/tasks',asyncRoute((req,res)=>{
    const params=new URL(req.originalUrl,'http://localhost').searchParams;
    const filters=parseFilters(params);const tasks=store.listTasks(filters);
    res.json({data:tasks,meta:{total:tasks.length,filters}});
  }));
  router.get('/tasks/:id',asyncRoute((req,res)=>{
    const id=parsePositiveId(req.params.id), task=store.getTask(id);
    if(!task)throw new HttpError(404,'TASK_NOT_FOUND','Задача не найдена.',{id});
    res.json({data:task});
  }));
  registerWriteRoutes(router,store); // POST, PATCH, DELETE — отдельно
  router.post('/debug/reset',asyncRoute((req,res)=>res.json({data:{reset:true,total:store.reset()}})));
  for(const path of ['/health','/categories','/tasks','/tasks/:id','/debug/reset'])
    router.all(path,(req,res)=>res.status(405).set('Allow',path==='/tasks'?'GET, HEAD, POST, OPTIONS':path==='/tasks/:id'?'GET, HEAD, PATCH, DELETE, OPTIONS':path==='/debug/reset'?'POST, OPTIONS':'GET, HEAD, OPTIONS').json({error:{code:'METHOD_NOT_ALLOWED',message:'Метод не поддерживается.'}}));
  return router;
}
