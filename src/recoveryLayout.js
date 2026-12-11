const defaults=['next','last','notes','resources'];

export function normalizeRecoveryLayout(saved){
  const source=Array.isArray(saved)?saved:[];
  const resume=source.filter(item=>item?.id==='next'||item?.id==='stop');
  const valid=source.filter(item=>defaults.includes(item?.id)||item?.id==='stop').map(item=>item.id==='next'||item.id==='stop'?{id:'next',visible:resume.some(item=>item.visible!==false)}:item);
  const seen=new Set();
  const ordered=valid.filter(item=>{if(seen.has(item.id))return false;seen.add(item.id);return true});
  return [...ordered.map(item=>({id:item.id,visible:item.visible!==false})),...defaults.filter(id=>!seen.has(id)).map(id=>({id,visible:true}))];
}

export function moveRecoveryModule(layout,id,direction){
  const items=normalizeRecoveryLayout(layout);
  const from=items.findIndex(item=>item.id===id);
  const to=from+direction;
  if(from<0||to<0||to>=items.length)return items;
  [items[from],items[to]]=[items[to],items[from]];
  return items;
}

export function toggleRecoveryModule(layout,id){
  return normalizeRecoveryLayout(layout).map(item=>item.id===id?{...item,visible:!item.visible}:item);
}

export function reorderRecoveryModule(layout,id,targetId){
  const items=normalizeRecoveryLayout(layout);
  const from=items.findIndex(item=>item.id===id);
  const to=items.findIndex(item=>item.id===targetId);
  if(from<0||to<0||from===to)return items;
  const [item]=items.splice(from,1);
  items.splice(to,0,item);
  return items;
}
