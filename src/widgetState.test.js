import test from 'node:test';
import assert from 'node:assert/strict';
import {widgetTask,widgetSteps} from './widgetState.js';

const data={projects:[{id:'p'}],tasks:[{id:'a',project:'p',updatedAt:10,steps:[{id:'a1',done:true},{id:'a2',done:false}]},{id:'b',project:'p',updatedAt:20,steps:[]}]};

test('widget remembers selected Task and otherwise uses a stable first Task',()=>{
  assert.equal(widgetTask(data,'a').id,'a');
  assert.equal(widgetTask(data,'missing').id,'a');
});

test('widget shows unfinished Steps before completed Steps',()=>{
  assert.deepEqual(widgetSteps(data.tasks[0]).map(step=>step.id),['a2','a1']);
});

test('main-window task updates do not change the widget fallback selection',()=>{
 const updated={...data,tasks:data.tasks.map(t=>({...t,updatedAt:t.id==='b'?999:10}))};
 assert.equal(widgetTask(updated,null).id,'a');
 assert.equal(widgetTask(updated,'a').id,'a');
 assert.equal(widgetTask({tasks:[]},null),null);
});
