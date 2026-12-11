from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

out = r'C:\Users\hanxu\Documents\Codex\2026-10-23\npx-skills-add-https-github-com\FlowNEST\docs\FlowNEST功能介绍与逻辑链.docx'
doc=Document()
sec=doc.sections[0]; sec.top_margin=Inches(.65); sec.bottom_margin=Inches(.65); sec.left_margin=Inches(.8); sec.right_margin=Inches(.8)
styles=doc.styles
styles['Normal'].font.name='Microsoft YaHei'; styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'),'Microsoft YaHei'); styles['Normal'].font.size=Pt(10.5)
for name,size,color in [('Title',24,'1F5135'),('Heading 1',16,'1F5135'),('Heading 2',12,'237A50')]:
    st=styles[name]; st.font.name='Microsoft YaHei'; st._element.rPr.rFonts.set(qn('w:eastAsia'),'Microsoft YaHei'); st.font.size=Pt(size); st.font.bold=True; st.font.color.rgb=RGBColor.from_string(color)

def p(text='',style=None,bold=False):
    x=doc.add_paragraph(style=style); r=x.add_run(text); r.bold=bold; return x
def bullet(text): p(text,'List Bullet')
def num(text): p(text,'List Number')
def table(rows, widths=None):
    t=doc.add_table(rows=0, cols=len(rows[0])); t.style='Light Shading Accent 1'
    for row in rows:
        cells=t.add_row().cells
        for c,v in zip(cells,row): c.text=v
    return t

x=p('FlowNEST 功能介绍与逻辑链','Title'); x.alignment=WD_ALIGN_PARAGRAPH.CENTER
x=p('面向教师的项目说明'); x.alignment=WD_ALIGN_PARAGRAPH.CENTER
p('FlowNEST 是一个帮助用户在任务中断后快速恢复上下文的 Windows 桌面 productivity tool。它把项目、任务、步骤、笔记、资料和专注记录放在同一条工作链中，让用户在离开任务后能够回答三个问题：我正在做什么、做到哪里、下一步做什么。')
p('本文介绍当前原型已经实现的功能、各功能之间的数据逻辑，以及适合向老师演示的顺序。')

doc.add_heading('一 项目要解决的问题',1)
p('传统待办工具通常只记录“要做什么”，但任务中断后，用户还需要重新回忆当时的工作背景、阅读到哪里、下一步准备做什么。FlowNEST 的重点是保存“恢复上下文”，而不只是保存任务标题。')
bullet('把复杂工作拆成 Project → Task → Step。')
bullet('用 Recovery 面板集中显示下一步、停点、上次专注、笔记和资料。')
bullet('把 Pomodoro 或正计时与 Task／Step 关联，形成可追溯的工作历史。')
bullet('通过本地文件、回收站和备份，减少资料和记录意外丢失。')

doc.add_heading('二 核心功能',1)
doc.add_heading('1 Project Task Step 层级',2)
p('Project 是项目分组，例如“毕业设计”；Task 是一个可交付的工作单元，例如“文献综述”；Step 是 Task 内的具体步骤，例如“查找任务恢复的核心文献”。看板中一个 Task 对应一列，Step 以卡片排列。')
bullet('Task 可以新建、重命名、排序、移动到其他 Project 和删除。')
bullet('Step 可以完成、改名、移动到其他 Task、打开详情和删除。')
bullet('完成状态由 Step 进度和已保存的关联专注记录共同影响。')
bullet('项目完成后会自动归入已完成区域，重新出现未完成内容时会回到未完成区域。')

doc.add_heading('2 Recovery 恢复面板',2)
p('Recovery 是 FlowNEST 的核心界面。它固定在工作区右侧，也有独立页面。用户点击 Task 后，可以立即看到恢复工作所需的上下文。')
table([['模块','作用'],['Next action 下一步行动','记录下次回来要做的第一件事。'],['Stop point 停点','记录中断时停在哪里，可关联资料。'],['Last focus 上次专注','显示最近一次专注日期、时长、内容和关联 Step。'],['Notes 笔记','保存问题、想法、摘要和与 Step 相关的笔记。'],['Resources 资料','保存网页链接或本地文件，并可写使用提示。']])
p('Recovery 模块可以分别隐藏或重新排序；隐藏模块不会删除数据。独立 Recovery 页面支持跨项目搜索项目、Task、Step、笔记和专注记录。')

doc.add_heading('3 专注计时与记录',2)
p('专注页提供两种模式：Pomodoro 倒计时和 Stopwatch 正计时。Pomodoro 默认 25 分钟，可调整为 5 至 180 分钟；暂停期间不累计时间。')
bullet('开始前可以选择 Task 或 Step，也可以先开始、结束后再关联。')
bullet('结束后填写“这次做了什么”，下一步行动可选。')
bullet('记录列表只显示日期、时间、分钟数和关联对象；打开详情后才查看正文。')
bullet('专注记录是独立历史：即使 Task 或 Step 被删除，记录仍保留，并显示原关联名称和“已删除”。')
bullet('如果用户要更换已删除的关联，会先看到确认提示；更换后不能再选回原关联。')
bullet('专注超过 10 分钟后可以进入 5 分钟休息。')

doc.add_heading('4 笔记和资料',2)
p('Task 可以添加普通笔记；Step 有一条可持续编辑的笔记。资料可以是网页链接，也可以是本地 PDF、Word、图片或文本文件，单个文件上限为 25 MB。')
bullet('本地文件保存于当前电脑的应用存储中，不会自动上传云端。')
bullet('图片和 PDF 可直接预览，DOCX 和文本可显示文字，其他格式提供下载入口。')
bullet('删除 Step 时，Step 的笔记和资料一起进入回收站；恢复 Step 时一起恢复。')

doc.add_heading('5 回收站和数据保护',2)
p('Project、Task 和 Step 都支持进入回收站。回收站提供只读预览、恢复和永久删除。专注记录不随对象删除而消失，保证真实发生过的工作时间仍可追溯。')
bullet('删除 Task 时，可以连同 Step 一起回收，也可以先把 Step 移到另一个 Task。')
bullet('从回收站单独恢复 Task 且原 Project 尚未恢复时，Task 会进入“无归属”，待用户选择是否移回原项目。')
bullet('项目侧栏可以导出／导入包含本地文件内容的 JSON 备份。')

doc.add_heading('6 悬浮窗和桌面能力',2)
p('Windows 桌面版支持系统托盘和置顶悬浮窗。关闭主窗口只隐藏到托盘，专注可以继续计时；悬浮窗可以查看当前 Task、步骤、计时和停点，并调整透明度。')


doc.add_heading('7 项目导航与工作区布局',2)
p('左侧导航提供项目任务、专注计时和 Recovery 三个主要入口。项目栏支持按项目或任务关键词搜索、重命名、颜色标记、置顶和手动排序；项目行显示 Step 总数。项目栏可以收起，Task 列横向滚动，右侧 Recovery 宽度可拖动调整并记住设置。Task 菜单还能在当前列左侧或右侧新建 Task。')
p('Step 列表把未完成步骤排在前面。点击复选框改变完成状态，点击标题打开详情，两种操作分开，避免查看内容时误标完成。Step 详情集中展示该步骤的笔记、资料和已保存的专注记录，并提供直接开始关联专注的入口。')

doc.add_heading('8 截止日期与提醒',2)
p('Task 可设置截止日期和可选的自定义提醒时间。默认在截止日当地时间上午 9 点提醒；自定义时间须在截止日结束之前。若提醒时间已过，界面要求选择新的未来时间。所有 Step 完成的 Task 不再生成截止提醒。通知可点击返回对应 Task。')
p('桌面程序需保持运行才能按当前方式发出通知，主窗口隐藏到托盘可以继续运行；彻底退出或关机后，不应将它介绍为仍能定时推送的云端提醒。用户可以在设置中关闭截止通知、专注及休息通知，关闭声音或调整音量。')

doc.add_heading('9 专注期间记录与统计',2)
p('专注期间右侧提供自动保存的本次笔记，约六行高，更多文字在框内滚动，下面可以记录停点。结束时本次笔记带入专注记录表单，避免重新输入。记录可以暂时关闭并保留为待填写，之后补填；待填写记录不会阻止开始新专注。')
p('无正在进行的专注时，右侧显示今日专注次数、今日专注分钟、累计次数和累计分钟。当前统计以已保存的专注记录为依据，待填写记录不计入这些统计。暂停和休息时间不计入专注时长。已经保存的工作正文及当时的下一步保持原样，后续可修改关联；Task 当前下一步可独立修改。')

doc.add_heading('10 本地账户与个性化设置',2)
p('支持本地注册、登录、记住当前登录状态和退出登录；可以修改昵称、邮箱。同一设备上不同本地账户使用各自的工作区和资料副本。邮箱在这里作为账户信息使用，不代表已经接入邮件服务，也不代表账户可在另一台电脑直接登录。')
p('设置提供中文和英文界面、浅色和深色主题，以及绿色、蓝色、青色、紫色、琥珀色五种强调色。通知和声音选项独立配置。“关于”页说明版本与本地原型属性。')

doc.add_heading('三 功能逻辑链',1)

p('FlowNEST 的核心逻辑可以概括为下面这条链：')
num('建立 Project，并在其中创建 Task。')
num('把 Task 拆成若干 Step，明确当前正在做的具体工作。')
num('开始专注，可预先关联 Task／Step，也可结束后再关联。')
num('专注结束后保存工作内容和下一步行动，形成 Focus Record。')
num('把停点、笔记和资料补充到 Recovery，让中断位置和背景可恢复。')
num('下次打开时，从 Recovery 读取上下文，直接回到下一步。')
num('Task 或 Step 被删除时，资料进入回收站，专注历史继续保留。')
num('恢复对象时，保留原 ID 的关联可以重新识别；用户改关联后，旧关联会被替换。只要原对象仍已删除，它就不会出现在可选择列表中。')


doc.add_heading('1 为什么需要五种上下文',2)
table([['上下文','回答的问题','示例'],['任务和步骤','我在处理哪项工作','文献综述中的论文比较'],['下一步行动','回来后先做什么','比较三篇论文的方法差异'],['停点','刚才具体停在哪里','第三篇论文第 8 页的方法部分'],['笔记和资料','为什么这样做 依据在哪里','比较思路和论文 PDF'],['专注记录','之前实际做过什么','昨天花 25 分钟完成筛选']])
p('停点是当前的位置标记，下一步是未来的行动指令，笔记是可以长期保留的思考材料，专注记录是已经发生的工作历史。停点每次保存会替换旧停点，不会自动生成一条新笔记；专注记录则会逐次保留。')

doc.add_heading('2 数据归属和关联逻辑',2)
p('Project 包含多个 Task，每个 Task 包含多个 Step。Recovery 以 Task 为汇总单位。笔记和资料以 Task 为主要归属，也可进一步关联 Step；关联 Step 的内容会在 Step 详情和 Task 的 Recovery 中按各自用途展示，无需用户手动复制。')
p('每条专注记录可不关联，也可关联一个 Task，或关联该 Task 下的一个 Step；Project 用于分组查找，不是专注记录的直接关联目标。选择 Step 会同时确定所属 Task。移动 Step 时，其关联笔记、资料和专注记录跟随到目标 Task；删除和移动具有不同语义。')
p('结束专注时，如果填写了下一步并关联到 Task／Step，会更新该 Task 的当前下一步；字段留空则保留已有下一步。修改一条带有下一步的记录关联时，目前也会把该下一步写入新关联 Task，讲解时可说明它会影响任务恢复线索。')
table([['动作','工作内容的结果','专注历史的结果'],['删除 Step','步骤及其笔记资料进入回收站','仍在历史中 原关联标为已删除'],['删除 Task 或 Project','对应任务结构和资料进入回收站','仍在历史中 保存原名称'],['先移走 Step 再删除 Task','Step 内容归入目标 Task','Step 关联记录也转入目标 Task'],['永久删除回收站项','对应回收内容不再可恢复','已发生的专注记录继续保留'],['恢复 Task 但 Project 不存在','Task 进入无归属','保留历史 不重复生成记录'],['修改已删除关联','确认后选择现存 Task 或 Step','记录保留 新关联替换旧关联']])
p('现有旧版数据如果把专注记录存进了回收站，加载时会迁回历史并按记录 ID 去重；已经在更早版本彻底删除且没有备份的内容无法凭空恢复。')

doc.add_heading('3 中断与重新启动逻辑',2)
p('正常中断：保存停点及下一步 → 暂停或结束专注 → 离开 → 回来搜索 Task → 阅读 Recovery → 从下一步开始。主窗口关闭到托盘时应用仍运行；彻底退出时，进行中的专注会保存为暂停状态，下次启动可继续或结束，退出期间不计时。')
p('本地资料链：选择原文件 → 保存应用内副本并建立 Task／Step 关联 → 预览或下载 → 需要转移时导出包含文件的 JSON 备份。添加文件不会移动或修改原文件。导入备份会替换当前工作区，操作前有确认，不是把两份工作区自动合并。')

doc.add_heading('四 一次完整使用示例',1)

p('以“毕业设计”为例：用户创建 Project“毕业设计”，创建 Task“文献综述”，再创建 Step“查找任务恢复的核心文献”和“比较不同研究中的恢复线索”。用户开始一次 25 分钟专注并关联第一个 Step，结束后填写“完成核心论文筛选”，下一步写“整理三篇论文的共同结论”。随后在 Recovery 中记录停点“看到第三章，下一次从方法部分继续”，并把论文 PDF 添加为资料。')
p('当用户第二天重新打开 FlowNEST，Recovery 会显示上次专注、下一步、停点和资料入口。用户不需要重新翻找文件或回忆昨天做到哪里，便可以从“整理三篇论文的共同结论”继续。')

doc.add_heading('五 建议的教师演示顺序',1)
num('先介绍问题：任务中断后，重新恢复上下文的成本很高。')
num('展示 Project → Task → Step，看板说明工作如何被拆解。')
num('选择一个 Task，展示 Recovery 的五个模块。')
num('开始一次短专注，结束后填写工作内容并关联 Step。')
num('展示专注记录如何出现在 Recovery 和记录列表中。')
num('添加一个本地资料，说明预览和本地存储。')
num('删除一个 Step，展示资料进入回收站而专注记录仍保留。')
num('最后说明导出备份、悬浮窗和系统托盘。')

doc.add_heading('六 当前版本边界',1)
bullet('当前是 Windows 本地原型，账户、工作区和文件主要保存在本机。')
bullet('当前没有云同步、跨设备同步、真实邮箱验证和密码重置服务。')
bullet('当前没有 AI 自动总结或推荐功能。')
bullet('浏览器预览与 Electron 桌面版的数据彼此独立；系统托盘、悬浮窗和 Windows 通知只在桌面版提供。')


doc.add_heading('七 可直接使用的开场讲稿',1)
p('老师好，我的项目叫 FlowNEST，是一个围绕任务中断和恢复上下文设计的生产力工具。比如我们写论文时，临时被别的事情打断，第二天回来常常记得还有什么任务，却忘记具体读到哪里、当时为什么这样想、下一步准备做什么。FlowNEST 希望把这些线索留在任务旁边。')
p('它用 Project、Task、Step 组织工作，用 Recovery 把下一步、停点、上次专注、笔记和资料聚合在一起。同时，专注计时与具体任务或步骤关联，让用户知道自己实际完成了什么。我的设计重点是让任务组织、执行记录和重新进入任务形成连续流程。下面我会用文献综述这个例子演示。')

doc.add_heading('八 老师可能追问的问题',1)
table([['问题','建议回答'],['和普通待办列表有什么区别','重点放在重新进入任务所需的上下文 包括停点 下一步 历史及资料'],['Resume Panel 和 Recovery 是什么关系','Resume Panel 是恢复上下文的核心概念 当前界面用 Recovery 呈现'],['Task linked Local Workspace 是新建的文件夹吗','它是应用内按 Task 组织的笔记和资料空间 当前不是自动创建磁盘文件夹'],['为什么删除任务还保留专注','任务结构可以调整 但工作已经真实发生 应保留历史并解释原关联已删除'],['是否已验证能提高效率','当前展示的是设计目标与原型功能 尚不能声称已有实验效果 后续可通过恢复耗时和用户评价验证'],['文件上传到云端了吗','没有 当前是在本机保存应用副本 云端账号和对象存储属于后续扩展'],['番茄钟结束会自动完成步骤吗','不会 计时结束只形成记录 步骤完成由用户勾选'],['停点会保存很多个版本吗','当前每个 Task 保留最新停点 历史工作内容由专注记录承载']])
p('介绍依据：当前原型代码。建议按演示顺序提前准备一个示例 Project、两个 Task、三个 Step 和一个小型 PDF，以减少现场输入。文档中的流程示例用于演示，不代表已经开展了用户实验。')

doc.save(out)
print(out)
