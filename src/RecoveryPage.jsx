import React,{useState} from 'react';
import {ArrowRight,Clock3,Search,X} from 'lucide-react';
import Recovery from './Recovery';
import {browseRecovery} from './recoveryBrowse';
import {currentStopPoint} from './model';
import {formatDateTime as when,getLocaleLanguage} from './locale';
import {translateLiteral} from './uiTranslation';

export default function RecoveryPage({projects,tasks,sessions,selectedId,onSelect,onNext,onNote,onResource,onFocus,onStopPoint,onEditResource,onDeleteResource,onRelinkNote,layout,onLayoutChange}) {
  const language=getLocaleLanguage();
  const tr=(en,zh)=>language==='zh'?zh:en;
  const [query,setQuery]=useState('');
  const [projectId,setProjectId]=useState('all');
  const [openId,setOpenId]=useState(null);
  const items=browseRecovery(projects,tasks,sessions,query,projectId);
  const chosen=tasks.find(task=>task.id===openId)||null;
  return <div className="recovery-page">
    <section className="recovery-overview" aria-label="Browse saved context">
      <label className="recovery-search"><Search size={18}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search projects, tasks, steps, notes, or focus sessions" aria-label="Search saved context"/></label>
      <div className="recovery-filters" aria-label="Filter projects">
        <button className={projectId==='all'?'active':''} onClick={()=>setProjectId('all')}>All <span>{tasks.length}</span></button>
        {projects.map(project=><button key={project.id} className={projectId===project.id?'active':''} onClick={()=>setProjectId(project.id)}><span data-user-content>{project.name}</span> <span>{tasks.filter(task=>task.project===project.id).length}</span></button>)}
        {tasks.some(task=>!task.project)?<button className={projectId===null?'active':''} onClick={()=>setProjectId(null)}>Unassigned <span>{tasks.filter(task=>!task.project).length}</span></button>:null}
      </div>
      <div className="recovery-results-head"><strong>{query?'Search results':'Recent context'}</strong><small>{items.length} {tr('tasks','个任务')}</small></div>
      <div className="recovery-results">
        {items.map(({task,project,last,notesCount})=><button key={task.id} className="recovery-result" onClick={()=>{setOpenId(task.id);onSelect(task.id)}}>
          <div className="recovery-result-main"><small data-user-content={project?'':undefined}>{project?.name||'Unassigned'}</small><h2 data-user-content>{task.title}</h2><span>{task.steps.filter(step=>step.done).length}/{task.steps.length} {tr('steps','步')}{notesCount?' · '+notesCount+' '+tr(notesCount===1?'note':'notes','条笔记'):''}</span></div>
          <div className="recovery-result-context"><small>Stop point</small><p>{currentStopPoint(task)?.text||translateLiteral('Not recorded yet',language)}</p></div>
          <div className="recovery-result-context"><small>Last focus session</small><p>{last?last.summary:translateLiteral('No focus sessions yet',language)}</p>{last?<span><Clock3 size={13}/>{when(last.date)}</span>:null}</div>
          <ArrowRight className="recovery-result-arrow" size={18}/>
        </button>)}
        {!items.length?<p className="empty-hint">No matching tasks. Try another keyword or project.</p>:null}
      </div>
    </section>
    {chosen?<div className="overlay recovery-detail-overlay" onMouseDown={event=>{if(event.target===event.currentTarget)setOpenId(null)}}>
      <div className="recovery-detail-dialog" role="dialog" aria-modal="true" aria-label={tr(chosen.title+' Recovery',chosen.title+' 恢复线索')}>
        <button className="recovery-detail-close" aria-label="Close Recovery" onClick={()=>setOpenId(null)}><X size={20}/></button>
        <Recovery task={chosen} sessions={sessions} layout={layout} onLayoutChange={onLayoutChange} onNext={value=>onNext(chosen.id,value)} onNote={()=>onNote(chosen.id)} onResource={()=>onResource(chosen.id)} onFocus={()=>onFocus(chosen.id)} onStopPoint={onStopPoint} onEditResource={(id,changes)=>onEditResource(chosen.id,id,changes)} onDeleteResource={id=>onDeleteResource(chosen.id,id)} onRelinkNote={(id,stepId)=>onRelinkNote(chosen.id,id,stepId)}/>
      </div>
    </div>:null}
  </div>;
}
