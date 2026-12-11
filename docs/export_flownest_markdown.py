from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
from pathlib import Path
root=Path('docs')
doc=Document(root/'FlowNEST功能介绍与逻辑链.docx')
lines=[]
for node in doc.element.body.iterchildren():
 if node.tag.endswith('}p'):
  para=Paragraph(node,doc); text=para.text
  if not text: continue
  name=para.style.name
  if name=='Title': lines+=['# '+text,'','更新日期：2026 年 11 月 12 日','']
  elif name.startswith('Heading '): lines+=['#'*(int(name.split()[-1])+1)+' '+text,'']
  elif name in ('List Bullet','List Number'): lines+=['- '+text,'']
  else: lines += [text,'']
 elif node.tag.endswith('}tbl'):
  rows=[[c.text.replace('\n','<br>') for c in row.cells] for row in Table(node,doc).rows]
  for i,row in enumerate(rows):
   lines.append('| '+' | '.join(row)+' |')
   if i==0: lines.append('| '+' | '.join(['---']*len(row))+' |')
  lines.append('')
flow='''```mermaid
flowchart LR
  A[建立项目与任务] --> B[拆分步骤]
  B --> C[关联专注并执行]
  C --> D[保存专注记录]
  D --> E[留下停点和下一步]
  E --> F[任务中断]
  F --> G[返回 Recovery 查看上下文]
  G --> C
```

```mermaid
flowchart TD
  P[Project 项目] --> T[Task 任务]
  T --> S[Step 步骤]
  T --> R[Recovery 恢复面板]
  N[笔记及资料] --> R
  F[独立专注历史] -->|可关联任务或步骤| R
  T -->|删除结构| X[回收站]
  S -->|连同笔记资料| X
  F --> H[删除关联对象后仍保留名称和时长]
```

'''
text='\n'.join(lines).replace('## 三 功能逻辑链\n\n','## 三 功能逻辑链\n\n'+flow)
path=(root/'FlowNEST功能介绍与逻辑链.md').resolve(); path.write_text(text,encoding='utf-8')
assert len(text)>5500
for term in ['截止日期','统计','本地账户','停点','回收站','逻辑链','老师可能追问','云同步']:
 assert term in text,term
print('Verified paragraphs:',len(doc.paragraphs),'tables:',len(doc.tables),'characters:',len(text))
print(str(path))
