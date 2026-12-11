import test from 'node:test';
import assert from 'node:assert/strict';
import {seed, normalize, taskStatus, projectDone, elapsed, endFocus, saveSession, relinkSession, repositionProject, deleteProject, restoreItem, deleteTask, deleteStep, moveStep, relinkNote, changeResource, removeResource,saveStopPoint,currentStopPoint,permanentDelete,sessionLink} from './model.js';

test('saving another stop point replaces the previous one without creating notes',()=>{
  const data=normalize(seed());
  const originalNotes=data.tasks[0].notes;
  const first=saveStopPoint(data,'t1','Read page 8', 'r1',100);
  assert.equal(currentStopPoint(first.tasks[0]).text,'Read page 8');
  const second=saveStopPoint(first,'t1','Compare the findings',null,200);
  assert.equal(currentStopPoint(second.tasks[0]).text,'Compare the findings');
  assert.equal(currentStopPoint(second.tasks[0]).date,200);
  assert.deepEqual(second.tasks[0].notes,originalNotes);
  assert.equal(second.tasks[0].notes.some(note=>note.text==='Read page 8'),false);
});

test('legacy current stop point migrates out of notes, including trashed tasks',()=>{
  const data=seed();
  const legacy={id:'old-stop',text:'Read page 8',date:100,resourceId:'r1',stopPoint:true};
  data.tasks[0].notes.push(legacy);
  data.trash=[{id:'deleted',kind:'task',task:{...data.tasks[0],id:'deleted-task'},sessions:[]}];
  const next=normalize(data);
  assert.equal(currentStopPoint(next.tasks[0]).text,'Read page 8');
  assert.equal(next.tasks[0].notes.some(note=>note.id==='old-stop'),false);
  assert.equal(next.tasks[0].notes.some(note=>note.id==='n1'),true);
  assert.equal(currentStopPoint(next.trash[0].task).text,'Read page 8');
  assert.equal(next.trash[0].task.notes.some(note=>note.id==='old-stop'),false);
});

test('moving a Step takes its note, resources and focus records to the destination Task',()=>{
  const data=normalize(seed());
  const source=data.tasks.find(task=>task.id==='t1');
  source.steps.find(step=>step.id==='s1').note='读第 3 页';
  source.notes.push({id:'linked-note',step:'s1',text:'旧笔记',date:1});
  source.resources.push({id:'linked-file',step:'s1',title:'paper.pdf'});
  data.sessions.push({id:'linked-focus',task:'t1',step:'s1',status:'saved',summary:'读论文'});
  const next=moveStep(data,'t1','s1','t2',20);
  assert.equal(next.tasks.find(task=>task.id==='t1').steps.some(step=>step.id==='s1'),false);
  const destination=next.tasks.find(task=>task.id==='t2');
  assert.equal(destination.steps.find(step=>step.id==='s1').note,'读第 3 页');
  assert.equal(destination.notes.find(note=>note.id==='linked-note').step,'s1');
  assert.equal(destination.resources.find(resource=>resource.id==='linked-file').step,'s1');
  assert.equal(next.sessions.find(session=>session.id==='linked-focus').task,'t2');
});

test('a Task note can be relinked to a Step only when that Step has no note',()=>{
  const data=normalize(seed());
  const linked=relinkNote(data,'t1','n1','t1','s1',20);
  const task=linked.tasks.find(item=>item.id==='t1');
  assert.equal(task.steps.find(step=>step.id==='s1').note,data.tasks[0].notes[0].text);
  assert.equal(task.notes.some(note=>note.id==='n1'),false);
  task.steps.find(step=>step.id==='s2').note='已有笔记';
  assert.equal(relinkNote(linked,'t1','s1','t1','s2',21),linked);
  const back=relinkNote(linked,'t1','s1','t2',null,22);
  assert.equal(back.tasks.find(item=>item.id==='t1').steps.find(step=>step.id==='s1').note,'');
  assert.equal(back.tasks.find(item=>item.id==='t2').notes[0].text,data.tasks[0].notes[0].text);
});

test('deleting a Step recycles its resources and preserves focus identity',()=>{
  const data=normalize(seed());
  const task=data.tasks.find(t=>t.id==='t1');
  task.steps.find(step=>step.id==='s1').note='摘录这篇论文的结论';
  task.notes.push({id:'n2',step:'s1',text:'还有一个疑问',date:10});
  task.resources.push({id:'r2',step:'s1',title:'paper.pdf'});
  data.sessions.push({id:'ss2',task:'t1',step:'s1',status:'saved',summary:'读完论文'});
  data.active={task:'t1',step:'s1',started:0,accumulated:0,paused:true};
  const next=deleteStep(data,'t1','s1',20);
  const changed=next.tasks.find(t=>t.id==='t1');
  assert.equal(changed.steps.some(step=>step.id==='s1'),false);
  assert.equal(changed.notes.some(note=>note.text==='摘录这篇论文的结论'),false);
  assert.equal(changed.notes.some(note=>note.id==='n2'),false);
  assert.equal(changed.notes.some(note=>note.id==='n1'),true);
  assert.equal(changed.resources.some(resource=>resource.id==='r2'),false);
  assert.equal(next.sessions.find(session=>session.id==='ss2').step,'s1');
  assert.equal(next.sessions.find(session=>session.id==='ss2').stepTitle,task.steps[0].title);
  assert.equal(next.active.step,'s1');
  assert.equal(next.trash[0].kind,'step');
  assert.equal(next.trash[0].step.title,'Find key papers on task recovery');
  assert.equal(next.trash[0].step.note,'摘录这篇论文的结论');
  assert.equal(next.trash[0].notes[0].id,'n2');
  const reloaded=normalize(JSON.parse(JSON.stringify(next)));
  const restored=restoreItem(reloaded,reloaded.trash[0].id);
  const recovered=restored.tasks.find(t=>t.id==='t1');
  assert.equal(recovered.steps.some(step=>step.id==='s1'),true);
  assert.equal(recovered.notes.some(note=>note.id==='n2'),true);
  assert.equal(restored.trash.length,0);
});

test('a deleted step stays in Trash until its parent task is restored',()=>{
  const data=normalize(seed());
  const deleted=deleteStep(data,'t1','s1',20);
  const withoutTask=deleteTask(deleted,'t1',null,30);
  assert.equal(restoreItem(withoutTask,deleted.trash[0].id),withoutTask);
  const parentRestored=restoreItem(withoutTask,withoutTask.trash[0].id);
  const stepRestored=restoreItem(parentRestored,deleted.trash[0].id);
  assert.equal(stepRestored.tasks.find(t=>t.id==='t1').steps.some(s=>s.id==='s1'),true);
});

test('a resource note can be edited and one resource removed without changing the others',()=>{
  const data=normalize(seed());
  data.tasks[0].resources.push({id:'r2',title:'paper.pdf',fileId:'f2',filename:'paper.pdf'});
  const edited=changeResource(data,'t1','r2',{note:'看第 3 页的方法'},100);
  assert.equal(edited.tasks[0].resources.find(r=>r.id==='r2').note,'看第 3 页的方法');
  assert.equal(edited.tasks[0].updatedAt,100);
  const removed=removeResource(edited,'t1','r2',200);
  assert.deepEqual(removed.tasks[0].resources.map(r=>r.id),['r1']);
  assert.equal(removed.tasks[0].updatedAt,200);
});

test('legacy data keeps its content and receives new collections', () => {
  const old = seed();
  const next = normalize(old);
  assert.equal(next.tasks[0].notes[0].text, old.tasks[0].notes[0].text);
  assert.equal(next.sessions.length, old.sessions.length);
  assert.deepEqual(next.trash, []);
});

test('task status follows steps and saved linked focus only', () => {
  const task = {id:'t', steps:[{id:'a',done:false},{id:'b',done:false}]};
  assert.equal(taskStatus(task, []), 'Not started');
  assert.equal(taskStatus(task, [{task:'t',summary:'worked',status:'saved'}]), 'In progress');
  assert.equal(taskStatus({...task,steps:[{id:'a',done:true},{id:'b',done:true}]}, []), 'Done');
  assert.equal(projectDone([task], []), false);
});

test('focus ends pending and saved summary updates task next action', () => {
  const data = normalize(seed());
  data.active = {started:1000,accumulated:0,paused:false,task:null,step:null,mode:'countup'};
  const pending = endFocus(data, 61000);
  assert.equal(pending.sessions[0].status, 'pending');
  assert.equal(pending.sessions[0].duration, 60000);
  assert.equal(pending.active, null);
  const saved = saveSession(pending,pending.sessions[0].id,{summary:'完成了阅读',stopPoint:'Read page 8',next:'写摘要',task:'t1',step:null});
  assert.equal(saved.sessions[0].status,'saved');
  assert.equal(saved.tasks.find(t=>t.id==='t1').next,'写摘要');
  assert.equal(taskStatus(saved.tasks.find(t=>t.id==='t1'),saved.sessions),'In progress');
});

test('pausing excludes time after pause', () => {
  assert.equal(elapsed({started:1000,accumulated:30000,paused:true},100000),30000);
});

test('deleting and restoring a project includes task sessions', () => {
  const data = normalize(seed());
  const deleted = deleteProject(data,'p1',5000);
  assert.equal(deleted.tasks.some(t=>t.project==='p1'),false);
  assert.equal(deleted.sessions.some(s=>s.task==='t1'),true);
  assert.equal(restoredCount(deleted),data.sessions.length);
  function restoredCount(value){return restoreItem(value,value.trash[0].id).sessions.length}
  const restored = restoreItem(deleted,deleted.trash[0].id);
  assert.equal(restored.tasks.some(t=>t.id==='t1'),true);
  assert.equal(restored.sessions.some(s=>s.task==='t1'),true);
});

test('deleting task after moving steps preserves step linked content', () => {
  const data = normalize(seed());
  data.sessions.push({id:'step-focus',task:'t1',step:'s1',summary:'a',status:'saved'});
  const deleted = deleteTask(data,'t1','t2',5000);
  const target = deleted.tasks.find(t=>t.id==='t2');
  assert.equal(target.steps.some(s=>s.id==='s1'),true);
  assert.equal(deleted.sessions.find(s=>s.id==='step-focus').task,'t2');
  assert.equal(deleted.trash[0].task.steps.length,0);
});

test('linking an unlinked saved record updates the new task next action', () => {
  const data=normalize(seed());
  data.sessions.push({id:'u',status:'saved',summary:'worked',next:'整理摘要',task:null,step:null});
  const linked=relinkSession(data,'u','t2');
  assert.equal(linked.tasks.find(t=>t.id==='t2').next,'整理摘要');
  assert.equal(taskStatus(linked.tasks.find(t=>t.id==='t2'),linked.sessions),'In progress');
});

test('a project newly completed moves to the start of completed projects', () => {
  const before=normalize(seed());
  before.projects.push({id:'p3',name:'已完成',pinned:false});
  before.tasks.push({id:'t4',project:'p3',steps:[{id:'x',done:true}],notes:[],resources:[],next:''});
  const after={...before,tasks:before.tasks.map(t=>t.id==='t1'?{...t,steps:t.steps.map(s=>({...s,done:true}))}:t.id==='t2'?{...t,steps:[{id:'new',done:true}]}:t)};
  const reordered=repositionProject(before,after,'p1');
  assert.deepEqual(reordered.projects.map(p=>p.id),['p2','p1','p3']);
});

test('task permanent deletion preserves sessions and names through reload',()=>{
 const data=seed(); const deleted=deleteTask(data,'t1');
 const next=normalize(permanentDelete(deleted,deleted.trash[0].id));
 assert.equal(next.sessions.length,data.sessions.length);
 assert.equal(next.sessions[0].taskTitle,'Literature review');
 const linked=relinkSession(next,next.sessions[0].id,'t2');
 assert.equal(linked.sessions[0].taskTitle,'Design the recovery workflow');
});
test('legacy trash sessions migrate once and survive emptying trash',()=>{
 const data=seed(); const session=data.sessions[0]; data.sessions=[];
 data.trash=[{id:'legacy',kind:'task',task:data.tasks[0],sessions:[session]}];
 data.tasks=data.tasks.slice(1);
 const next=normalize(data); assert.equal(next.sessions.length,1);
 assert.equal(next.sessions[0].taskTitle,'Literature review');
 assert.equal(normalize(next).sessions.length,1);
 assert.equal(restoreItem(next,'legacy').sessions.length,1);
});

test('a running session retains deleted task names when it ends',()=>{
 const data=seed(); data.active={task:'t1',step:'s1',started:0,paused:true,accumulated:60000};
 for(const deleted of [deleteTask(data,'t1'),deleteProject(data,'p1')]){
  const next=endFocus(permanentDelete(deleted,deleted.trash[0].id));
  assert.equal(next.sessions[0].taskTitle,'Literature review');
  assert.equal(next.sessions[0].stepTitle,'Find key papers on task recovery');
 }
});
test('unchanged deleted association survives saving and restored steps resolve again',()=>{
 const data=seed(); data.sessions[0].step='s1';
 const deleted=deleteStep(data,'t1','s1');
 assert.equal(sessionLink(deleted,deleted.sessions[0]).deleted,true);
 assert.equal(relinkSession(deleted,deleted.sessions[0].id,'t1','s1'),deleted);
 const restored=restoreItem(deleted,deleted.trash[0].id);
 assert.equal(sessionLink(restored,restored.sessions[0]).deleted,false);
});

test('loading existing projects groups completed projects below the last unfinished project',()=>{
 const data=seed();
 data.tasks=data.tasks.map(t=>t.project==='p1'?{...t,steps:[{id:t.id+'step',done:true}]}:t);
 const next=normalize(data);
 assert.deepEqual(next.projects.map(p=>p.id),['p2','p1']);
});
test('completion moves below all unfinished projects even after manual interleaving',()=>{
 const before=seed();
 before.projects=[{id:'done'},...before.projects,{id:'unfinished'}];
 before.tasks.push({id:'doneTask',project:'done',steps:[{done:true}],notes:[],resources:[]});
 const after={...before,tasks:before.tasks.map(t=>t.project==='p1'?{...t,steps:[{done:true}]}:t)};
 const result=repositionProject(before,after,'p1');
 assert.deepEqual(result.projects.map(p=>p.id),['p2','unfinished','p1','done']);
});
test('reopening a project puts it before completed projects when all other unfinished projects are pinned',()=>{
 const before=seed();before.projects[1].pinned=true;
 before.tasks=before.tasks.map(t=>t.project==='p1'?{...t,steps:[{done:true}]}:t);
 const after={...before,tasks:before.tasks.map(t=>t.id==='t1'?{...t,steps:[{done:false}]}:t)};
 const result=repositionProject(before,after,'p1');
 assert.deepEqual(result.projects.map(p=>p.id),['p2','p1']);
});

test('saving changes to a Step note keeps previous versions through move delete restore and reload',async()=>{
 const {saveStepNote}=await import('./model.js');
 let data=saveStepNote(seed(),'t1','s1','First note',100);
 data=saveStepNote(data,'t1','s1','Revised note',200);
 data=saveStepNote(data,'t1','s1','Latest note',300);
 assert.equal(data.tasks[0].steps[0].note,'Latest note');
 assert.deepEqual(data.tasks[0].notes.filter(n=>n.step==='s1').map(n=>[n.text,n.date]),[['Revised note',200],['First note',100]]);
 assert.equal(saveStepNote(data,'t1','s1','Latest note',400),data);
 data=moveStep(data,'t1','s1','t2',500);
 data=deleteStep(data,'t2','s1',600);
 data=normalize(JSON.parse(JSON.stringify(data)));
 data=restoreItem(data,data.trash[0].id);
 const task=data.tasks.find(t=>t.id==='t2');
 assert.equal(task.steps.find(s=>s.id==='s1').note,'Latest note');
 assert.deepEqual(task.notes.filter(n=>n.step==='s1').map(n=>n.text),['Revised note','First note']);
});

test('ending a paused widget session preserves its draft and cannot create duplicate records',()=>{
 const data=seed();data.active={task:'t1',step:null,mode:'countdown',started:100,accumulated:60000,paused:true,note:'Widget draft'};
 const next=endFocus(data,90000);
 assert.equal(next.active,null);
 assert.equal(next.sessions[0].duration,60000);
 assert.equal(next.sessions[0].summary,'Widget draft');
 assert.equal(next.sessions[0].status,'pending');
 assert.equal(next.sessions[0].task,'t1');
 assert.equal(endFocus(next,100000),next);
});

test('old pale pink settings migrate to readable rose without changing other accents',()=>{
 const data=seed();
 assert.equal(normalize({...data,settings:{...data.settings,accent:'#A84468'}}).settings.accent,'#D98FA3');
 assert.equal(normalize({...data,settings:{...data.settings,accent:'#FFD1DC'}}).settings.accent,'#D98FA3');
 assert.equal(normalize({...data,settings:{...data.settings,accent:'#ffd1dc'}}).settings.accent,'#D98FA3');
 assert.equal(normalize({...data,settings:{...data.settings,accent:'#315EAA'}}).settings.accent,'#315EAA');
});

test('unlinked focus saves with no note or stop point',()=>{
 const data=seed();data.sessions=[{id:'pending',status:'pending',task:null,summary:''}];
 const saved=saveSession(data,'pending',{});
 assert.equal(saved.sessions[0].status,'saved');assert.equal(saved.sessions[0].summary,'');assert.equal(saved.sessions[0].stopPoint,null);assert.deepEqual(saved.tasks,data.tasks);
});
test('linked focus requires a stop point and preserves it separately from optional notes',()=>{
 const data=seed();data.sessions=[{id:'pending',status:'pending',task:'t1'}];
 assert.throws(()=>saveSession(data,'pending',{task:'t1',summary:'A note',stopPoint:'  '}),/stop point/i);
 const saved=saveSession(data,'pending',{task:'t1',step:'s1',stopPoint:'Read page 8',next:'Compare results'});
 assert.equal(saved.sessions[0].summary,'');assert.equal(saved.sessions[0].stopPoint.text,'Read page 8');assert.equal(saved.sessions[0].stopPoint.step,'s1');
 const task=saved.tasks.find(t=>t.id==='t1');assert.equal(task.stopPoint.text,'Read page 8');assert.equal(task.next,'Compare results');assert.deepEqual(task.notes,data.tasks.find(t=>t.id==='t1').notes);
 const updated=saveStopPoint(saved,'t1','Page 20');assert.equal(updated.sessions[0].stopPoint.text,'Read page 8');
 assert.equal(normalize(updated).sessions[0].stopPoint.text,'Read page 8');
});

test('deleting a task without steps keeps its notes and resources recoverable in Trash',()=>{
 const data=seed();const task=data.tasks[0];task.steps=[];
 const next=deleteTask(data,task.id);
 assert.equal(next.tasks.some(item=>item.id===task.id),false);
 assert.deepEqual(next.trash[0].task.notes,task.notes);
 assert.deepEqual(next.trash[0].task.resources,task.resources);
 const restored=restoreItem(next,next.trash[0].id);
 assert.equal(restored.tasks.some(item=>item.id===task.id),true);
});
