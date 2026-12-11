// The desktop prototype keeps interface copy separate from saved user content.
const labels = {
  'Session note':'本次笔记',
  'Stop point recorded at the time':'当时记录的停点',
  'Optional notes for this session. They are saved with the focus record, separately from task notes.':'选填，结束后带入本次专注记录，与任务笔记分别保存。',
  'You can save this timer without a task. Link a task to leave a stop point.':'未关联也可保存计时；关联任务后需填写停点。',
  'What will you do first?':'回来后先做什么',
  'Projects':'项目','Project':'项目','Tasks':'任务','Task':'任务','Steps':'步骤','Step':'步骤',
  'Focus timer':'专注计时','Recovery':'恢复线索','RECOVERY':'恢复线索','Settings':'设置',
  'Use at least 6 characters.':'至少输入 6 个字符。',
  'Add note':'添加笔记','Add resource':'添加资料','Add step':'添加步骤','Add task':'添加任务','New task':'新建任务','New project':'新建项目',
  'Search projects or tasks':'搜索项目或任务','Search projects, tasks, or steps':'搜索项目、任务或步骤',
  'Quick start focus':'快速开始专注','Start focus':'开始专注','Start':'开始','End':'结束','Pause':'暂停','Resume':'继续',
  'Pomodoro':'番茄计时','Stopwatch':'正计时','Not linked':'暂不关联','Click to change duration':'点击修改时长',
  'This session':'本次专注','This session note':'本次专注笔记','What have you done so far?':'到目前为止做了什么？',
  'Jot down what matters while you work. This text will appear in your focus record.':'工作时记下重要内容，结束后会带入专注记录。',
  'Saved automatically on this computer':'已自动保存在此电脑','Overview':'概览','Sessions today':'今日专注次数',
  'Focus time today':'今日专注时长','Total sessions':'累计专注次数','Total focus time':'累计专注时长',
  'Focus sessions':'专注记录','Your focus sessions will appear here after you finish one.':'完成专注后，记录会显示在这里。',
  'Take a break':'休息一下','End break':'结束休息','Focus is paused. Paused time is not counted.':'专注已暂停，暂停时间不计入时长。',
  'Next action':'下一步行动','Add next action':'添加下一步行动','Where you left off':'上次做到哪里','Last focus session':'上次专注','Notes':'笔记','Resources':'资料',
  'Stop point':'停点','Leave a stop point':'留个停点',
  'Arrange':'整理模块','Arrange Recovery modules':'整理恢复模块',
  'All Recovery modules are hidden. Use Arrange to show one.':'所有恢复模块都已隐藏。点击「整理模块」重新显示。',
  'Leave a short cue for where to resume.':'留一句回来时能看懂的线索。',
  'Choose a Task to leave a stop point.':'选择任务后才能记录停点。',
  '+ Record stop point':'＋ 记录停点','Recorded · Edit':'已记录 · 修改','Edit stop point':'修改停点',
  'Save stop point':'保存停点','Stop point saved':'停点已保存',
  'Where did you stop?':'停在哪里？','A short cue to help you resume':'一句帮助恢复工作的线索',
  'Where did you stop? What should you look at when you return?':'停在哪里？回来时先看什么？',
  'Related resource':'关联资料','No linked resource':'不关联资料',
  'Link this record to a Task to leave a stop point.':'关联任务后才能记录停点。','Link this record to a Task to enter a required stop point.':'请关联任务并填写停点。',
  'Edit':'编辑','Done':'完成','No next action yet':'还没有下一步行动','No next action yet.':'还没有下一步行动。','What will you do next time?':'下次从哪里继续？',
  'No focus sessions linked to this task yet.':'还没有关联到这个任务的专注记录。',
  'No notes yet. Save anything you want to remember here.':'还没有笔记。把需要记住的内容写在这里。',
  'No resources yet. Add a link or a local file.':'还没有资料。可以添加链接或本地文件。',
  'No notes yet.':'还没有笔记。','No resources linked to this step yet.':'还没有关联到这一步的资料。',
  'No focus sessions linked to this step yet.':'还没有关联到这一步的专注记录。',
  'Capture an idea or useful context for this step…':'记下这一步的想法或有用线索…',
  'Current task':'当前任务','Change note link':'修改笔记关联','Step name':'步骤名称','Close':'关闭',
  'Trash':'回收站','Trash is empty.':'回收站是空的。','Trash preview':'回收站预览',
  'Projects and tasks are listed by deletion date. Select an item to preview it.':'项目和任务按删除时间排序。点击可预览。',
  'Projects, tasks, and steps are listed by deletion date. Select an item to preview it.':'项目、任务和步骤按删除时间排序。点击可预览。',
  'From task: ':'来自任务：','Restore the original task first':'请先恢复原任务',
  'Note':'笔记',
  'Unassigned':'无归属','Move to another task':'移动到其他任务','Delete step':'删除步骤',
  'New task':'新建任务','Rename task':'重命名任务','Rename project':'重命名项目','Delete project':'删除项目',
  'Task due date':'任务截止日期','Project due date':'项目截止日期','Set due date':'设置截止日期','Set project due date':'设置项目截止日期','Edit project due date':'修改项目截止日期','Move task':'移动任务','Delete task':'删除任务','Move step':'移动步骤',
  'Change note link':'修改笔记关联','Add note':'添加笔记','Add resource':'添加资料','Complete focus record':'填写专注记录',
  'Take a break?':'休息一下？','Focus session':'专注记录','Pomodoro duration':'番茄钟时长','End focus?':'结束专注？',
  'Delete permanently':'永久删除','Move back to original project':'移回原项目',
  'Skip break':'跳过休息','Start break':'开始休息','Due date':'截止日期','Reminder (optional)':'提醒时间（可选）',
  'Remove due date':'移除截止日期','Cancel':'取消','Save':'保存','Confirm':'确认',
  'End and record':'结束并记录','Continue focusing':'继续专注','Project name':'项目名称','Task name':'任务名称',
  'Capture an idea, question, or useful context…':'记录想法、疑问或有用线索…',
  'Choose a task or step. If you move this note to another task, it will appear in that task’s Recovery panel.':'选择任务或步骤。移动后，这条笔记会显示在对应任务的恢复面板。',
  'This step already has a note. Each step can have only one linked note.':'这一步已有笔记。每一步只能关联一条笔记。',
  'Save link':'保存关联','Move to task':'移动到任务','Select a task':'选择任务','Move':'移动',
  'What did you work on?':'这次做了什么？','Next action recorded at the time':'当时记录的下一步行动',
  'Optional':'可选','Briefly describe your progress…':'简要记录进展…','Where should you pick up next?':'下次从哪里继续？',
  'Link to a task or step':'关联任务或步骤','Finish later':'稍后填写','Save record':'保存记录',
  'Not provided':'未填写','Change link':'修改关联','Move to project':'移动到项目','Move the task and its steps to Trash':'将任务及步骤移入回收站',
  'Move steps to another task':'将步骤移到其他任务',
  'Delete':'删除','Move to Trash':'移入回收站','Restore':'恢复','Keep unassigned':'保持无归属','Confirm choices':'确认选择',
  'Completed':'已完成','In progress':'进行中','Not started':'未开始','Record pending':'待填写记录',
  'Could not read saved data':'无法读取已保存的数据','Export raw data':'导出原始数据','Open sample workspace':'打开示例工作区'
  ,'Skip to main content':'跳转到主要内容','Main navigation':'主导航','Project list':'项目列表',
  'No matching projects or tasks':'没有匹配的项目或任务','No unassigned tasks.':'没有无归属任务。',
  'Export backup':'导出备份','Import backup':'导入备份','Show project list':'展开项目栏','Hide project list':'收起项目栏',
  'Open floating window':'打开悬浮窗','Task and step board':'任务与步骤看板','Resize Recovery panel':'调整恢复面板宽度',
  'Select a task to see the context you saved.':'选择任务，查看保存的恢复线索。',
  'Add a task, then press Enter':'输入任务名后按 Enter','New task name':'新任务名称',
  'New step name':'新步骤名称','Enter a step name':'输入步骤名称','Save step':'保存步骤',
  'Select task':'选择任务','Rename':'重命名','Color':'颜色','Pin':'置顶','Unpin':'取消置顶',
  'Set due date':'设置截止日期','Add task to the left':'在左侧新建任务','Add task to the right':'在右侧新建任务',
  'Move to another project':'移动到其他项目','Move back to original project':'移回原项目',
  'Step actions; right-click to open':'步骤操作；也可以右键打开','Return to focus':'返回专注',
  'Default: 9:00 AM on the due date. If that time has passed, choose a later time.':'默认在截止日 9:00 提醒。如果时间已过，请选择更晚的时间。',
  'The default reminder time has passed. Choose a later time to receive a notification.':'默认提醒时间已过。请选择更晚的时间。',
  'End this focus session? You will be asked to briefly record what you did.':'要结束本次专注吗？随后请简要记录做了什么。',
  'Set a duration from 5 to 180 minutes. The next session will use this duration.':'可设置 5 至 180 分钟。下次专注会使用该时长。',
  'You focused for more than 10 minutes. Take a 5-minute break?':'本次实际专注超过 10 分钟。休息 5 分钟吗？',
  'Break complete':'休息结束','Resource deleted':'资料已删除','Focus record saved':'专注记录已保存',
  'Link updated':'关联已更新','Restored':'已恢复','Permanently deleted':'已永久删除',
  'Step moved':'步骤已移动','Step deleted':'步骤已移入回收站','Note link updated':'笔记关联已更新',
  'Moved to Trash':'已移入回收站','Backup imported':'备份已导入',
  'min':'分钟','steps':'步','tasks':'个任务','note':'条笔记','notes':'条笔记','Search tasks or steps':'搜索任务或步骤',
  'Browse saved context':'浏览恢复线索','Resume work':'继续工作','Browse saved context to find the task you want to resume.':'浏览保存的线索，找到想继续的任务。',
  'Search projects, tasks, steps, notes, or focus sessions':'搜索项目、任务、步骤、笔记或专注记录',
  'Search saved context':'搜索恢复线索','Filter projects':'筛选项目','All':'全部','Search results':'搜索结果',
  'Recent context':'最近的恢复线索','Not recorded yet':'尚未记录','No focus sessions yet':'还没有专注记录',
  'No matching tasks. Try another keyword or project.':'没有匹配的任务。试试其他关键词或项目。',
  'Close Recovery':'关闭恢复面板','No linked task':'未关联任务','Add what you worked on':'补写这次做了什么',
  'Change linked task or step':'修改关联任务或步骤','Resource type':'资料类型',
  'Local file':'本地文件','Web link':'网页链接','Choose a file':'选择文件','Web or cloud file URL':'网页或云端文件链接',
  'Resource name':'资料名称','Usage note (optional)':'使用提示（可选）','Use file name by default':'默认使用文件名',
  'Enter a resource name':'输入资料名称','For example: Review the method on page 3 when writing the literature review.':'例如：写文献综述时，回看第 3 页的方法部分。',
  'Supports common documents, images, and spreadsheets up to 25 MB per file. Files stay on this device.':'支持常见文档、图片和表格，单个文件不超过 25 MB。文件保存在此设备。',
  'Saving…':'保存中…','Add':'添加','Preview local file':'预览本地文件','Edit note or remove resource':'编辑说明或删除资料',
  'Edit name and note':'编辑名称和说明','Delete resource':'删除资料','Edit resource':'编辑资料','Delete resource?':'删除资料？',
  'Deleting…':'删除中…','Close preview':'关闭预览','Text preview. Formatting may differ from the original document.':'文字预览，排版可能与原文件不同。',
  'No readable text found in this file.':'文件中没有可读取的文字。',
  'Preview is not available for this file type. Download a copy to open it in another app.':'暂不支持预览此格式。可下载副本后在其他应用中打开。',
  'Download a copy':'下载副本'
  ,'Welcome to FlowNEST':'欢迎使用 FlowNEST','Pick up where you left off.':'从上次停下的地方继续。'
  ,'Continue with email':'使用邮箱继续','Create an account':'注册账号','Create your account':'注册账号'
  ,'Reset password':'重置密码','Sign in':'登录','Create account':'注册','Back to sign in':'返回登录'
  ,'Email':'邮箱','Password':'密码','Forgot password?':'忘记密码？'
  ,'Already have an account?':'已有账号？','New to FlowNEST?':'还没有账号？','Please wait…':'请稍候…'
  ,'Password reset will be available when the account service is connected.':'接入账号服务后才能重置密码。'
  ,'Local prototype account · Cloud sync is not available yet.':'本地原型账户 · 暂不支持云端同步。'
  ,'Enter a valid email address.':'请输入有效的邮箱地址。','Password must have at least 6 characters.':'密码至少需要 6 个字符。'
  ,'An account with this email already exists.':'该邮箱已注册。','Email or password is incorrect.':'邮箱或密码不正确。'
  ,'Account not found.':'找不到该账号。','Nickname is required.':'请填写昵称。','Sign in first.':'请先登录。'
  ,'Choose a file.':'请选择文件。','Enter a valid HTTP or HTTPS link.':'请输入有效的 HTTP 或 HTTPS 链接。'
  ,'Enter a resource name.':'请输入资料名称。','Enter a valid web link.':'请输入有效的网页链接。'
  ,'Could not save the resource.':'无法保存资料。','Could not read the file.':'无法读取文件。'
  ,'Could not delete the resource.':'无法删除资料。','Files must be 25 MB or smaller.':'文件不能超过 25 MB。'
  ,'This file type is not supported.':'不支持此文件格式。'
  ,'Local file not found. It may not have been included in the imported backup.':'找不到本地文件，导入的备份可能未包含它。'
  ,'The copy saved in FlowNEST will also be removed. The original file on your computer will not be affected.':'FlowNEST 保存的副本也会删除，电脑上的原文件不受影响。'
  ,'Your data has not been overwritten. You can export a backup first.':'现有数据尚未被覆盖。你可以先导出备份。'
  ,'The step’s note, resources, and linked focus sessions will move with it.':'此步骤的笔记、资料和关联的专注记录会一起移动。'
  ,'The original projects for these tasks have been restored. Choose which tasks to move back.':'这些任务原来的项目已恢复。请选择要移回的任务。'
  ,'Could not save changes. Please export a backup.':'无法保存更改，请导出备份。'
  ,'Some legacy files could not be migrated.':'部分旧文件无法迁移。'
  ,'Reminder must be on or before the due date.':'提醒时间不能晚于截止日期。'
  ,'Enter a valid due date.':'请输入有效的截止日期。','Enter a valid reminder date and time.':'请输入有效的提醒日期和时间。'
  ,'Set project due date':'设置项目截止日期','Edit project due date':'修改项目截止日期'
  ,'Reminder must be on or before the due date.':'提醒时间不能晚于截止日期。','Enter a valid due date.':'请输入有效的截止日期。','Enter a valid reminder date and time.':'请输入有效的提醒日期和时间。'
  ,'The reminder time has passed. Choose a later time.':'提醒时间已过，请选择更晚的时间。'
  ,'Some local files are missing. A complete backup cannot be created.':'部分本地文件缺失，无法创建完整备份。'
  ,'Backup export failed':'导出备份失败','Could not read the backup file':'无法读取备份文件'
  ,'Could not remove the local files. Please try again.':'无法删除本地文件，请重试。'
  ,'Link to a task or step':'关联任务或步骤','Step:':'步骤：','Step note':'步骤笔记'
  ,'No readable text found in this file.':'此文件没有可读取的文字。'
  ,'Local file · ':'本地文件 · ','No linked task':'未关联任务'
  ,'Record pending':'待填写记录','Add what you worked on':'补写这次做了什么'
  ,'Open main window':'打开主窗口','Close widget':'关闭悬浮窗','Opacity':'不透明度'
  ,'Green':'绿色','Blue':'蓝色','Teal':'青色','Pink':'淡粉色','Purple':'紫色','Amber':'琥珀色'
};

export function formatDeleteStepMessage(language,step,task){
  return language==='zh'?`将“${step}”及其笔记和资料移入回收站？专注记录仍保留在历史中。`:`Move “${step}” and its notes and resources to Trash? Focus sessions will remain in history.`;
}

export function translateLiteral(value, language){
  if(language!=='zh'||typeof value!=='string')return value;
  const match=value.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const source=match[2];
  const completed=source.match(/^Completed (\d+) of (\d+) steps$/);
  return match[1]+(completed?`已完成 ${completed[1]}/${completed[2]} 步`:labels[source]||source)+match[3];
}

// React owns the DOM; this pass only changes known interface literals. Saved
// names and notes are never passed through the translation table.
const originals=new WeakMap();
const attributes=new WeakMap();

export function watchTranslation(root, language){
  if(!root||typeof MutationObserver==='undefined')return ()=>{};
  const skip='[data-user-content],.note-entry p,.session-snippet p,.saved-summary,.next-readonly:not(.empty),.resource-copy,.project-name,.step-title,.task-heading-name strong,.task-title,.recovery-head h2,.recovery-result-context p,.recovery-result-main h2,.trash-row strong,.picker-option span,.picker-project';
  let scheduled=false;
  function translate(){
    scheduled=false;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(!node.parentElement||node.parentElement.closest(skip)||node.parentElement.closest('textarea,script,style'))continue;
      const previous=originals.get(node);
      const source=previous&&node.nodeValue===translateLiteral(previous,'zh')?previous:node.nodeValue;
      originals.set(node,source);
      const output=translateLiteral(source,language);
      if(node.nodeValue!==output)node.nodeValue=output;
    }
    for(const element of root.querySelectorAll('[placeholder],[title],[aria-label]')){
      if(element.closest(skip))continue;
      let saved=attributes.get(element);
      if(!saved){saved={};attributes.set(element,saved)}
      for(const name of ['placeholder','title','aria-label']){
        if(!element.hasAttribute(name))continue;
        const current=element.getAttribute(name);
        const source=saved[name]&&current===translateLiteral(saved[name],'zh')?saved[name]:current;
        saved[name]=source;
        const output=translateLiteral(source,language);
        if(current!==output)element.setAttribute(name,output);
      }
    }
  }
  const observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;queueMicrotask(translate)}});
  observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});
  translate();
  return ()=>observer.disconnect();
}
