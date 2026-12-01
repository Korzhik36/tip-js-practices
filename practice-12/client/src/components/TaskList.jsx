import React from 'react';
const h=React.createElement;
export function TaskList({tasks, categories, onToggle, onEdit, onDelete, disabled=false}) {
  const names=new Map(categories.map(category=>[category.id,category.name]));
  if (!tasks.length) return h('p',{className:'empty',role:'status'},'Список задач пуст');
  return h('ul',{className:'task-list','aria-label':'Список задач'},tasks.map(task=>
    h('li',{className:`task-card${task.completed?' completed':''}`,'data-task-id':String(task.id),key:task.id},
      h('div',null,
        h('div',{className:'task-title'},task.title),
        h('div',{className:'meta'},
          h('span',{className:`pill ${task.priority}`},task.priority),
          h('span',{className:'pill'},names.get(task.categoryId)||'Без категории'),
          ' №'+task.id+' · '+(task.completed?'Завершена':'В работе'))),
      h('div',{className:'actions'},
        h('button',{className:'btn small',disabled,'data-action':'toggle',onClick:()=>onToggle(task)},task.completed?'Вернуть':'Завершить'),
        h('button',{className:'btn small',disabled,'data-action':'edit',onClick:()=>onEdit(task)},'Изменить'),
        h('button',{className:'btn small danger',disabled,'data-action':'delete',onClick:()=>onDelete(task)},'Удалить')))));
}
