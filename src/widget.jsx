import React,{useEffect,useState} from 'react';
import {X,Settings2,Play,Pause,ExternalLink,ChevronDown,ChevronLeft,ListChecks,Timer,MapPin} from 'lucide-react';
import {getWorkspace,saveWorkspace,workspaceStorageKey} from './accountStore';
import {normalize,elapsed,endFocus,repositionProject,saveStopPoint,currentStopPoint} from './model';
import {pauseBreak,resumeBreak,breakRemaining} from './focusFlow';
import {widgetTask,widgetSteps} from './widgetState';
import StopPointEditor from './StopPointEditor';
import './widget.css';

const clock=milliseconds=>{const seconds=Math.max(0,Math.ceil(milliseconds/1000));return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`};

export default function Widget({account}){
  const [data,setData]=useState(()=>normalize(getWorkspace(account.id)||{projects:[],tasks:[],sessions:[]}));
  const [selectedId,setSelectedId]=useState(()=>localStorage.getItem(`flownest.widgetTask.${account.id}`));
  const [screen,setScreen]=useState('home');
  const [picker,setPicker]=useState(false);
  const [menu,setMenu]=useState(false);
  const [expandedProjects,setExpandedProjects]=useState({});
  const [endConfirm,setEndConfirm]=useState(false);
  const [notice,setNotice]=useState('');
  const [opacity,setOpacity]=useState(80);
  const [mode,setMode]=useState('countdown');
  const [now,setNow]=useState(Date.now());
  useEffect(()=>{const tick=setInterval(()=>setNow(Date.now()),500);return()=>clearInterval(tick)},[]);
  useEffect(()=>{const listener=event=>{if(event.key===workspaceStorageKey(account.id)&&event.newValue)try{setData(normalize(JSON.parse(event.newValue)))}catch{};if(event.key==='flownest.currentAccount.v1'&&event.newValue!==account.id)window.flownestNative?.closeWidget?.()};window.addEventListener('storage',listener);return()=>window.removeEventListener('storage',listener)},[account.id]);
  function update(change){setData(previous=>{const stored=getWorkspace(account.id);const next=change(stored?normalize(stored):previous);saveWorkspace(account.id,next);return next})}
  function select(id){setSelectedId(id);localStorage.setItem(`flownest.widgetTask.${account.id}`,id);setPicker(false)}
  const task=widgetTask(data,selectedId);
  useEffect(()=>{if(task&&task.id!==selectedId){setSelectedId(task.id);localStorage.setItem(`flownest.widgetTask.${account.id}`,task.id)}},[task?.id,selectedId,account.id]);
  const chinese=data.settings.language==='zh';
  const active=data.active;
  const rest=data.break;
  useEffect(()=>setEndConfirm(false),[active?.started,!!active]);
  const time=active?(active.mode==='countdown'?Math.max(0,(active.minutes||25)*60000-elapsed(active,now)):elapsed(active,now)):rest?breakRemaining(rest,now):0;
  const setWindowOpacity=value=>window.flownestNative?.setWidgetOpacity?.(value);
  function start(){if(active||rest)return;setNotice('');update(d=>d.active||d.break?d:({...d,active:{started:Date.now(),accumulated:0,paused:false,mode,minutes:d.settings.focusMinutes||25,task:task?.id||null,step:null,note:''}}))}
  function toggleTimer(){update(d=>d.active?{...d,active:{...d.active,accumulated:elapsed(d.active),started:Date.now(),paused:!d.active.paused}}:{...d,break:d.break.paused?resumeBreak(d.break):pauseBreak(d.break)})}
  function finish(){update(d=>endFocus(d));setEndConfirm(false);setNotice(chinese?'已保存，可稍后填写':'Saved. You can fill in the record later.')}
  function toggleStep(step){update(d=>{const next={...d,tasks:d.tasks.map(item=>item.id===task.id?{...item,steps:item.steps.map(s=>s.id===step.id?{...s,done:!s.done}:s),updatedAt:Date.now()}:item)};return task.project?repositionProject(d,next,task.project):next})}
  const labels=chinese?{tasks:'查看任务',timer:'计时 / 倒计时',stop:'记录停点',back:'返回',choose:'切换任务',none:'还没有任务',steps:'还没有步骤',break:'休息',focusing:'专注中',start:'开始专注',pause:'暂停',resume:'继续',endBreak:'结束休息'}:{tasks:'View task',timer:'Timer / countdown',stop:'Record stop point',back:'Back',choose:'Switch task',none:'No tasks yet',steps:'No steps yet',break:'Break',focusing:'Focusing',start:'Start focus',pause:'Pause',resume:'Resume',endBreak:'End break'};
  return <div className="widget" data-theme={data.settings.theme||'light'} style={{'--green':data.settings.theme==='dark'&&data.settings.accent?.toLowerCase()==='#d98fa3'?'#D98FA3':data.settings.accent||'#237A50','--widget-action':data.settings.accent||'#237A50'}} onMouseEnter={()=>setWindowOpacity(1)} onMouseLeave={()=>setWindowOpacity(opacity/100)}>
    <header className="widget-header"><strong>FlowNEST</strong><div className="widget-actions"><button title={chinese?'打开主窗口':'Open main window'} onClick={()=>window.flownestNative?.showMain?.()}><ExternalLink size={15}/></button><button title={chinese?'设置透明度':'Opacity'} aria-expanded={menu} aria-controls="widget-opacity-menu" onClick={()=>setMenu(!menu)}><Settings2 size={15}/></button><button title={chinese?'关闭悬浮窗':'Close widget'} onClick={()=>window.flownestNative?.closeWidget?.()}><X size={16}/></button></div></header>
    {menu?<div id="widget-opacity-menu" className="widget-menu"><label>{chinese?'不透明度':'Opacity'} <input type="range" min="30" max="100" value={opacity} onChange={event=>{setOpacity(Number(event.target.value));setWindowOpacity(1)}}/></label></div>:null}
    {screen==='home'?<div className="widget-home"><button onClick={()=>setScreen('tasks')}><ListChecks size={18}/><span>{labels.tasks}<small>{task?`${task.steps.filter(s=>s.done).length}/${task.steps.length}`:''}</small></span></button><button onClick={()=>setScreen('timer')}><Timer size={18}/><span>{labels.timer}<small>{active||rest?clock(time):''}</small></span></button><button onClick={()=>setScreen('stop')}><MapPin size={18}/><span>{labels.stop}<small>{currentStopPoint(task)?.text||''}</small></span></button></div>:<>
      {screen!=='timer'?<>
        <div className="widget-task-row"><button className="widget-back" aria-label={labels.back} onClick={()=>{setScreen('home');setPicker(false)}}><ChevronLeft size={18}/></button><button className="widget-task" onClick={()=>{setPicker(!picker);setExpandedProjects({})}}>{task?.title||labels.none}<span>{labels.choose} <ChevronDown size={14}/></span></button></div>
        {picker?<div className="widget-picker">{[...data.projects,...(data.tasks.some(item=>!item.project)?[{id:null,name:chinese?'无归属':'Unassigned'}]:[])].map(project=><div key={project.id||'unassigned'}><button className="widget-project-toggle" aria-expanded={!!expandedProjects[project.id]} onClick={()=>setExpandedProjects(value=>({...value,[project.id]:!value[project.id]}))}><span>{project.name}</span><ChevronDown size={14} className={expandedProjects[project.id]?'expanded':''}/></button>{expandedProjects[project.id]?data.tasks.filter(item=>(item.project||null)===project.id).map(item=><button className="widget-project-task" key={item.id} onClick={()=>select(item.id)}>{item.title}</button>):null}</div>)}</div>:screen==='tasks'?<div className="widget-steps">{widgetSteps(task).map(step=><label key={step.id}><input type="checkbox" checked={step.done} onChange={()=>toggleStep(step)}/><span className={step.done?'done':''}>{step.title}</span></label>)}{task&&!task.steps.length?<p>{labels.steps}</p>:null}</div>:<div className="widget-stop"><StopPointEditor task={task} compact language={data.settings.language} onSave={(id,text,resourceId)=>update(d=>saveStopPoint(d,id,text,resourceId))}/></div>}
      </>:<>
        <div className="widget-task-row widget-timer-heading"><button className="widget-back" aria-label={labels.back} onClick={()=>{setScreen('home');setEndConfirm(false)}}><ChevronLeft size={18}/></button><span>{rest?labels.break:active?(active.paused?(chinese?'已暂停':'Paused'):labels.focusing):(chinese?'准备专注':'Ready to focus')}</span></div>
        <div className="widget-timer">{!active&&!rest?<div className="widget-modes"><button className={mode==='countdown'?'selected':''} onClick={()=>setMode('countdown')}>{chinese?'倒计时':'Countdown'}</button><button className={mode==='countup'?'selected':''} onClick={()=>setMode('countup')}>{chinese?'正计时':'Stopwatch'}</button></div>:null}
        <strong>{active||rest?clock(time):mode==='countdown'?clock((data.settings.focusMinutes||25)*60000):'00:00'}</strong>
        {endConfirm&&active?<div className="widget-end-confirm"><p>{chinese?'结束本次专注并保存记录？':'End this session and save a record?'}</p><div><button className="widget-secondary" onClick={()=>setEndConfirm(false)}>{chinese?'取消':'Cancel'}</button><button onClick={finish}>{chinese?'结束并保存':'End and save'}</button></div></div>:<div className="widget-timer-controls">{active?<button className="widget-secondary" onClick={()=>setEndConfirm(true)}>{chinese?'结束':'End'}</button>:null}{active||rest?<button onClick={toggleTimer}>{active?.paused||rest?.paused?<Play size={14}/>:<Pause size={14}/>} {active?.paused||rest?.paused?labels.resume:labels.pause}</button>:<button onClick={start}><Play size={14}/>{labels.start}</button>}{rest?<button className="widget-secondary" onClick={()=>update(d=>({...d,break:null}))}>{labels.endBreak}</button>:null}</div>}
        {notice&&!active?<p className="widget-notice" role="status">{notice}</p>:null}
      </div></>}
    </>}
  </div>;
}
