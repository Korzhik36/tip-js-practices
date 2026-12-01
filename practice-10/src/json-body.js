import express from 'express';
// Разбираем JSON только у POST/PATCH задачи; GET, DELETE и reset не требуют тела.
export const parseJsonBody=express.json({limit:'16kb',strict:false,inflate:false,type:'application/json'});
