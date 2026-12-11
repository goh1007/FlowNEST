import test from 'node:test';
import assert from 'node:assert/strict';
import {browseRecovery} from './recoveryBrowse.js';

test('Recovery search spans projects, tasks and saved context, ordered by latest activity',()=>{
  const projects=[{id:'p1',name:'毕业设计'},{id:'p2',name:'课程作业'}];
  const tasks=[
    {id:'t1',project:'p1',title:'文献综述',next:'比较两篇论文',steps:[{title:'查资料',done:true}],notes:[{text:'Rule 的论文',date:20}],resources:[{title:'paper.pdf',note:'看第 3 页的方法'}],updatedAt:5},
    {id:'t2',project:'p2',title:'研究汇报',next:'做幻灯片',steps:[],notes:[],resources:[],updatedAt:10}
  ];
  const sessions=[{task:'t1',status:'saved',date:30,summary:'写了第一段'}];
  assert.deepEqual(browseRecovery(projects,tasks,sessions,'').map(item=>item.task.id),['t1','t2']);
  assert.deepEqual(browseRecovery(projects,tasks,sessions,'Rule').map(item=>item.task.id),['t1']);
  assert.deepEqual(browseRecovery(projects,tasks,sessions,'第 3 页').map(item=>item.task.id),['t1']);
  const withStop=[{...tasks[0],stopPoint:{text:'回到第 8 页',date:40}},tasks[1]];
  assert.deepEqual(browseRecovery(projects,withStop,sessions,'第 8 页').map(item=>item.task.id),['t1']);
  assert.equal(browseRecovery(projects,withStop,sessions,'')[0].notesCount,1);
  assert.deepEqual(browseRecovery(projects,tasks,sessions,'', 'p2').map(item=>item.task.id),['t2']);
  assert.equal(browseRecovery(projects,tasks,sessions,'')[0].last.summary,'写了第一段');
});
