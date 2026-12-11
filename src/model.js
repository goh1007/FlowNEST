import {normalizeRecoveryLayout} from './recoveryLayout.js';

export const key = 'flownest.v1';
const id = () => crypto.randomUUID();

function normalizeTask(task){
  const notes=task.notes??[];
  const legacy=notes.find(note=>note.stopPoint);
  return {...task,project:task.project??null,originalProject:task.originalProject??null,next:task.next??'',steps:(task.steps??[]).map(step=>({...step,note:step.note??''})),notes:notes.filter(note=>!note.stopPoint).map(({stopPoint,...note})=>note),resources:task.resources??[],stopPoint:task.stopPoint??(legacy?{text:legacy.text,date:legacy.date,resourceId:legacy.resourceId??null}:null)};
}

export function seed() {
  const yesterday = Date.now() - 86400000;
  return normalize({
    version:1,
    projects:[{id:'p1',name:'Final year project'},{id:'p2',name:'Coursework'}],
    tasks:[
      {id:'t1',project:'p1',title:'Literature review',next:'Write Section 3.2 — Mental context reconstruction',updatedAt:yesterday,
        steps:[{id:'s1',title:'Find key papers on task recovery',done:true},{id:'s2',title:'Write Section 3.1',done:true},{id:'s3',title:'Compare recovery cues across studies',done:false},{id:'s4',title:'Write Section 3.2',done:false}],
        resources:[{id:'r1',title:'Visual histories and task recovery',url:'https://doi.org/10.1080/07370024.2017.1300063'}],
        notes:[{id:'n1',text:'Look at how concrete cues help users reconstruct their work. Distinguish task tracking from task recovery.',date:yesterday}]},
      {id:'t2',project:'p1',title:'Design the recovery workflow',next:'',steps:[],resources:[],notes:[]},
      {id:'t3',project:'p2',title:'Prepare research presentation',next:'',steps:[],resources:[],notes:[]}
    ],
    sessions:[{id:'ss1',task:'t1',duration:3120000,date:yesterday,progress:'Completed Section 3.1',next:'Write Section 3.2 — Mental context reconstruction'}],
    active:null
  });
}

export function sessionLink(data,session){
  const task=data.tasks.find(t=>t.id===session.task);
  const step=task?.steps.find(s=>s.id===session.step);
  return {taskTitle:task?.title||session.taskTitle||'',stepTitle:step?.title||session.stepTitle||session.formerStepTitle||'',deleted:!!((session.task&&!task)||(session.step&&!step)||session.formerStepTitle)};
}

function snapshotSession(data,session){
  const {taskTitle,stepTitle}=sessionLink(data,session);
  return {...session,taskTitle,stepTitle};
}

export function normalize(data) {
  if (!data || !Array.isArray(data.projects) || !Array.isArray(data.tasks) || !Array.isArray(data.sessions)) throw new Error('Invalid workspace');
  const trash=data.trash??[];
  const allTasks=[...data.tasks,...trash.flatMap(item=>item.kind==='project'?item.tasks:item.kind==='task'?[item.task]:[])];
  const lookup={tasks:allTasks.map(task=>({...task,steps:[...(task.steps??[]),...trash.filter(item=>item.kind==='step'&&item.taskId===task.id).map(item=>item.step)]}))};
  const sessions=[...data.sessions];
  for(const item of trash)for(const session of item.sessions??[])if(!sessions.some(s=>s.id===session.id))sessions.push(session);
  const tasks=data.tasks.map(normalizeTask);
  return {
    ...data,version:2,
    projects:orderedProjects({...data,tasks}).map(p=>({...p,pinned:!!p.pinned})),
    tasks,
    sessions:sessions.map(s=>snapshotSession(lookup,{...s,status:s.status??'saved',summary:s.summary??s.progress??s.note??'',step:s.step??null,task:s.task??null})),
    active:data.active?{mode:'countup',minutes:25,note:'',...data.active}:null,break:data.break??null,trash:(data.trash??[]).map(item=>item.kind==='project'?{...item,tasks:item.tasks.map(normalizeTask)}:item.kind==='step'?{...item,step:{...item.step,note:item.step.note??''},notes:item.notes??[],resources:item.resources??[]}:{...item,task:normalizeTask(item.task)}),
    settings:{focusMinutes:25,recoveryWidth:360,language:'en',theme:'light',accent:'#237A50',taskNotifications:true,focusNotifications:true,soundEnabled:true,soundVolume:70,...data.settings,...(['#ffd1dc','#a84468','#ff8da1'].includes(data.settings?.accent?.toLowerCase())?{accent:'#D98FA3'}:{}),recoveryModules:normalizeRecoveryLayout(data.settings?.recoveryModules)}
  };
}

export function saveStepNote(data,taskId,stepId,text,now=Date.now()){
  const task=data.tasks.find(task=>task.id===taskId);
  const step=task?.steps.find(step=>step.id===stepId);
  if(!step||text===(step.note||''))return data;
  const previous=step.note?.trim()?{id:id(),text:step.note,date:step.noteDate??now,step:stepId}:null;
  return {...data,tasks:data.tasks.map(task=>task.id===taskId?{...task,steps:task.steps.map(step=>step.id===stepId?{...step,note:text,noteDate:now}:step),notes:previous?[previous,...task.notes]:task.notes,updatedAt:now}:task)};
}

export const currentStopPoint=task=>task?.stopPoint??null;

export function saveStopPoint(data,taskId,text,resourceId=null,now=Date.now()){
  const value=String(text||'').trim();
  if(!value)throw new Error('A stop point needs a short reminder.');
  const task=data.tasks.find(item=>item.id===taskId);
  if(!task)return data;
  const linkedResource=task.resources.some(resource=>resource.id===resourceId)?resourceId:null;
  return {...data,tasks:data.tasks.map(item=>item.id===taskId?{...item,stopPoint:{text:value,date:now,resourceId:linkedResource},updatedAt:now}:item)};
}

export function elapsed(active,now=Date.now()) {
  return active ? (active.accumulated??0)+(active.paused?0:Math.max(0,now-active.started)) : 0;
}

export function taskStatus(task,sessions=[]) {
  if (task.steps.length && task.steps.every(s=>s.done)) return 'Done';
  if (task.steps.some(s=>s.done) || sessions.some(s=>s.status==='saved' && s.task===task.id && s.summary?.trim())) return 'In progress';
  return 'Not started';
}

export function projectDone(tasks,sessions=[]) {
  return tasks.length>0 && tasks.every(t=>taskStatus(t,sessions)==='Done');
}

export function endFocus(data,now=Date.now()) {
  if (!data.active) return data;
  const a=data.active;
  const record={id:id(),date:now,duration:elapsed(a,now),mode:a.mode??'countup',task:a.task??null,step:a.step??null,summary:a.note??'',taskTitle:a.taskTitle,stepTitle:a.stepTitle,next:'',status:'pending'};
  return {...data,active:null,sessions:[snapshotSession(data,record),...data.sessions]};
}

export function saveSession(data,sessionId,fields) {
  const session=data.sessions.find(s=>s.id===sessionId);
  if(!session||session.status!=='pending')return data;
  const task=fields.task??null;
  const target=data.tasks.find(item=>item.id===task);
  const step=task?(fields.step??null):null;
  const summary=(fields.summary??'').trim();
  const next=(fields.next??'').trim();
  const text=(fields.stopPoint??'').trim();
  if(target&&!text)throw new Error('A linked focus record requires a stop point.');
  const stopPoint=target?{text,date:Date.now(),resourceId:target.resources.some(r=>r.id===fields.stopResource)?fields.stopResource:null,step}:null;
  const updated={...data,
    sessions:data.sessions.map(s=>s.id===sessionId?snapshotSession(data,{...s,status:'saved',summary,next,stopPoint,task,step,...(s.task!==task||s.step!==step?{taskTitle:'',stepTitle:'',formerStepTitle:null}:{})}):s),
    tasks:data.tasks.map(t=>t.id===task&&next?{...t,next,updatedAt:Date.now()}:t)
  };
  return stopPoint?saveStopPoint(updated,task,text,stopPoint.resourceId,stopPoint.date):updated;
}

export function relinkSession(data,sessionId,task,step=null) {
  const session=data.sessions.find(s=>s.id===sessionId);
  if(!session||(session.task===(task??null)&&session.step===(task?step:null)))return data;
  return {...data,
    sessions:data.sessions.map(s=>s.id===sessionId?snapshotSession(data,{...s,task:task??null,step:task?step:null,taskTitle:'',stepTitle:'',formerStepTitle:null}):s),
    tasks:data.tasks.map(t=>t.id===task&&session?.next?{...t,next:session.next,updatedAt:Date.now()}:t)
  };
}

export function orderedProjects(data){
  const unfinished=[],completed=[];
  for(const project of data.projects){
    (projectDone(data.tasks.filter(task=>task.project===project.id),data.sessions)?completed:unfinished).push(project);
  }
  return [...unfinished,...completed];
}

export function repositionProject(before,after,projectId) {
  const was=projectDone(before.tasks.filter(t=>t.project===projectId),before.sessions);
  const done=projectDone(after.tasks.filter(t=>t.project===projectId),after.sessions);
  if(was===done)return {...after,projects:orderedProjects(after)};
  const projects=orderedProjects(after);
  const index=projects.findIndex(p=>p.id===projectId);
  if(index<0)return after;
  const [project]=projects.splice(index,1);
  const target=done
    ? projects.findIndex(p=>projectDone(after.tasks.filter(t=>t.project===p.id),after.sessions))
    : projects.findIndex(p=>projectDone(after.tasks.filter(t=>t.project===p.id),after.sessions)||!p.pinned);
  projects.splice(target<0?projects.length:target,0,project);
  return {...after,projects};
}

export function deleteProject(data,projectId,now=Date.now()) {
  const project=data.projects.find(p=>p.id===projectId);
  if (!project) return data;
  const tasks=data.tasks.filter(t=>t.project===projectId);
  const ids=new Set(tasks.map(t=>t.id));
  return {...data,active:data.active?snapshotSession(data,data.active):null,projects:data.projects.filter(p=>p.id!==projectId),tasks:data.tasks.filter(t=>!ids.has(t.id)),sessions:data.sessions.map(s=>snapshotSession(data,s)),trash:[{id:id(),kind:'project',deletedAt:now,project,tasks,sessions:[]},...data.trash]};
}

export function deleteTask(data,taskId,moveStepsTo=null,now=Date.now()) {
  const task=data.tasks.find(t=>t.id===taskId);
  if (!task || moveStepsTo===taskId) return data;
  const target=moveStepsTo?data.tasks.find(t=>t.id===moveStepsTo):null;
  if (moveStepsTo&&!target) return data;
  const stepIds=new Set(task.steps.map(s=>s.id));
  const movingNotes=target?task.notes.filter(n=>stepIds.has(n.step)):[];
  const movingResources=target?task.resources.filter(r=>stepIds.has(r.step)):[];
  const movingSessions=target?data.sessions.filter(s=>s.task===taskId&&stepIds.has(s.step)):[];
  const stored={...task,steps:target?[]:task.steps,notes:task.notes.filter(n=>!target||!stepIds.has(n.step)),resources:task.resources.filter(r=>!target||!stepIds.has(r.step))};
  return {...data,
    active:data.active?snapshotSession(data,data.active.task===taskId&&target&&stepIds.has(data.active.step)?{...data.active,task:target.id}:data.active):null,
    tasks:data.tasks.filter(t=>t.id!==taskId).map(t=>t.id===target?.id?{...t,steps:[...t.steps,...task.steps],notes:[...t.notes,...movingNotes],resources:[...t.resources,...movingResources]}:t),
    sessions:data.sessions.map(s=>snapshotSession(data,movingSessions.includes(s)?{...s,task:target.id}:s)),
    trash:[{id:id(),kind:'task',deletedAt:now,task:stored,sessions:[]},...data.trash]
  };
}

export function deleteStep(data,taskId,stepId,now=Date.now()){
  const task=data.tasks.find(t=>t.id===taskId);
  const step=task?.steps.find(s=>s.id===stepId);
  if(!step)return data;
  return {...data,
    tasks:data.tasks.map(t=>t.id===taskId?{...t,steps:t.steps.filter(s=>s.id!==stepId),notes:t.notes.filter(note=>note.step!==stepId),resources:t.resources.filter(resource=>resource.step!==stepId),updatedAt:now}:t),
    sessions:data.sessions.map(session=>session.task===taskId&&session.step===stepId?snapshotSession(data,session):session),
    active:data.active?.task===taskId&&data.active.step===stepId?snapshotSession(data,data.active):data.active,
    trash:[{id:id(),kind:'step',deletedAt:now,taskId,taskTitle:task.title,step,notes:task.notes.filter(note=>note.step===stepId),resources:task.resources.filter(resource=>resource.step===stepId)},...data.trash]
  };
}

export function moveStep(data,sourceTaskId,stepId,targetTaskId,now=Date.now()){
  const source=data.tasks.find(task=>task.id===sourceTaskId);
  const target=data.tasks.find(task=>task.id===targetTaskId);
  const step=source?.steps.find(item=>item.id===stepId);
  if(!step||!target||sourceTaskId===targetTaskId)return data;
  const attachedNotes=source.notes.filter(note=>note.step===stepId);
  const attachedResources=source.resources.filter(resource=>resource.step===stepId);
  return {...data,
    tasks:data.tasks.map(task=>task.id===sourceTaskId?{...task,steps:task.steps.filter(item=>item.id!==stepId),notes:task.notes.filter(note=>note.step!==stepId),resources:task.resources.filter(resource=>resource.step!==stepId),updatedAt:now}:task.id===targetTaskId?{...task,steps:[...task.steps,step],notes:[...attachedNotes,...task.notes],resources:[...attachedResources,...task.resources],updatedAt:now}:task),
    sessions:data.sessions.map(session=>session.task===sourceTaskId&&session.step===stepId?{...session,task:targetTaskId}:session),
    active:data.active?.task===sourceTaskId&&data.active.step===stepId?{...data.active,task:targetTaskId}:data.active
  };
}

export function relinkNote(data,sourceTaskId,noteId,targetTaskId,targetStepId=null,now=Date.now()){
  const source=data.tasks.find(task=>task.id===sourceTaskId);
  const target=data.tasks.find(task=>task.id===targetTaskId);
  const taskNote=source?.notes.find(note=>note.id===noteId);
  const sourceStep=taskNote?null:source?.steps.find(step=>step.id===noteId&&step.note?.trim());
  const targetStep=targetStepId?target?.steps.find(step=>step.id===targetStepId):null;
  if(!source||!target||(!taskNote&&!sourceStep)||(targetStepId&&!targetStep))return data;
  if(sourceTaskId===targetTaskId&&(taskNote?.step||sourceStep?.id||null)===(targetStepId||null))return data;
  if(targetStep&&(targetStep.note?.trim()||target.notes.some(note=>note.step===targetStepId)))return data;
  const text=taskNote?.text||sourceStep.note;
  const date=taskNote?.date||sourceStep.noteDate||now;
  const note={id:taskNote?.id||sourceStep.id,text,date,step:null};
  return {...data,tasks:data.tasks.map(task=>{
    let next=task;
    if(task.id===sourceTaskId)next={...next,notes:next.notes.filter(item=>item.id!==noteId),steps:next.steps.map(step=>step.id===sourceStep?.id?{...step,note:'',noteDate:null}:step),updatedAt:now};
    if(task.id===targetTaskId)next=targetStep?{...next,steps:next.steps.map(step=>step.id===targetStepId?{...step,note:text,noteDate:date}:step),updatedAt:now}:{...next,notes:[note,...next.notes],updatedAt:now};
    return next;
  })};
}

export function restoreItem(data,trashId) {
  const item=data.trash.find(x=>x.id===trashId);
  if (!item) return data;
  if(item.kind==='step'){
    const parent=data.tasks.find(task=>task.id===item.taskId);
    if(!parent||parent.steps.some(step=>step.id===item.step.id))return data;
    return {...data,trash:data.trash.filter(x=>x.id!==trashId),tasks:data.tasks.map(task=>task.id===item.taskId?{...task,steps:[...task.steps,item.step],notes:[...task.notes,...item.notes],resources:[...task.resources,...(item.resources??[])],updatedAt:Date.now()}:task)};
  }
  const trash=data.trash.filter(x=>x.id!==trashId);
  if (item.kind==='project') return {...data,trash,projects:[...data.projects,item.project],tasks:[...data.tasks,...item.tasks],sessions:[...data.sessions,...(item.sessions??[]).filter(s=>!data.sessions.some(existing=>existing.id===s.id))]};
  const home=data.projects.some(p=>p.id===item.task.project);
  const task=home?item.task:{...item.task,originalProject:item.task.project,project:null};
  return {...data,trash,tasks:[...data.tasks,task],sessions:[...data.sessions,...(item.sessions??[]).filter(s=>!data.sessions.some(existing=>existing.id===s.id))]};
}

export function permanentDelete(data,trashId) {
  return {...data,trash:data.trash.filter(x=>x.id!==trashId)};
}

export function changeResource(data,taskId,resourceId,changes,now=Date.now()){
  return {...data,tasks:data.tasks.map(task=>task.id===taskId?{...task,resources:task.resources.map(resource=>resource.id===resourceId?{...resource,...changes}:resource),updatedAt:now}:task)};
}

export function removeResource(data,taskId,resourceId,now=Date.now()){
  return {...data,tasks:data.tasks.map(task=>task.id===taskId?{...task,resources:task.resources.filter(resource=>resource.id!==resourceId),updatedAt:now}:task)};
}
