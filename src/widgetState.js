export const widgetTask=(workspace,selectedId)=>workspace.tasks.find(task=>task.id===selectedId)||workspace.tasks[0]||null;
export const widgetSteps=task=>[...(task?.steps||[])].sort((a,b)=>Number(a.done)-Number(b.done));
