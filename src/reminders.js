export function reminderAt(task,now=Date.now()){
  if(!task?.dueDate||task.completed||task.steps?.length&&task.steps.every(step=>step.done))return {at:null,state:'none'};
  const [year,month,day]=task.dueDate.split('-').map(Number);
  const dueEnd=new Date(year,month-1,day,23,59,59,999).getTime();
  if(!Number.isFinite(dueEnd))return {at:null,state:'none'};
  const at=task.reminderTime?new Date(task.reminderTime).getTime():new Date(year,month-1,day,9).getTime();
  if(now>dueEnd)return {at:null,state:'overdue'};
  if(!Number.isFinite(at)||at<=now)return {at:null,state:'passed'};
  return {at,state:'scheduled'};
}
