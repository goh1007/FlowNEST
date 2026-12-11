import React,{useEffect,useState} from 'react';
import {Clock3,Plus,Play,Link2,Settings2,Menu} from 'lucide-react';
import ResourceEntry from './ResourceEntry';
import StopPointEditor from './StopPointEditor';
import NoteContent from './NoteContent';
import {normalizeRecoveryLayout,moveRecoveryModule,reorderRecoveryModule,toggleRecoveryModule} from './recoveryLayout';
import {formatDateTime as when,formatMinutes as minutes,formatProgress} from './locale';
import {getLocaleLanguage} from './locale';
import {translateLiteral} from './uiTranslation';

export default function Recovery({task,sessions=[],readOnly=false,layout,onLayoutChange,onNext,onNote,onResource,onFocus,onStopPoint,onEditResource,onDeleteResource,onRelinkNote}) {
  const language=getLocaleLanguage();
  const tr=(en,zh)=>language==='zh'?zh:en;
  const moduleLabel=id=>translateLiteral(moduleNames[id],language);
  const [editingNext,setEditingNext]=useState(false);
  const [nextDraft,setNextDraft]=useState('');
  const [draggedModule,setDraggedModule]=useState(null);
  useEffect(()=>setEditingNext(false),[task?.id]);
  if(!task)return <section className="recovery-panel empty-recovery"><h2>Recovery</h2><p>Select a task to see the context you saved.</p></section>;
  const linked=sessions.filter(s=>s.task===task.id&&s.status==='saved').sort((a,b)=>b.date-a.date);
  const last=linked[0];
  const done=task.steps.filter(s=>s.done).length;
  const notes=[...task.notes.map(n=>({...n,stepTitle:task.steps.find(s=>s.id===n.step)?.title||n.sourceStepTitle})),
    ...task.steps.filter(s=>s.note?.trim()).map(s=>({id:s.id,text:s.note,date:s.noteDate||0,step:s.id,stepTitle:s.title}))].sort((a,b)=>(b.date||0)-(a.date||0));
  const modules=normalizeRecoveryLayout(layout);
  const moduleProps=id=>({hidden:modules.find(item=>item.id===id)?.visible===false,style:{order:modules.findIndex(item=>item.id===id)}});
  const moduleNames={next:'Resume work',last:'Focus sessions',notes:'Notes',resources:'Resources'};
  return <section className="recovery-panel" aria-label={tr(task.title+' Recovery',task.title+' 恢复线索')}>
    <div className="recovery-head"><div className="recovery-head-title"><h2>{task.title}</h2>{onLayoutChange&&!readOnly?<details className="recovery-customize"><summary title="Arrange Recovery modules"><Settings2 size={15}/> Arrange</summary><div className="recovery-customize-menu">{modules.map(item=><div className={'recovery-customize-row'+(draggedModule===item.id?' dragging':'')} key={item.id} onDragOver={e=>{if(draggedModule){e.preventDefault();e.dataTransfer.dropEffect='move'}}} onDrop={e=>{if(!draggedModule)return;e.preventDefault();e.stopPropagation();onLayoutChange(reorderRecoveryModule(modules,draggedModule,item.id));setDraggedModule(null)}}><button type="button" className="module-drag-handle" draggable title={tr('Drag to reorder · Arrow keys to move','拖动排序 · 也可用上下方向键移动')} aria-label={tr('Reorder '+moduleNames[item.id],'排序'+moduleLabel(item.id))} onDragStart={e=>{e.stopPropagation();e.dataTransfer.setData('text/plain',item.id);e.dataTransfer.effectAllowed='move';setDraggedModule(item.id)}} onDragEnd={()=>setDraggedModule(null)} onKeyDown={e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();onLayoutChange(moveRecoveryModule(modules,item.id,e.key==='ArrowUp'?-1:1))}}}><Menu size={16}/></button><label><span>{moduleNames[item.id]}</span><input type="checkbox" checked={item.visible} onChange={()=>onLayoutChange(toggleRecoveryModule(modules,item.id))}/></label></div>)}</div></details>:null}</div><div className="recovery-progress"><span>{formatProgress(done,task.steps.length)}</span></div><div className="progress-track"><span style={{width:(task.steps.length?done/task.steps.length*100:0)+'%'}}/></div></div>
    <div className="recovery-scroll">
      {modules.every(item=>!item.visible)?<p className="empty-hint">All Recovery modules are hidden. Use Arrange to show one.</p>:null}
      <section className="recovery-block recovery-next" {...moduleProps('next')}>
        <div className="resume-title"><h3>Resume work</h3></div>
        <div className="resume-field"><StopPointEditor task={task} onSave={onStopPoint} readOnly={readOnly} headerTitle language={language} headerText="Where did you stop?"/></div>
        <div className="resume-field"><div className="block-title"><h3>What will you do first?</h3>{!readOnly&&!editingNext?<button type="button" className="icon-text" onClick={()=>{setNextDraft(task.next||'');setEditingNext(true)}}>{task.next?tr('Edit','编辑'):tr('Add','添加')}</button>:null}</div>
        {editingNext&&!readOnly?<form className="stop-point-form" onSubmit={e=>{e.preventDefault();onNext(nextDraft.trim());setEditingNext(false)}}><textarea className="next-input" autoFocus aria-label="Next action" placeholder="What will you do next time?" value={nextDraft} onChange={e=>setNextDraft(e.target.value)} rows={3}/><div className="stop-point-actions"><button type="button" onClick={()=>setEditingNext(false)}>Cancel</button><button type="submit" className="green-button">Save</button></div></form>:task.next?<p className="next-readonly">{task.next}</p>:<p className="empty-hint">No next action yet.</p>}</div>
        {!readOnly?<button className="green-button compact" onClick={onFocus}><Play size={15}/> Start focus</button>:null}
      </section>
      
      <section className="recovery-block recovery-last" {...moduleProps('last')}>
        <div className="block-title"><h3>Focus sessions</h3></div>
        {last?<div className="session-snippet"><small><Clock3 size={14}/>{when(last.date)} · {minutes(last.duration)}</small><p>{last.stopPoint?.text||last.summary}</p>{last.stopPoint?.text&&last.summary?<div className="session-note-secondary"><span className="session-note-label">Session note</span><p>{last.summary}</p></div>:null}{last.step||last.formerStepTitle?<span className="step-tag">{task.steps.find(s=>s.id===last.step)?.title||last.formerStepTitle||'Step'}</span>:null}</div>:<p className="empty-hint">No focus sessions linked to this task yet.</p>}
      </section>
      <section className="recovery-block recovery-notes" {...moduleProps('notes')}>
        <div className="block-title"><h3>Notes <span className="block-count">{notes.length}</span></h3>{!readOnly?<button className="icon-text" onClick={onNote}><Plus size={15}/> Add note</button>:null}</div>
        {notes.length?notes.map(n=><div className="note-entry" key={n.id}><div className="entry-meta"><span>{when(n.date)}</span>{!readOnly&&onRelinkNote?<button className="note-link" title="Change note link" aria-label={tr('Change note link: '+(n.stepTitle||task.title),'修改笔记关联：'+(n.stepTitle||task.title))} onClick={()=>onRelinkNote(n.id,n.step||null)}><Link2 size={13}/>{n.stepTitle||'Current task'}</button>:n.stepTitle?<span className="step-tag">{n.stepTitle}</span>:null}</div><NoteContent text={n.text}/></div>):<p className="empty-hint">No notes yet. Save anything you want to remember here.</p>}
      </section>
      <section className="recovery-block recovery-resources" {...moduleProps('resources')}>
        <div className="block-title"><h3>Resources <span className="block-count">{task.resources.length}</span></h3>{!readOnly?<button className="icon-text" onClick={onResource}><Plus size={15}/> Add resource</button>:null}</div>
        {task.resources.length?task.resources.map(r=><ResourceEntry resource={r} stepTitle={r.step?task.steps.find(s=>s.id===r.step)?.title||'Step':null} onEdit={readOnly?null:onEditResource} onDelete={readOnly?null:onDeleteResource} key={r.id}/>):<p className="empty-hint">No resources yet. Add a link or a local file.</p>}
      </section>
    </div>
  </section>;
}

export function StepDetail({task,step,sessions=[],autoFocusName=false,onClose,onName,onNote,onResource,onFocus,onEditResource,onDeleteResource,readOnly=false}) {
  const [noteDraft,setNoteDraft]=useState('');
  useEffect(()=>setNoteDraft(''),[task.id,step.id]);
  const stepSessions=sessions.filter(s=>s.task===task.id&&s.step===step.id&&s.status==='saved').sort((a,b)=>b.date-a.date);
  const resources=task.resources.filter(r=>r.step===step.id);
  const previousNotes=[...task.notes.filter(note=>note.step===step.id),...(step.note?.trim()?[{id:step.id,text:step.note,date:step.noteDate||0}]:[])].sort((a,b)=>(b.date||0)-(a.date||0));
  return <div className="step-detail" role="dialog" aria-modal="true" aria-label={step.title}>
    <div className="step-detail-head"><input aria-label="Step name" autoFocus={autoFocusName} value={step.title} readOnly={readOnly} onChange={e=>onName(e.target.value)} onFocus={e=>{if(!readOnly)e.target.setSelectionRange(e.target.value.length,e.target.value.length)}}/><button className="close-button" onClick={onClose} aria-label="Close">×</button></div>
    <div className="step-detail-scroll">
      <section><h3>Notes</h3>{!readOnly?<><textarea aria-label="Step note" value={noteDraft} onChange={e=>setNoteDraft(e.target.value)} placeholder="Capture an idea or useful context for this step…" rows={4}/><div className="step-note-actions"><button type="button" className="green-button compact" disabled={!noteDraft.trim()} onClick={()=>{onNote(noteDraft);setNoteDraft('')}}>Save</button></div></>:null}{previousNotes.map(note=><div className="note-entry" key={note.id}><small>{when(note.date)}</small><NoteContent text={note.text}/></div>)}</section>
      <section><div className="block-title"><h3>Resources</h3>{!readOnly?<button className="icon-text" onClick={onResource}><Plus size={15}/> Add resource</button>:null}</div>{resources.length?resources.map(r=><ResourceEntry resource={r} onEdit={readOnly?null:onEditResource} onDelete={readOnly?null:onDeleteResource} key={r.id}/>):<p className="empty-hint">No resources linked to this step yet.</p>}</section>
      <section><h3>Focus sessions</h3>{stepSessions.length?stepSessions.map(s=><div className="note-entry" key={s.id}><small>{when(s.date)} · {minutes(s.duration)}</small><p>{s.summary}</p></div>):<p className="empty-hint">No focus sessions linked to this step yet.</p>}</section>
    </div>
    <div className="step-detail-foot">{!readOnly?<button className="green-button" onClick={onFocus}><Play size={15}/> Start focus</button>:null}</div>
  </div>;
}
