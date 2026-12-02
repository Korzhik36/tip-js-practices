import express from 'express';
import {HttpError} from './validation.js';
const parser=express.json({limit:'64kb',strict:true});
export function parseJsonBody(req,res,next){
  const contentType=req.headers['content-type']??'';
  if (!/^application\/json(?:\s*;|\s*$)/i.test(contentType))return next(new HttpError(415,'UNSUPPORTED_MEDIA_TYPE','Требуется application/json.'));
  parser(req,res,err=>{
    if(err)return next(err);
    if(req.body===undefined)return next(new HttpError(400,'INVALID_JSON','Требуется JSON-тело.'));
    next();
  });
}
