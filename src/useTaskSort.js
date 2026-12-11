import {useEffect,useRef,useState} from 'react';
import {taskDropIndex,reorderBoardTasks} from './taskSort';

export default function useTaskSort(setData){
 const boardRef=useRef(null),gesture=useRef(null),suppressClick=useRef(false);
 const [preview,setPreview]=useState(null);
 useEffect(()=>()=>{if(gesture.current)cancelAnimationFrame(gesture.current.frame)},[]);
 function begin(event,id){
  if(event.button!==0||gesture.current)return;
  const board=boardRef.current;
  const columns=[...board.querySelectorAll(':scope > .task-column')];
  const from=columns.findIndex(node=>node.dataset.taskId===id);
  if(from<0)return;
  const rects=columns.map(node=>node.getBoundingClientRect());
  const startScroll=board.scrollLeft;
  const state={pointer:event.pointerId,startX:event.clientX,x:event.clientX,from,to:from,ids:columns.map(node=>node.dataset.taskId),centers:rects.map(rect=>rect.left+rect.width/2),stride:rects.length>1?rects[1].left-rects[0].left:rects[0].width,active:false,frame:0};
  gesture.current=state;
  event.currentTarget.setPointerCapture(event.pointerId);
  function tick(){
   if(gesture.current!==state)return;
   if(state.active){
    const bounds=board.getBoundingClientRect();
    if(state.x<bounds.left+45)board.scrollLeft-=Math.min(14,(bounds.left+45-state.x)/3);
    else if(state.x>bounds.right-45)board.scrollLeft+=Math.min(14,(state.x-bounds.right+45)/3);
    const dx=state.x-state.startX+board.scrollLeft-startScroll;
    state.to=taskDropIndex(state.centers,from,state.centers[from]+dx);
    setPreview({from,to:state.to,dx,stride:state.stride});
   }
   state.frame=requestAnimationFrame(tick);
  }
  state.frame=requestAnimationFrame(tick);
 }
 function move(event){
  const state=gesture.current;if(!state||state.pointer!==event.pointerId)return;
  state.x=event.clientX;
  if(Math.abs(state.x-state.startX)>5)state.active=true;
  if(state.active)event.preventDefault();
 }
 function finish(event,cancel=false){
  const state=gesture.current;if(!state||state.pointer!==event.pointerId)return;
  cancelAnimationFrame(state.frame);gesture.current=null;
  if(state.active){
   suppressClick.current=true;
   setTimeout(()=>{suppressClick.current=false},0);
   if(!cancel)setData(data=>({...data,tasks:reorderBoardTasks(data.tasks,state.ids,state.from,state.to)}));
  }
  setPreview(null);
 }
 function style(index){
  if(!preview)return undefined;
  const {from,to,dx,stride}=preview;
  const shift=index===from?dx:from<to&&index>from&&index<=to?-stride:to<from&&index>=to&&index<from?stride:0;
  return {transform:'translateX('+shift+'px)',transition:index===from?'none':undefined,zIndex:index===from?2:undefined,opacity:index===from?.85:undefined};
 }
 return {boardRef,style,dragging:!!preview,headingProps:id=>({onPointerDown:event=>begin(event,id),onPointerMove:move,onPointerUp:finish,onPointerCancel:event=>finish(event,true),onLostPointerCapture:event=>finish(event,true),onClickCapture:event=>{if(suppressClick.current){event.preventDefault();event.stopPropagation()}}})};
}
