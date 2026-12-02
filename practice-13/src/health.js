import {Router} from 'express';
export function createHealthRouter({store,releaseVersion='1.0.0',tracker}={}) {
  const router=Router();
  router.get('/live',(_req,res)=>res.status(200).json({status:'ok'}));
  router.get('/ready',async(_req,res)=>{
    if(tracker?.draining)return res.status(503).json({status:'not_ready',version:releaseVersion});
    try {
      const ok=await store.ping();
      if(!ok)throw new Error('Unavailable');
      return res.status(200).json({status:'ready',version:releaseVersion});
    } catch {return res.status(503).json({status:'not_ready',version:releaseVersion});}
  });
  return router;
}
