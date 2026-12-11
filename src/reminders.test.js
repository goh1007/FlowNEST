import test from 'node:test';
import assert from 'node:assert/strict';
import {reminderAt} from './reminders.js';

test('default Task reminder is 9 AM on its due date',()=>{
  const result=reminderAt({dueDate:'2026-11-07',steps:[]},new Date(2026,10,6,12).getTime());
  assert.equal(result.state,'scheduled');
  assert.equal(result.at,new Date(2026,10,7,9).getTime());
});

test('today after 9 AM does not silently schedule a past reminder',()=>{
  const result=reminderAt({dueDate:'2026-11-06',steps:[]},new Date(2026,10,6,10).getTime());
  assert.equal(result.state,'passed');
  assert.equal(result.at,null);
});

test('custom reminder and completed Task',()=>{
  const task={dueDate:'2026-11-07',reminderTime:'2026-11-06T14:30',steps:[{done:false}]};
  assert.equal(reminderAt(task,new Date(2026,10,6,12).getTime()).at,new Date(2026,10,6,14,30).getTime());
  assert.equal(reminderAt({...task,steps:[{done:true}]},Date.now()).state,'none');
  assert.equal(reminderAt({...task,dueDate:null},Date.now()).state,'none');
});

test('Project due reminders share the Task schedule and stop when the Project is complete',()=>{
  const project={dueDate:'2026-11-07',reminderTime:null,completed:false};
  assert.equal(reminderAt(project,new Date(2026,10,6,12).getTime()).at,new Date(2026,10,7,9).getTime());
  assert.equal(reminderAt({...project,completed:true},new Date(2026,10,6,12).getTime()).state,'none');
});
