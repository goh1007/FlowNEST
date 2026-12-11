import test from 'node:test';
import assert from 'node:assert/strict';
import {taskDropIndex,reorderBoardTasks} from './taskSort.js';
test('crossing a neighbour midpoint previews a swap and moving back restores the slot',()=>{
 const centers=[130,404,678];
 assert.equal(taskDropIndex(centers,0,403),0);
 assert.equal(taskDropIndex(centers,0,404),1);
 assert.equal(taskDropIndex(centers,0,700),2);
 assert.equal(taskDropIndex(centers,0,300),0);
 assert.equal(taskDropIndex(centers,2,403),1);
 assert.equal(taskDropIndex(centers,2,129),0);
});
test('saving a board order preserves other projects and all task data',()=>{
 const tasks=[{id:'a',notes:['keep']},{id:'other'},{id:'b'},{id:'c'}];
 const moved=reorderBoardTasks(tasks,['a','b','c'],0,2);
 assert.deepEqual(moved.map(t=>t.id),['b','other','c','a']);
 assert.equal(moved[3],tasks[0]);
 assert.deepEqual(reorderBoardTasks(moved,['b','c','a'],2,0),tasks);
});
