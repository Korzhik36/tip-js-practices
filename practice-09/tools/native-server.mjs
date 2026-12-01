import http from 'node:http';
import {getHealth,listCategories,getTasks,getTaskById,createTask} from '../src/task-service.js';
const port=Number(process.env.PORT||5505);
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const headers={'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Methods':'GET, HEAD, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type',
    'Cache-Control':'no-store'};
  let status=200,payload;
  try{
    if(req.method==='OPTIONS'){res.writeHead(204,headers);res.end();return;}
    if(req.method==='GET'&&url.pathname==='/api/health')payload=getHealth();
    else if(req.method==='GET'&&url.pathname==='/api/categories')payload=listCategories();
    else if(req.method==='GET'&&url.pathname==='/api/tasks')payload=getTasks(url.searchParams);
    else if(req.method==='GET'&&/^\/api\/tasks\/[^/]+$/.test(url.pathname))payload=getTaskById(url.pathname.split('/')[3]);
    else if(req.method==='POST'&&url.pathname==='/api/tasks'){
      let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>16384)throw Object.assign(new Error('Слишком большой JSON.'),{status:413,code:'PAYLOAD_TOO_LARGE'});}
      let json;try{json=JSON.parse(raw);}catch{throw Object.assign(new Error('Неверный JSON.'),{status:400,code:'INVALID_JSON'});}
      payload=createTask(json);status=201;headers.Location=`/api/tasks/${payload.data.id}`;
    }else{throw Object.assign(new Error('Неизвестный маршрут.'),{status:404,code:'NOT_FOUND'});}
  }catch(error){status=error.status||500;payload={error:{code:error.code||'INTERNAL_ERROR',message:error.message}};
    if(error.details)payload.error.details=error.details;}
  const text=JSON.stringify(payload,null,2);headers['Content-Length']=Buffer.byteLength(text);
  res.writeHead(status,headers);res.end(req.method==='HEAD'?'':text);
});
server.listen(port,'127.0.0.1',()=>console.log(`ПР9 проверочный HTTP-сервер: http://127.0.0.1:${port}/api/health`));
