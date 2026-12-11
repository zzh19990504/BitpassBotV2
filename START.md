# 执行入口

新电脑首次启动、分段反馈和版本恢复见[新电脑落地手册](new-computer.md)。运行回执保存在 handoff/runs/；夜间回执按技能写入 handoff/nightly/。

面向客户的会话从[助手 Bot 对话框架](assistant-bot.md)进入。资料学习和试点任务由运行电脑分别启动。
产品知识包含「产品资料学习」与「传感器原理学习」。收到讲义或原理培训文件，读取 .workbuddy/skills/sensor-learning/principles.md，再将学到的原理关联已有产品。产品资料首次学习的品牌顺序照常执行。
学习新资料或收到新版手册、纠错反馈时，先读取 .workbuddy/skills/sensor-learning/SKILL.md。试点先按学习技能核实原件，再用选型技能回答客户问题。
以本文件所在目录为项目根目录。「首次学习」从松下第一本样册开始或按学习进度续跑；「更新资料」按资料索引识别变化；「夜间复核」在本轮时间预算内自行选题并写日期回执。这三个入口执行学习技能。只有指定「首轮选型试点」时，才读取 tasks/001-pilot.md 和 .workbuddy/skills/sensor-selection/SKILL.md。
先检查当前任务的进度和回执。选型试点使用 handoff/runs/001-result.md。复用仍然有效的记录，针对新增或变更的资料更新受影响的证据，保留已确认的现场反馈。
只有当前任务要求的材料才纳入本轮。原件存放于 raw/；系列卡及来源索引写入 knowledge/；本轮实际结果写入 handoff/。若缺原件或不能读图，照常完成可核部分，并在回执中记录具体缺项。
