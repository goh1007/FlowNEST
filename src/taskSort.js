export function taskDropIndex(centers,from,center){
 let target=from;
 while(target<centers.length-1&&center>=centers[target+1])target++;
 while(target>0&&center<=centers[target-1])target--;
 return target;
}
export function reorderBoardTasks(tasks,ids,from,to){
 if(from===to||from<0||to<0||from>=ids.length||to>=ids.length)return tasks;
 const ordered=ids.map(id=>tasks.find(task=>task.id===id));
 if(ordered.some(task=>!task))return tasks;
 const [moved]=ordered.splice(from,1);ordered.splice(to,0,moved);
 const selected=new Set(ids);let index=0;
 return tasks.map(task=>selected.has(task.id)?ordered[index++]:task);
}
