import React,{useState,useEffect,useRef} from 'react';
import {ChevronDown,ChevronRight,Search} from 'lucide-react';

export default function LinkPicker({projects,tasks,value,onChange,disabled=false,allowUnlinked=true,fallbackLabel=null}) {
  const [open,setOpen]=useState(false);
  const [query,setQuery]=useState('');
  const [expanded,setExpanded]=useState(()=>new Set(value?.task?[value.task]:[]));
  const container=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const closeOutside=event=>{if(!container.current?.contains(event.target))setOpen(false)};
    document.addEventListener('pointerdown',closeOutside);
    return ()=>document.removeEventListener('pointerdown',closeOutside);
  },[open]);
  useEffect(()=>{if(value?.step&&value.task)setExpanded(current=>new Set(current).add(value.task))},[value?.task,value?.step]);
  const task=tasks.find(t=>t.id===value?.task);
  const step=task?.steps.find(s=>s.id===value?.step);
  const label=fallbackLabel||(step?task.title+' / '+step.title:task?.title||'Not linked');
  const q=query.trim().toLowerCase();
  return <div ref={container} className="link-picker">
    <button type="button" className="picker-trigger" disabled={disabled} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>
      <span data-user-content={task||fallbackLabel?'':undefined}>{label}</span><ChevronDown size={16}/>
    </button>
    {open?<div className="picker-menu">
      <label className="picker-search"><Search size={16}/><input autoFocus value={query} placeholder="Search tasks or steps" onChange={e=>setQuery(e.target.value)}/></label>
      {allowUnlinked?<button type="button" className="picker-clear" onClick={()=>{onChange({task:null,step:null});setOpen(false)}}>Not linked</button>:null}
      <div className="picker-options">{projects.map(project=>{
        const items=tasks.filter(t=>t.project===project.id);
        const matches=items.filter(t=>t.title.toLowerCase().includes(q)||t.steps.some(s=>s.title.toLowerCase().includes(q))||project.name.toLowerCase().includes(q));
        if(!matches.length)return null;
        return <div key={project.id} className="picker-group"><div className="picker-project">{project.name}</div>
          {matches.map(t=>{
            const taskMatches=!q||t.title.toLowerCase().includes(q)||project.name.toLowerCase().includes(q);
            const isExpanded=!!q&&(t.title.toLowerCase().includes(q)||t.steps.some(s=>s.title.toLowerCase().includes(q)))||expanded.has(t.id);
            return <div key={t.id} className="picker-task-group">
              <div className="picker-task-row"><button type="button" className={'picker-option '+(value?.task===t.id&&!value?.step?'chosen':'')} onClick={()=>{onChange({task:t.id,step:null});setOpen(false)}}><span data-user-content>{t.title}</span></button>{t.steps.length?<button type="button" className="picker-expand" aria-label={(isExpanded?'Collapse steps for ':'Expand steps for ')+t.title} aria-expanded={isExpanded} onClick={()=>setExpanded(current=>{const next=new Set(current);if(next.has(t.id))next.delete(t.id);else next.add(t.id);return next})}><ChevronRight size={15}/></button>:null}</div>
              {isExpanded?t.steps.filter(s=>!q||taskMatches||s.title.toLowerCase().includes(q)).map(s=><button type="button" className={'picker-option step-option '+(value?.step===s.id?'chosen':'')} key={s.id} onClick={()=>{onChange({task:t.id,step:s.id});setOpen(false)}}><span data-user-content>{s.title}</span></button>):null}
            </div>
          })}
        </div>
        ;
      })}</div>
    </div>:null}
  </div>;
}
