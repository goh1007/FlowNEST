from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

OUT = Path(__file__).parent
doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Inches(8.5), Inches(11)
sec.top_margin = sec.bottom_margin = sec.left_margin = sec.right_margin = Inches(1)
sec.header_distance = sec.footer_distance = Inches(.45)
for name in ['Normal','Title','Heading 1','Heading 2','Heading 3','List Bullet','List Number','Caption']:
    st = doc.styles[name]
    st.font.name = 'Times New Roman'
    st.element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), '宋体')
    st.font.color.rgb = RGBColor(0,0,0)
    st.font.size = Pt(12)
    st.paragraph_format.line_spacing = 1.1
    st.paragraph_format.space_after = Pt(6)
doc.styles['Title'].font.size=Pt(19)
doc.styles['Heading 1'].font.size=Pt(15)
doc.styles['Heading 2'].font.size=Pt(12)
for name in ['Heading 1','Heading 2']:
    doc.styles[name].font.bold=True
    doc.styles[name].paragraph_format.keep_with_next=True
    doc.styles[name].paragraph_format.space_before=Pt(10 if name=='Heading 2' else 0)
for border in doc.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'):
    border.set(qn('w:val'),'nil')
hp=sec.header.paragraphs[0]
hp.text='FlowNEST　功能操作与开发交接手册'
hp.runs[0].font.size=Pt(9)
fp=sec.footer.paragraphs[0]; fp.alignment=1
fp.add_run('第 ')
field=OxmlElement('w:fldSimple');field.set(qn('w:instr'),'PAGE');fp._p.append(field)
fp.add_run(' 页')
for r in fp.runs:r.font.size=Pt(9)

def p(s): doc.add_paragraph(s)
def h(s): doc.add_heading(s,2)
def b(s): doc.add_paragraph(s,'List Bullet')
def steps(items):
    # Explicit ordinal text restarts each independent procedure reliably in Word.
    for i,s in enumerate(items,1):
        para=doc.add_paragraph(f'{i}. {s}')
        para.paragraph_format.left_indent=Inches(.16)
        para.paragraph_format.first_line_indent=Inches(-.16)
def table(headers, rows, widths=None):
    t=doc.add_table(rows=1,cols=len(headers));t.autofit=False
    if widths is None: widths=[6.5/len(headers)]*len(headers)
    for c,w in zip(t.columns,widths): c.width=Inches(w)
    for c,s in zip(t.rows[0].cells,headers):c.text=s
    rep=OxmlElement('w:tblHeader');t.rows[0]._tr.get_or_add_trPr().append(rep)
    for row in rows:
        for c,s in zip(t.add_row().cells,row):c.text=s
    for ri,row in enumerate(t.rows):
        cant=OxmlElement('w:cantSplit');row._tr.get_or_add_trPr().append(cant)
        for ci,c in enumerate(row.cells):
            c.width=Inches(widths[ci])
            tcPr=c._tc.get_or_add_tcPr()
            borders=OxmlElement('w:tcBorders')
            for edge in ['top','left','bottom','right']:
                e=OxmlElement('w:'+edge);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'4');e.set(qn('w:color'),'D9D9D9');borders.append(e)
            tcPr.append(borders)
            if ri==0:
                sh=OxmlElement('w:shd');sh.set(qn('w:fill'),'EDEDED');tcPr.append(sh)
            for para in c.paragraphs:
                para.paragraph_format.space_after=Pt(4)
                para.paragraph_format.space_before=Pt(4)
                for run in para.runs:
                    run.font.size=Pt(11)
                    if ri==0:run.bold=True
    doc.add_paragraph().paragraph_format.space_after=Pt(0)
def page(title):
    doc.add_page_break();doc.add_heading(title,1)

doc.add_heading('FlowNEST 功能操作与开发交接手册',0)
p('Windows 桌面应用｜中文版说明，附英文界面名称')
p('版本：交接稿 1.0\n代码核对日期：2026 年 12 月 11 日\n适用对象：接手开发者、测试人员、项目负责人')
h('交付目标')
p('把现有 FlowNEST 前端与桌面原型完成为可安装、可独立离线使用、数据可靠的 Windows 桌面应用。产品围绕任务中断后的工作恢复，不以云账户或多设备同步为核心。')
h('如何使用本手册')
p('操作人员按第 2—15 章查找入口和行为；开发人员同时阅读第 16—18 章及附录；验收按第 19—20 章执行；第 21 章提供完整示例和常见问题。')
h('三种表述的含义')
b('当前实现：依据本次读取的代码说明，不表示每项操作均已通过桌面实机测试。')
b('最终要求：本次交接建议采用的离线成品范围。与当前实现不同的地方必须开发、迁移并验收。')
b('核验事项：已发现的缺口、边界或待确认行为，不能当作已完成能力对外承诺。')
h('证据与适用边界')
p('依据 src、electron、package.json、README.md 及 VALIDATION.md 核对。旧说明存在过时内容，本手册以代码为准。本次仅编写交接文档，不修改应用、不迁移用户数据，也不以历史测试通过代替本版本验收。系统文字示例采用英文按钮名，中文模式应提供对应中文。')

page('阅读目录与术语')
table(['章节','内容'],[
('1','产品定位、关系与完整工作流程'),('2—4','Project、Task、Step 管理和移动'),('5—7','继续工作、笔记、资料'),('8—9','专注计时、结束记录与历史'),('10—11','关联选择器、截止提醒、独立 Recovery'),('12—15','小窗、回收站、设置账户、保存备份'),('16—18','当前技术结构、离线成品要求、已知缺口'),('19—20','功能与可靠性验收'),('21 / 附录','贯穿示例、常见问题、源文件索引')],[1.1,5.4])
table(['术语','本手册中的含义'],[
('Project / 项目','较大的目标或工作集合，包含多个 Task。'),('Task / 任务','一个工作单元；Recovery、停点和下一步行动以 Task 为中心。'),('Step / 步骤','Task 内可勾选的具体动作；可以关联笔记、资料和专注记录。'),('Stop point / 停点','现在停在什么位置；每个 Task 保留一条当前停点。'),('Next action / 下一步行动','回来后先执行什么；与停点独立保存。'),('Session note / 本次笔记','本次计时的工作内容，最终存入专注记录。'),('Recovery / 恢复线索','汇总任务的停点、下一步、笔记、资料和最近专注。')],[1.75,4.75])
p('示例名称均为虚构演示数据。实际 Project、Task、Step、笔记和文件名称属于用户内容，切换语言时不得翻译或改写。')

page('1　产品定位与完整工作流程')
p('FlowNEST 不仅回答“还有什么没做”，还应回答“上次停在哪里、接下来做什么、相关材料在哪里”。降低恢复工作所需的寻找成本是产品目标，不能写成已经由用户研究证实的效果。')
table(['阶段','用户动作','应用应保留的信息'],[
('组织','创建 Project、Task、Step','层级、名称、顺序、完成状态'),('准备','添加资料和笔记，设置日期','文件副本、链接、使用提示、提醒'),('执行','开始计时，可关联 Task 或 Step','模式、累计有效时长、本次笔记'),('中断','暂停或结束，填写停点','具体位置、下一步行动、历史记录'),('恢复','打开 Recovery，查看线索','当前停点与当时专注历史有明确区别'),('整理','完成、移动、删除、恢复','关联内容正确迁移，不丢失历史')],[.75,2.35,3.4])
h('信息归属')
b('Project 包含 Task，Task 包含 Step。删除或移动时不能只处理标题，还要处理其关联内容。')
b('Task 保存当前停点、当前下一步、笔记集合、资料集合。Step 的笔记和资料在 Task 下通过 Step ID 关联。')
b('专注记录独立于任务树；它可以不关联，也可以关联一个 Task，或一个 Task 下的 Step。')
b('主窗口与悬浮窗共用工作数据和同一次计时；两者当前浏览的 Task 可以不同。')
h('不启动计时也能使用')
p('用户可直接拆分任务、保存笔记与资料、填写停点和下一步。不能把“开始专注”设为保存工作线索的前置条件。')
h('成品范围')
p('本次交接按 Windows、本机离线、个人工作空间定义。云同步、多人协作、邮件账户服务、AI 自动总结不列入必交功能。打开网页链接仍需要网络，离线可用并不意味着远程网页内容也已经下载。')

page('2　主界面与 Project 操作')
h('页面入口')
p('左侧图标栏依次通往 Projects、Focus timer、Recovery 和 Account & Settings。Projects 页面包含项目侧栏、中央任务看板、右侧任务恢复面板。顶部收起图标控制项目侧栏，拖动中间分隔线调整看板与恢复面板宽度。')
h('创建和查看项目')
steps(['点击 Projects 标题旁的“+”，输入 Project name，保存。空白名称不得创建。','点击左侧项目名称，在中央显示该项目的 Task；空项目允许直接创建第一个 Task。','侧栏数字是该项目的 Step 总数，不是 Task 数，也不是未完成数。'])
h('更多菜单')
table(['入口 / 菜单项','操作结果'],[
('项目右侧“…” → Rename','修改名称。'),('Set due date','设置项目截止日期和可选提醒，详见第 10 章。'),('Color','选择当前强调色的三个深浅色标记之一；不是任意颜色选择器。'),('Pin / Unpin','置顶或取消置顶；仍受未完成与已完成项目分组规则影响。'),('Delete project','确认后将项目及其 Task、Step、笔记和资料移入回收站，专注历史保留。')],[2.3,4.2])
h('搜索和排序')
p('侧栏搜索匹配 Project 名称或其 Task 标题，不搜索 Step 或笔记正文。找不到时显示 No matching projects or tasks。清空关键词恢复列表。项目有手动拖动排序代码，但当前需要短时间内再次按下项目才能启用拖动，接手者应实机检查其易用性。')
p('有 Task 且所有 Task 都完成才视为项目完成；空项目不视为完成。完成项目名称带删除线并进入未完成项目之后。重新出现未完成工作后应回到未完成组。排序、置顶和完成分组共同作用时需按验收表测试。')

page('3　Task 创建、选择与排序')
h('创建 Task')
steps(['在 Project 看板右侧 Add a task, then press Enter 输入名称，按 Enter。','创建后选中新 Task，右侧显示它的恢复面板。最新代码会自动在该 Task 下打开并聚焦 Enter a step name。','不填写 Step 时点击空白处，临时 Step 输入框关闭；不会创建空 Step。','需要再创建 Task 时，主动点击 Add a task 输入框。'])
p('注意：当前代码仍常驻显示 Add a task 区域；创建后只是将焦点转到 Step。不得把“焦点转移”描述为整个新 Task 区域已经隐藏。是否需要收起常驻区域列为界面核验项。')
h('选择与完成状态')
p('点击 Task 标题切换右侧 Recovery。点击标题不开始拖动。Task 标题旁的“已完成 / 总数”来自该 Task 的 Steps。计时结束不自动勾选步骤。')
table(['条件','状态'],[
('存在 Step 且全部完成','Completed / 已完成'),('部分 Step 完成，或有已保存且本次笔记非空的关联专注记录','In progress / 进行中'),('其他情况，包括空 Task','Not started / 未开始')],[4.6,1.9])
h('排序')
p('按住 Task 标题左侧点状移动图标左右拖动。越过相邻列中心后，邻列预览让位；拖回原位置时恢复预览，松开提交顺序。靠近看板左右边缘支持自动横向滚动。Task 名称区域应保持普通鼠标箭头。')
h('Task 菜单')
p('“…” 提供 Rename、Set due date、Add task to the left、Add task to the right、Move to another project、Delete。左右插入在指定位置创建新 Task；移动到其他 Project 应保留该 Task 的 ID、Steps、笔记、资料、停点和历史关联。删除规则见第 13 章。')

page('4　Step 新建、详情与移动')
h('新建、完成和改名')
steps(['点击 Task 标题旁“+”，或在新建 Task 后使用自动出现的输入框。','输入 Step 名称，按 Enter 或点击勾号保存；Escape 或点击框外关闭未提交输入。','点击 Step 左侧复选框切换完成状态；未完成项排在已完成项之前。','点击 Step 标题打开详情；标题输入框可改名。详情显示该 Step 的笔记、资料和已保存专注记录。'])
h('移动 Step')
steps(['点击 Step 右侧“…”或右键该 Step，选择 Move to another task。','在 Move step 弹窗查看 Project 列表。各 Project 的 Task 默认折叠；点击 Project 右侧“>”才展开，不把所有 Task 直接铺开。','点击目标 Task。选中项用浅绿色表示，颜色浅于主要按钮；当前来源 Task 不可选。','点击 Move 提交；Cancel 关闭并不迁移内容。'])
p('当前自定义选择区宽度为弹窗内容的 50%。选择后仍在弹窗内确认。此选择器只能选 Task，不能把 Step 直接放到 Project 下。')
h('迁移范围')
table(['内容','移动结果'],[
('Step 本身','保留 ID、标题、完成状态与当前笔记，追加到目标 Task。'),('该 Step 的历史笔记与资料','按 Step ID 随同移动。'),('该 Step 的专注记录和进行中专注','Task 关联变为目标 Task，Step ID 保留。'),('来源 Task 的普通笔记、当前停点、下一步','仍归来源 Task；不整体复制到目标。')],[2.2,4.3])
h('删除 Step')
p('菜单选择 Delete step，确认后移入回收站；专注历史保留。Step 的当前笔记、历史笔记与资料一同回收。原 Task 不存在时不能直接恢复该 Step，应先恢复原 Task。')

page('5　继续工作：停点与下一步')
p('Resume work 是 Task 的当前恢复提示卡，包含两个独立字段。它不等于笔记列表，也不是专注历史。')
table(['字段','应该填写什么','示例'],[
('Where did you stop?','准确描述中断位置或当前问题','论文第 8 页方法部分读到第二段，尚未比较样本来源。'),('What will you do first?','回来后的第一个可执行动作','把三篇论文的样本来源整理成一张表。')],[1.65,2.15,2.7])
h('停点操作')
steps(['选中 Task，在 Where did you stop? 右侧点击 Add 或 Edit。','输入恢复线索。当前停点文本最长 300 字符，不能为空。','如 Task 已有资料，可选择一份 Related resource；不关联也能保存。','点击 Save 提交；Cancel 放弃当前编辑。保存后新停点替换该 Task 旧停点。'])
p('Task Recovery、主窗口专注期间、小窗停点页和专注记录保存流程，均可更新同一个 Task 的当前停点。更改停点不自动生成 Task 笔记。')
h('下一步操作')
steps(['在 What will you do first? 右侧点击 Add 或 Edit。','输入下一步动作并点击 Save；Cancel 保留原值。','下一步允许独立修改。直接编辑并保存空字符串可清空当前下一步。'])
h('当前与历史')
p('当前停点只保留最新版本；已保存专注记录中的停点是当时的快照。以后修改当前停点，不应改变历史记录。当结束专注保存了非空下一步时，它会更新 Task 的当前下一步；留空则保留原值。')
p('Start focus 从这张卡开始与该 Task 关联的专注。若已有专注或休息，当前实现返回计时页，不并行创建另一条计时。')

page('6　Task 笔记与 Step 笔记')
h('Task 笔记')
steps(['在 Task 的 Notes 模块点击 Add note。','输入内容并 Save，空白内容不提交。','保存后显示在 Notes 列表。日期时间和关联对象位于正文上方；最新记录在前。'])
h('Step 笔记')
steps(['打开 Step 详情，在 Notes 输入框记录内容。','点击 Save 保存；保存后输入框清空。关闭时未保存草稿不应视为已提交。','重新打开详情时输入框为空，已保存笔记仍在下方列表。','继续保存新内容时，旧的当前 Step 笔记转为历史条目，新内容成为当前笔记；与最近内容完全相同的提交被忽略。'])
h('阅读与关联')
p('长笔记默认折叠显示，点击 Read more / 展开全文查看，再点击 Collapse / 收起。Task Recovery 汇总 Task 普通笔记与其 Steps 的笔记，并通过关联文字说明来源。')
p('点击笔记上方的关联文字可打开 Change note link。选择另一 Task 或 Step 后保存。当前实现限制把笔记关联到已有笔记的 Step；它不是无限多笔记任意重挂的机制。移动笔记应保留正文与原时间。')
table(['内容类型','保存位置与用途'],[
('Task / Step 笔记','长期工作资料；不需要计时即可使用。'),('Session note','本次专注草稿，保存到对应专注记录；不自动追加进任务 Notes。'),('Stop point','Task 最新的一条恢复位置提示。'),('Next action','Task 最新的下一步动作。')],[1.55,4.95])
h('现有限制')
p('代码未提供通用 Task 笔记的正文编辑和单独删除入口；不要向接手者描述为已支持完整笔记 CRUD。成品若要求编辑、删除，应明确新增入口及历史处理规则。')

page('7　资料：文件、网页与预览')
h('添加资料')
steps(['在 Task Recovery 或 Step 详情的 Resources 点击 Add resource。','Local file：选择文件；Resource name 默认使用文件名，可修改；Usage note 可选。','Web link：输入 HTTP 或 HTTPS 链接和必填名称；Usage note 可选。','点击 Add。资料从 Step 入口添加时关联该 Step，同时属于其 Task。'])
table(['项目','当前规则'],[
('单文件限制','25 MB；扩展名允许 pdf、doc、docx、jpg、jpeg、png、webp、txt、md、rtf、csv、xlsx、pptx。'),('本地保存','内容复制到当前账户的 IndexedDB；不移动或覆盖用户原文件。'),('可直接预览','PDF、图片；DOCX 提取文本；TXT、MD、CSV 等文本显示正文。'),('不能直接预览','DOC、RTF、XLSX、PPTX 等虽可添加，不代表能在应用中渲染原格式；提供下载副本。'),('网页','保存 URL 并通过链接打开；不自动下载网页，也不保证离线访问。')],[1.4,5.1])
h('编辑与删除')
p('点击卡片旁“…”出现紧邻按钮的小菜单：Edit name and note 修改名称和使用提示，Delete resource 弹出确认。单独删除资料会删除应用内副本，不删除用户原始文件；此操作当前不进入 Trash。')
h('异常与开发要求')
p('缺失文件应显示明确错误，不能静默显示空预览。备份漏文件会使跨电脑恢复不完整。格式支持须区分“允许存储”和“可以预览”。成品必须测试中文文件名、大文件、损坏文件、重名文件和迁移后预览。')
p('修改显示名称不应改动原文件名；文件名与显示名称均须完整保存。资料关联的 Step 被移动时，资料和文件引用应跟随移动。')

page('8　专注计时：启动、暂停与结束')
h('启动方式')
b('打开 Focus timer，选择 Pomodoro 或 Stopwatch，点击 Start。可以先不关联任务。')
b('Task 的 Resume work 点击 Start focus，关联该 Task。')
b('Step 详情点击 Start focus，关联该 Task 和 Step。')
b('右上角 Quick start focus 也进入启动流程；它最终使用的关联对象应在计时页清晰显示。')
h('模式与时长')
p('Pomodoro 为倒计时，默认 25 分钟；空闲时点击圆形计时数字调整时长，范围 5—180 分钟。Stopwatch 从零开始向上计时。活动专注或休息期间，模式切换禁用；暂停仍属于活动专注，不能当作已结束。')
h('专注过程')
steps(['选择关联对象后启动。选择 Step 必须同时确定所属 Task。','右侧 Session note 可选填写，作为当前专注草稿自动保存。它不是任务 Notes。','点击 Pause 停止累计有效时长；点击 Resume 继续。','点击 End 进入确认，确认后生成 pending 待填写记录；倒计时归零也进入记录流程。'])
h('关联和并发')
p('系统只允许一条进行中的专注；主窗口和小窗控制它的同一份状态。当前主窗口活动期间的关联选择器未禁用，但显示值来自 active，选择回调只修改下次用的 focusLink，导致“点击了却不变”的风险。成品应禁用并说明，或设计明确的本次改关联流程，不能静默无效。')
h('计时准确性')
p('有效时长来自时间戳与 accumulated 累计值，不应依赖每秒回调次数。正常退出的暂停保存有代码；强制结束、电脑休眠、系统时间变化后的语义尚需验证和完善。具体成品要求见第 17 章。')

page('9　专注记录、统计与休息')
h('Complete focus record / 填写专注记录')
table(['字段','必填情况与作用'],[
('Link to a task or step','可以不关联；选择 Step 时归属于其 Task。'),('Stop point','关联现存 Task 时必填；预填该 Task 的当前停点。保存为历史快照，并更新 Task 当前停点。'),('Session note','可选，本次专注草稿带入此处；不自动写入 Task Notes。'),('Next action','可选；非空时更新目标 Task 当前下一步，空时保留原值。')],[2.0,4.5])
steps(['结束后核对关联对象和时长，填写或确认停点；本次笔记与下一步按需补充。','点击 Save record，将 pending 记录标为 saved。','点击 Finish later 或关闭：保留待填写记录，允许稍后再打开，不应重复生成。','在空闲计时页的 Focus sessions 列表点击待填写项继续填写。'])
h('历史与统计')
p('空闲计时页 Overview 显示今日次数、今日时长、累计次数和累计时长。目前只统计 saved 记录；pending 不计入。列表保留全部专注记录，已保存条目可查看内容并修改关联，当前没有通用历史正文编辑或删除入口。')
p('Task Recovery 的 Focus sessions 只展示该 Task 最近一条 saved 记录，优先展示当时停点，有本次笔记时另列。Step 详情显示该 Step 的 saved 记录。删除关联对象不会删除独立专注历史，名称快照保留并标记已删除。')
h('休息')
p('有效专注时长严格大于 10 分钟，主窗口保存或稍后填写流程可提供 5 分钟休息。休息支持暂停、继续、结束；不计入专注时长。小窗结束只保存 pending，不强制拉回主窗口填写或休息。')
p('修改专注记录关联时，当前代码可能用记录中的非空下一步覆盖目标 Task 下一步；这点需清楚告知并纳入验收。')

page('10　选择器、截止日期与提醒')
h('两类选择器不能混淆')
table(['用途','层级与选择方式'],[
('LinkPicker：专注或笔记关联','Project 作为分组标题；Task 可直接选；Task 右侧“>”展开 Steps。不显示多余 Task / Step 标签。搜索会展开匹配内容。'),('移动 Step / 删除 Task 时迁移 Steps','目标是 Task。初始只显示 Project；点击 Project 右侧“>”展开其 Task，来源 Task 不可选。选中态浅绿；不是系统蓝色原生 select。')],[2.0,4.5])
h('Project 和 Task 设置日期')
steps(['点击对应对象“…” → Set due date。','英文模式输入 MM/DD/YYYY；中文模式输入 YYYY/MM/DD。提醒时间额外填写 HH:MM，使用 24 小时制。','如不填写 Reminder，默认截止日当地时间 09:00。默认提醒已过而日期未过时，需选未来的自定义提醒时间。','点击 Save 保存；已有日期可用 Remove due date 清除日期及提醒。'])
p('当前日期控件是应用自定义文本输入，没有原生日历弹出选择。输入会解析为内部日期值；不能告诉用户目前仍可点击日历图标。非法日期或提醒晚于截止日末尾应阻止保存。')
h('提醒边界')
p('Project 与 Task 日期独立，不自动继承、不强制同步，也没有代码强制 Task 截止早于 Project。完成 Task 不再安排提醒；完成 Project 同理。')
p('应用运行时由 Electron 定时安排 Windows 通知；点通知返回对应对象。托盘运行可以提醒，彻底退出、关机或系统阻止通知时不保证发送。已过期的提醒没有可靠补发队列，成品须明确启动后的处理方式。')

page('11　独立 Recovery：查找并恢复工作')
h('进入和筛选')
steps(['点击左侧 Recovery 图标，进入跨项目恢复页。','通过 All、具体 Project 或 Unassigned 筛选 Task。','输入关键词查找线索；清空关键词查看最近活动。','点击某个结果，打开该 Task 的完整 Recovery；编辑线索或 Start focus。'])
h('搜索范围')
p('当前搜索包含 Project 名称、Task 标题、Step 标题、当前下一步、当前停点、Task 与 Step 笔记、资料名称与使用提示、已保存专注摘要。本地文件正文和远程网页正文不在全文搜索范围；不要把资料已添加等同于正文已索引。')
h('结果展示')
p('以 Task 为单位返回，显示项目、Task 名称、Step 完成数量、笔记数量、当前停点和最近专注摘要。按最近活动排序；活动时间综合 Task 更新时间、停点时间、笔记时间和最近 saved 专注记录。')
h('与其他页面的区别')
table(['入口','适合做什么'],[
('Projects 侧栏搜索','找项目或已知 Task 名称，返回 Project 列表。'),('Recovery 搜索','想不起 Task 名称，但记得某个停点、笔记或工作关键词。'),('Focus sessions','按专注历史查找一次工作的时间、时长和内容。'),('Trash','查找已删除的工作结构并恢复。')],[2.0,4.5])
h('可调整的模块')
p('Recovery 右上角 Arrange 可勾选显示或隐藏四个模块：Resume work、Focus sessions、Notes、Resources。拖动左侧三横线调整顺序，右侧复选框控制显示；方向键也有排序处理。设置同时用于看板和独立 Recovery，隐藏不删除数据。全部隐藏时显示恢复模块提示。')

page('12　独立悬浮窗与桌面窗口')
h('打开与布局')
p('点击主窗口顶部叠放窗口图标打开小窗。首页有 View task、Timer / countdown、Record stop point 三个入口。小窗置顶、可调整大小，当前最小宽度 220、最小高度 240；成品须保证此尺寸及高 DPI 下按钮不被截断。')
h('Task 浏览与停点')
steps(['进入 View task 或 Record stop point，点击 Switch task。','选择器按 Project 分组，展开项目后选 Task；无归属任务有独立分组。','View task 中可勾选 Steps；Record stop point 中编辑并保存当前 Task 的停点。','返回箭头回小窗首页；右上角打开主窗口图标显示主窗口。'])
h('小窗与主窗的数据关系')
b('小窗独立记住所选 Task，主窗口切换任务不应强迫小窗跟随。')
b('Step 完成和停点属于共享数据；两窗应显示同一结果。')
b('小窗开始专注关联其所选 Task；当前计时中改变浏览 Task 不自动改变本次专注的归属。')
b('End → End and save 保存待填写记录，保留实际时长和草稿；不是强制完成全部记录字段。')
h('透明度、关闭和托盘')
p('设置图标调整不透明度 30%—100%；鼠标进入小窗时恢复全不透明，离开后使用设置值。小窗关闭按钮仅关闭小窗，不结束专注。')
p('主窗口“×”当前隐藏到系统托盘，应用继续运行；点击托盘图标可恢复主窗。托盘右键 Quit 才彻底退出。当前未提供 Windows 安装包、自动启动和自动升级完整配置，不能把源码运行方式当成正式交付。')

page('13　删除、回收站与无归属')
h('Task 删除')
p('没有 Step 的 Task 仍有简单“是否删除”确认，确认后移入 Trash；不显示迁移 Steps 选项。有 Step 时可选整体回收，或将 Steps 移到其他 Task 后回收来源 Task。迁移时仅 Step 及其关联笔记、资料、专注关联随行；来源 Task 的普通笔记、停点和下一步不自动迁往目标。')
h('Trash 操作')
steps(['点击项目侧栏底部 Trash，条目按删除时间排列。Project、Task、Step 有类型和名称。','普通点击条目打开只读预览，查看相关内容；预览右上角“×”关闭。','点击 Restore 恢复；点击 Delete permanently 后有单条永久删除确认。','点击 Trash 页 Select 进入多选；逐条选择或 Select all，右下角 Delete 删除选中项。再次点击 Cancel 退出多选。'])
p('当前批量永久删除直接执行，没有额外确认；这与单条行为不同。成品必须增加明确数量与影响范围的确认，避免误删。')
table(['操作','恢复与历史规则'],[
('恢复 Project','恢复其随同回收的 Tasks 和 Steps。'),('恢复 Task','原 Project 存在则回原项目；不存在则进入 Unassigned。'),('恢复单独 Step','要求原 Task 已存在；否则提示先恢复原 Task。'),('永久删除','删除回收条目及其文件副本，不能从 Trash 撤销；专注历史仍保留。')],[1.65,4.85])
h('Unassigned / 无归属')
p('用于承接原 Project 不存在的恢复 Task，不是默认新建区。当前不支持在此新建 Task 或 Step。原 Project 恢复后可选择移回，也可保留无归属；可通过 Task 菜单移动到其他 Project。')
p('最终要求：恢复与迁移保留稳定 ID，不重复创建专注历史；回收站不定时自动清空。普通资料单独删除与 Task/Step 回收不同，参见第 7 章。')

page('14　账户、语言、外观与通知设置')
h('当前本地账户操作')
p('首次启动出现 Welcome，选择 Create an account，输入邮箱和至少 6 字符密码。本地注册立即使用，不发验证邮件。Continue with email / Sign in 用本机已有账户登录。昵称默认取邮箱前缀；Account 页面 Edit profile 可改昵称与邮箱，Sign out 退出。Forgot password 当前只有未接入账户服务的提示，不执行邮件重置。')
p('多个本地账户的工作区与文件以账户 ID 隔离。首次账户可接收旧版遗留工作区，此后账户不能再次接管同一旧数据。它不等于跨设备账户，也不是独立操作系统用户级安全隔离。')
h('设置入口与行为')
table(['设置页','可调整内容'],[
('Reminders & notifications','截止提醒、专注/休息通知、提示音开关、音量。'),('Appearance','Light / Dark；Green、Blue、Pink、Purple、Amber 五种强调色。'),('Language','English / 中文；按钮、提示、日期格式、系统通知应随之切换。'),('About','版本和应用说明。')],[2.3,4.2])
h('界面一致性要求')
b('系统文字全量本地化，用户输入的标题、笔记、文件名、链接不得翻译。新增选择器的动态 aria-label 也需覆盖。')
b('Light 使用浅色背景，Dark 使用深色背景；Windows 右上角按钮区域需跟随主题与弹窗遮罩，不能残留白块。')
b('主要动作、选中态、禁用态要能区分。迁移 Task 的选择高亮应比主按钮绿色浅；不能依赖 Windows 原生蓝色列表。')
h('最终离线版账户要求')
p('按本次交接目标，成品采用单个本地工作空间，不要求邮箱注册和云登录。移除原型登录门槛时必须提供已有多账户数据的选择迁移与导出，不得默认只保留第一份数据。账户页可改为本地资料与数据设置。此处是目标要求，并非当前已经实现。')

page('15　本地保存、备份与恢复')
h('当前保存机制')
p('结构化工作区随 React 状态更新写入 localStorage，文件 Blob 写入 IndexedDB。专注草稿和进行中状态包含在工作区里。正常主窗口卸载前将当前专注保存为暂停，重启后可继续；异常结束的可靠性不能据此保证。')
h('导出备份')
steps(['点击侧栏 Export backup。','应用收集工作区和回收站引用到的本地文件，生成 flownest-backup.json。','文件以 Base64 编入同一 JSON。若发现引用文件缺失，当前导出会报错，不应声称完整备份成功。','妥善保存导出文件；其中包含用户内容，不是加密备份。'])
h('导入备份')
steps(['点击 Import backup，选择 FlowNEST JSON。','确认替换当前工作区，导入不是合并。需要保留当前内容时必须先导出。','应用验证基本结构、还原文件，再替换工作区。完成后检查项目、笔记、资料和历史。'])
h('边界与验收')
p('备份不包含本机账户密码库，不是 Windows 应用安装包。它可以手动转移工作数据，但不构成自动多设备同步。当前逐个导入文件再替换数据不具备完整事务回滚；中途失败可能留下文件副本，需在成品中处理。')
p('浏览器开发版与 Electron 桌面版的数据来源不同，网页里看不到桌面数据不代表丢失。卸载、移动应用目录、清理浏览器缓存与清理应用 userData 的影响必须在正式安装说明中明确。')
h('失败提示')
p('保存失败应告知用户并保留可导出的状态；读入损坏数据时不得自动用空工作区覆盖。当前包含“无法读取保存数据”和导出原始数据入口，接手者要完善自动备份、版本兼容与可回滚恢复。')

page('16　当前技术结构与数据关系')
table(['部分','当前实现'],[
('前端','React 19、JavaScript JSX、Vite 6、lucide-react；入口 src/main.jsx。'),('桌面壳','Electron 41；electron/main.cjs 管理窗口、托盘、提醒；preload.cjs 暴露受限原生接口。'),('状态与业务','model.js 管理工作区规范化、移动、回收、恢复、专注保存。'),('结构化数据','localStorage；按账户保存完整工作区 JSON。'),('文件','IndexedDB flownest-files-v1 / files；键由账户 ID 与文件 ID 组成。'),('Office 文本','mammoth 处理 DOCX 文字提取，不是完整 Word 排版引擎。'),('跨窗更新','storage 事件同步工作区；目前不是数据库事务或冲突合并。')],[1.5,5.0])
table(['实体','关键字段与关联'],[
('Project','id、name、pinned、colorIndex、dueDate、reminderTime。'),('Task','id、project、originalProject、title、steps、notes、resources、stopPoint、next、updatedAt。'),('Step','id、title、done、note、noteDate；嵌套于 Task。'),('Note / Resource','Note 含 id、text、date、step；Resource 含 title、note、fileId 或 url、step。'),('Session','id、date、duration、mode、task、step、summary、next、status、stopPoint、名称快照。'),('Active / Break','计时的 started、accumulated、paused；专注还含 mode、minutes、关联和草稿。'),('Trash / Settings','Trash 保留类型、删除时间、回收载荷；Settings 保存外观、语言、通知及模块顺序。')],[1.5,5.0])
p('以上是现有逻辑字段，不是已经存在的 SQL 表。落地 SQLite 时应映射稳定 ID、外键、排序字段、删除载荷和历史快照，不可仅机械地按界面拆表。')

page('17　交付成品的数据层与桌面要求')
h('必须交付')
b('可离线使用的 Windows 安装包，带正确应用名、图标和版本；不要求接收者安装 Node.js 或运行开发命令。')
b('采用可靠本地数据库，建议 SQLite；附件存放应用管理目录。保留现有 ID 和备份兼容能力，提供 localStorage / IndexedDB 的安全迁移。')
b('本地单工作空间；现有多账户数据必须能选择迁入或分别导出，不静默合并或覆盖。')
b('业务逻辑保留本手册的归属、迁移、回收、专注历史规则；界面沿用已确认前端。')
h('可靠性规则')
p('创建、移动、删除、恢复和备份导入应原子提交。数据库失败不能先删除文件；文件失败不能留下成功提示。提供数据库版本迁移、自动备份、异常日志和损坏数据恢复路径。主窗与小窗写入同一工作区时不能互相覆盖更新。')
p('休眠、锁屏与正常暂停需有一致定义。建议成品在系统休眠时暂停专注、唤醒后由用户继续，休眠时间不算专注；这是目标要求，当前代码尚未证明实现。异常退出后保留最近可恢复检查点，并提示恢复时长，不能暗中把关机时间全计入专注。')
h('提醒与隐私')
p('托盘运行需按本机时间可靠调度，重启后检查错过提醒并明确标识。退出应用后不承诺后台服务提醒。用户数据默认不上传；网页链接只在用户主动点击时访问。是否联网更新不影响离线工作能力。')
h('交付材料')
p('最终源码和锁文件、安装包、数据库结构、迁移说明、运行与打包命令、测试报告、已知限制、数据目录位置、备份恢复说明。界面演示能运行不等于完整交付。云服务、多设备同步与 AI 能力不在本次必交范围。')

page('18　已知缺口与实现状态核验')
p('下表是阅读当前代码发现的事项，供接手者定位；不是本次已经修复的清单。新版本交付前须逐项记录处理结果。')
table(['事项','代码现状与处理要求'],[
('移动目标残留','moveStepTarget 存在于 App 状态，打开新移动弹窗未见重置。再次打开可能保留旧目标；要求每次初始未选中，并重新校验目标有效。'),('选择器状态','删除任务的 Project 展开状态也在 App 层保留；最终应按规定每次默认折叠，选中高亮风格一致。'),('双窗写入','主窗与小窗分别写完整 JSON，可能覆盖彼此更新；改用统一数据入口或事务并进行并发测试。'),('异常与休眠','正常退出有暂停保存；崩溃、强制结束、休眠和系统时间跳变需完善。'),('批量永久删除','当前无二次确认；需加入数量、不可撤销提示和取消路径。'),('已删对象预览','Trash 载荷 sessions 常为空，预览可能没有历史摘要，但独立历史仍在；需区分无记录与当前视图未展示。'),('全文本本地化','依赖运行时 DOM 翻译及字典；新动态文本、aria-label、原生控件和通知均需中英文实测。'),('笔记能力','普通笔记没有通用正文编辑/单删入口；勿承诺已实现。'),('日期与层级','Project / Task 日期无依赖校验；显示与提醒要实测，不新增未商定的自动继承。'),('正式打包','package.json 当前没有完整安装打包脚本；需要正式构建与安装卸载验证。')],[1.35,5.15])
p('另需检查：任务创建后 Step 焦点是否稳定、点击空白关闭草稿、长文本截断、窄窗口及 125% / 150% DPI、小窗最小尺寸、主题下系统窗口按钮的遮罩颜色。当前手册不承诺这些实机验证已全部通过。')

page('19　功能验收清单')
p('每一项均记录：版本、测试环境、步骤、预期、实际、通过/失败、问题编号。使用独立测试数据，不在真实用户内容上测试永久删除。')
table(['编号','步骤与通过条件'],[
('F01','新建 Project → Task → Step；Task 保存后焦点进入 Step；框外点击不产生空 Step。'),('F02','Task 改名、左右插入、拖动跨越邻列再拖回；顺序符合预览，重启保留。'),('F03','勾选、取消 Step，检查 Task 和 Project 进度、完成分组、空 Task 不完成。'),('F04','普通笔记追加；Step 连续保存两条；重开输入为空，旧内容可查；重复提交不重复新增。'),('F05','保存停点和下一步；Cancel 不变，Save 生效；更新停点不篡改历史。'),('F06','添加 PDF、DOCX、图片、文本、链接；预览、下载、改名和删除，原文件不受影响。'),('F07','Project / Task 分别设置、修改、移除日期；中英文输入、非法日期、已过提醒均正确。'),('F08','主窗两种计时、暂停继续、结束、自然到零；有效时长准确，不自动完成 Step。'),('F09','有任务记录停点必填，本次笔记可空；无关联记录可保存；稍后填写只保留一条 pending。'),('F10','大于 10 分钟提供 5 分钟休息，恰好 10 分钟不提供；休息不计入工作。'),('F11','两类选择器的折叠层级正确；展开箭头与选中动作分离，迁移目标不含来源。'),('F12','移动 Step 到另一 Project 的 Task，核对笔记、资料、历史及进行中专注归属。'),('F13','Recovery 按停点或笔记关键词找到 Task；隐藏模块不删除，顺序跨页面一致。'),('F14','小窗独立选择 Task，勾选双窗同步；共享一次专注，关闭小窗不结束。')],[.6,5.9])

page('20　删除、数据与发布验收')
table(['编号','步骤与通过条件'],[
('D01','无 Step Task 删除仅简单确认；有 Step 显示两种处理方案；Cancel 无副作用。'),('D02','迁移全部 Steps 再回收来源 Task：Step 内容随行，来源普通笔记和停点留在回收载荷。'),('D03','回收 Project 再恢复，保留层级、完成状态和附件；无重复历史。'),('D04','先回收 Step，再回收其 Task；Step 恢复应阻止，Task 恢复后可恢复 Step。'),('D05','原 Project 缺失时恢复 Task 到 Unassigned；原 Project 恢复后能选择移回。'),('D06','单个及批量永久删除均确认；仅删除选中内容，取消安全，专注历史仍在。'),('D07','导出含文件和 Trash 的备份，在干净测试工作区恢复，逐项检查内容及预览。'),('D08','损坏 JSON、缺失附件、磁盘满、导入中断不能覆盖有效数据或误报成功。'),('D09','主窗小窗同时勾选或记录，更新不互相覆盖；重复点击不会重复创建。'),('D10','正常退出、强制结束、系统休眠、唤醒分别验证计时恢复和数据持久化。'),('D11','中文/英文、Light/Dark、各强调色、缩放与长名称；用户内容不变，控件不截断。'),('D12','离线安装启动和日常操作；普通用户权限运行；关闭隐藏托盘，Quit 真退出。'),('D13','安装升级保留数据库与附件；卸载的数据保留选项及路径有明确说明。'),('D14','现有原型数据迁移前备份，迁移成功核对数量和内容，失败可回滚。')],[.6,5.9])
h('验收结论的边界')
p('npm test 和 npm run build 通过只能证明相应自动测试与构建通过。必须补充桌面通知、小窗、托盘、文件预览、拖动、异常恢复和安装升级的人工或端到端测试。VALIDATION.md 的既有记录有覆盖边界，不代表本次交接版本已全部验收。')

page('21　完整示例与常见问题')
h('从零走一遍')
steps(['创建 Project“Graduation project”，创建 Task“Literature review”，添加 Steps“Read paper A”和“Compare methods”。','为 Read paper A 添加 PDF 与一条笔记；停点写“第 8 页第二段”，下一步写“比较三篇样本来源”。','从该 Step 开始专注，填写 Session note，暂停并继续，结束后保存记录；确认 Task Notes 未自动增加本次笔记。','打开 Recovery 搜索“样本来源”，进入任务，检查停点、下一步和资料，开始下一次工作。','将一个 Step 移到另一 Task，检查关联内容；回收并恢复该 Task；最后导出备份并在测试环境验证恢复。'])
h('常见问题')
table(['疑问','回答'],[
('为什么计时有记录，统计还是 0？','记录可能是 pending，当前统计只累计 saved；另检查当天日期与分钟舍入。'),('为什么 Step 恢复不了？','先确认原 Task 是否已恢复；不要另建同名 Task 代替原 ID。'),('为什么换电脑登录没有数据？','当前账户仅本机有效；只能手动备份导入，没有云同步。'),('为什么文件加进来却不能预览？','支持存储不等于支持渲染；检查格式、文件副本是否存在。'),('为什么改停点后旧记录没变？','当前停点与专注历史快照分开，这正是预期。')],[2.05,4.45])
page('附录　开发定位与交付文件')
h('运行方式')
p('npm install 安装依赖；npm run dev 为浏览器开发；npm run desktop 先构建再启动 Electron；npm test 为自动测试；npm run build 生成 dist 与 service worker。交付者应使用锁文件可重复安装，并补充安装包构建流程。')
table(['源文件（相对仓库根目录）','定位与核对内容'],[
('src/main.jsx','createTask、createStep、saveRecord、restore、importData，以及移动/删除/日期弹窗。'),
('src/model.js','saveSession、moveStep、deleteTask、deleteStep、restoreItem、normalize 与关联快照。'),
('src/Recovery.jsx、RecoveryPage.jsx','继续工作、Step 详情、模块排序、搜索结果和内容展示。'),
('src/FocusPage.jsx、focusFlow.js','计时视图、休息阈值与暂停累计。'),
('src/widget.jsx、widgetState.js','小窗选择、状态读写、步骤列表。'),
('src/LinkPicker.jsx','专注/笔记关联的搜索、Task/Step 折叠行为。'),
('src/accountStore.js、fileStorage.js','本地账户、工作区键、IndexedDB 附件与备份转换。'),
('electron/main.cjs、preload.cjs','窗口、托盘、原生通知、主题覆盖与 IPC 接口。'),
('src/uiTranslation.js、strings.js、locale.js','系统文本翻译、语言与日期时长格式。'),
('package.json、VALIDATION.md','运行命令和历史验证范围；不是最终产品验收结论。')],[3.0,3.5])
h('交接包建议')
p('本手册、当前完整源码及 package-lock.json、无隐私示例备份、已知问题清单、接手时的版本标识。接手者交回成品时应追加安装包、数据迁移说明及验收结果。不要把本机真实账户库和私人附件混入演示数据。')
p('旧版 docs/FlowNEST功能介绍与逻辑链.md 部分要求已过时，例如专注记录必填项与 Project 日期。接手者应以当前代码核验和本手册的目标要求完成交付，不按旧文档直接覆盖新交互。')

doc.core_properties.title='FlowNEST 功能操作与开发交接手册'
doc.core_properties.subject='Windows 离线桌面应用：功能、操作、业务规则与开发验收'
doc.core_properties.author='FlowNEST'
doc.core_properties.keywords='FlowNEST,交接,操作手册,需求,离线,桌面'
doc.save(OUT/'FlowNEST_功能操作与开发交接手册.docx')
print(OUT/'FlowNEST_功能操作与开发交接手册.docx')
