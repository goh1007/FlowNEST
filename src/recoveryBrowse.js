export function browseRecovery(projects,tasks,sessions,query='',projectId='all'){
  const q=query.trim().toLocaleLowerCase();
  return tasks.flatMap(task=>{
    if(projectId!=='all'&&task.project!==projectId)return [];
    const project=projects.find(p=>p.id===task.project);
    const linked=sessions.filter(session=>session.task===task.id&&session.status==='saved').sort((a,b)=>b.date-a.date);
    const last=linked[0]||null;
    const notes=[...(task.notes||[]).map(note=>note.text),...(task.steps||[]).map(step=>step.note)].filter(Boolean);
    const searchable=[project?.name,task.title,task.next,task.stopPoint?.text,...task.steps.map(step=>step.title),...notes,...task.resources.flatMap(resource=>[resource.title,resource.note]),...linked.map(session=>session.summary)].filter(Boolean).join(' ').toLocaleLowerCase();
    if(q&&!searchable.includes(q))return [];
    const latest=Math.max(task.updatedAt||0,task.stopPoint?.date||0,last?.date||0,...(task.notes||[]).map(note=>note.date||0),...(task.steps||[]).map(step=>step.noteDate||0));
    return [{task,project,last,latest,notesCount:notes.length}];
  }).sort((a,b)=>b.latest-a.latest);
}
