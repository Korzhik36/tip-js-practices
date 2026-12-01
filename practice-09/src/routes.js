import {Router} from 'express';
import {HttpError} from './validation.js';
import {getHealth,listCategories,getTasks,getTaskById,createTask} from './task-service.js';
export const apiRouter=Router();
const asyncRoute=handler=>(req,res,next)=>Promise.resolve().then(()=>handler(req,res)).catch(next);
apiRouter.get('/health',asyncRoute((req,res)=>res.status(200).json(getHealth())));
apiRouter.get('/categories',asyncRoute((req,res)=>res.status(200).json(listCategories())));
// Чтение query-параметров из исходного URL сохраняет повторяющиеся значения.
apiRouter.get('/tasks',asyncRoute((req,res)=>{
  const query=new URL(req.originalUrl,'http://localhost').searchParams;
  return res.status(200).json(getTasks(query));
}));
apiRouter.get('/tasks/:id',asyncRoute((req,res)=>res.status(200).json(getTaskById(req.params.id))));
// Дополнение для КР3: валидация POST и понятный JSON при неверном title.
apiRouter.post('/tasks',asyncRoute((req,res)=>{
  const result=createTask(req.body);
  return res.status(201).location(`/api/tasks/${result.data.id}`).json(result);
}));
apiRouter.all('/tasks',(_req,res,next)=>next(new HttpError(405,'METHOD_NOT_ALLOWED','Метод для списка задач не поддерживается.')));
apiRouter.all('/tasks/:id',(_req,res,next)=>next(new HttpError(405,'METHOD_NOT_ALLOWED','Метод для задачи не поддерживается.')));
