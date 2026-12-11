import React,{useEffect,useRef,useState} from 'react';
import {ChevronDown,ChevronUp} from 'lucide-react';
import {getLocaleLanguage} from './locale';

export default function NoteContent({text}){
  const content=useRef(null);
  const [expanded,setExpanded]=useState(false);
  const [overflow,setOverflow]=useState(false);
  const chinese=getLocaleLanguage()==='zh';
  useEffect(()=>setExpanded(false),[text]);
  useEffect(()=>{
    const element=content.current;
    if(expanded)return;
    const measure=()=>setOverflow(element.scrollHeight>element.clientHeight+1);
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(element);
    return ()=>observer.disconnect();
  },[text,expanded]);
  return <div className="note-content"><p ref={content} data-user-content className={'note-preview'+(expanded?' expanded':'')}>{text}</p>{overflow||expanded?<button type="button" className="note-expand icon-text" aria-expanded={expanded} onClick={()=>setExpanded(value=>!value)}>{expanded?<ChevronUp size={14}/>:<ChevronDown size={14}/>} {chinese?(expanded?'收起':'展开全文'):(expanded?'Collapse':'Read more')}</button>:null}</div>;
}
