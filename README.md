# KineNote

**KineNote 是一个把「三维人体解剖」「AI 训练助手」「训练记录与恢复趋势」放在一起的本地网页应用。**  
它适合用来记录训练和身体感受：描述不适位置后，左侧解剖图会定位到相关区域，点选肌肉可以把更精确的部位送回对话；训练记录可以保存、查看热力图和趋势，也可以让大模型读取近 7 天或 30 天的训练情况生成分析报告。

> 仅用于记录、学习与沟通，不是医疗器械，不能替代医生、康复师或教练的判断。

![KineNote 主界面](docs/screenshot-home.png)

*主界面截图包含经重新渲染的解剖模型，按 CC BY-SA 4.0 共享：BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan；Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0。*

## 功能

- **三维解剖视图**：可旋转、缩放、分区聚焦；支持肌肉 / 透视 / 骨骼图层，以及深层结构穿透点选（如胸小肌、梨状肌）。
- **文字 ↔ 人体图联动**：输入「左侧腹股沟疼」等描述会定位到对应区域；点选一个或多个肌肉后，部位标签随消息一起发送。
- **部位搜索与邻近结构**：支持中文或模型原英文名检索；选中后可查看邻近结构、单独查看所选肌肉。
- **AI 训练助手**：支持本地规则模式，以及 OpenAI / DeepSeek / 通义千问 / Gemini / Claude 的 API 接入；回复支持 Markdown 排版和中断后续写。
- **训练登记前置**：输入框下方直接打开登记卡片，从输入草稿预填日期、项目、时长、RPE、疲劳和睡眠，确认后保存，不发送对话消息；表单内支持搜索不适部位。
- **训练分析报告**：输入「分析下我近 7 天的训练情况」或「近 30 天的训练情况」，读取已确认的训练记录；在线模型会先确认再发送明细，本地模式直接生成统计报告。
- **历史热力图**：按近 7 / 30 / 90 天或全部查看对话提及与标记不适的部位分布。
- **个人身体档案**：保存身高、体重、体脂、目标、手术/伤病限制等；默认只存本机，授权后才随在线对话发送。
- **训练负荷与恢复趋势**：记录 RPE、次日疲劳、睡眠，按周汇总负荷（分钟 × RPE）。
- **导出**：可把当前对话导出为 Markdown 或 Word（`.docx`）。

## 截图

### 训练登记卡片（从输入草稿预填）

![训练登记卡片](docs/screenshot-registration.png)

*截图里的模型渲染按 CC BY-SA 4.0 共享，署名见下方 Licensing。*

### 近 30 天训练报告（本地模式）

![训练分析报告](docs/screenshot-report.png)

*截图里的模型渲染按 CC BY-SA 4.0 共享，署名见下方 Licensing。*

## 快速开始

环境要求：Python 3.10+，以及启用 WebGL / 硬件加速的新版 Chrome 或 Edge。运行不需要 npm、pip 或在线下载模型。

1. 解压整个 `KineNote` 文件夹到本地目录，不要直接在压缩包里运行。
2. 启动本地服务：
   - Windows：双击 `start.bat`
   - macOS / Linux：在项目目录运行 `python3 server.py`
3. 浏览器打开 `http://127.0.0.1:8000/`。如果端口被占用，运行 `python server.py --port 8181`。
4. 用 `Ctrl+C` 停止服务。不要直接双击 `index.html`。

手机不能直接访问电脑的 `127.0.0.1`；若需局域网访问，需要让电脑和手机处于同一 Wi-Fi，并让服务监听局域网地址，同时放行对应 Host/Origin 校验（当前版本默认只允许本机访问）。

## 使用提示

- **看人体图**：拖动旋转、滚轮/双指缩放、`Shift` 拖动或右键拖动平移；右侧工具条可搜索、翻转、复位和缩放。左上角可切换全身、肩颈、胸背、髋、臀、膝等分区。
- **定位不适**：在输入框写「昨天练了臀腿，左侧腹股沟有点酸」等内容，图会联动；也可以直接点击模型肌肉，或点击「邻近结构」细化。点选标签上的 × 可移除，点「单独查看」隔离所选结构。
- **登记训练**：在输入框下方点「登记训练」→ 检查预填内容 → 保存。训练负荷 = 时长（分钟）× RPE（1–10）。
- **生成报告**：输入「分析下我近 7 天的训练情况」或「分析下我近 30 天的训练情况」。报告只统计已保存的训练；在线模型会在发送明细前先确认。
- **趋势与热力图**：顶部「趋势」查看负荷、疲劳、睡眠；人体图上方「热力图」按时间范围查看历史提及或标记不适。
- **模型设置**：右上角「模型设置」填写服务商、模型 ID 和 API Key；密钥只保存在当前页面内存中，不写入对话或训练记录。刷新后回到本地模式。
- **导出手记**：右上角「导出」可编辑内容后下载 Markdown 或 Word。

## 数据与隐私

- 对话、个人档案、训练记录保存在当前浏览器的 `localStorage`（键名如 `kinenote-v1`、`kinenote-profile-v2`、`kinenote-sessions-v2`），不会自动上传或跨设备同步。
- 在线模式需由本机服务把当前对话、选中部位和（已授权共享的）档案/训练摘要转发到所选模型服务商；产生费用和数据处理以服务商条款为准。
- 只在本机监听，默认不允许外网或局域网访问。请勿把本机服务直接暴露到公网。

## 目录结构

```
KineNote/
├── index.html              # 页面结构
├── style.css / journal.css # 样式
├── app.js                  # 界面交互与对话
├── atlas.js                # 三维解剖视图
├── coach.js                # 本地规则助手
├── journal.js              # 档案、训练登记、趋势、热力图
├── training.js             # 训练草稿解析与报告统计
├── messages.js             # Markdown 渲染与响应解析
├── terms.js                # 解剖结构中文名称对照
├── server.py / start.bat   # 本地 Python 服务与启动脚本
├── muscular.glb            # 肌肉模型（CC BY-SA 4.0）
├── skeletal.glb            # 骨骼模型（CC BY-SA 4.0）
├── joints.glb              # 关节/韧带模型（CC BY-SA 4.0）
├── vendor/                 # three.js、Draco、Lucide、markdown-it 及各自许可
├── docs/                   # README 截图
├── LICENSE                 # 代码 MIT 许可
├── LICENSE-MODELS.md       # 3D 模型 CC BY-SA 4.0 许可与署名
├── NOTICE.md               # 第三方声明与署名
└── 使用说明.md             # 详细中文说明
```

## Licensing

**代码采用 MIT 许可；3D 模型采用 CC BY-SA 4.0 许可；原出处与完整署名见 `NOTICE.md`。**

- **代码**：KineNote 的 HTML、CSS、JavaScript、Python、文档等源代码按 **MIT License** 发布，全文见 [LICENSE](LICENSE)。
- **3D 解剖模型**：`muscular.glb`、`skeletal.glb`、`joints.glb` 以及由这些模型渲染生成的截图（`docs/`）按 **Creative Commons Attribution-ShareAlike 4.0 International（CC BY-SA 4.0）** 发布，说明见 [LICENSE-MODELS.md](LICENSE-MODELS.md)。
  - 派生模型、渲染或改编作品必须继续按 CC BY-SA 4.0 共享，保留原始署名并注明修改。
- **原始署名（必须保留）**：

  ```
  -"BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan"

  -"Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0"
  ```

  - 模型出处：[3d-anatomy](https://github.com/nqwrc/3d-anatomy)（`public/models/muscular.glb`、`skeletal.glb`、`joints.glb`）。
  - 本仓库只分发上述三个模型（`muscular.glb`、`skeletal.glb`、`joints.glb`），按 CC BY-SA 4.0 共享；完整说明见 [NOTICE.md](NOTICE.md)。
- **截图与 demo 说明**：`docs/` 中的截图包含上述模型的重新渲染结果，同样按 CC BY-SA 4.0 发布，并保留 BodyParts3D / Z-Anatomy 署名。
- **Wikipedia 结构定义**：上游项目将解剖结构定义归于 Wikipedia 贡献者（CC BY-SA 3.0 与 GFDL）；本应用目前只使用结构名称和中文译名，未嵌入定义正文。若后续复用定义文本，请保留相应署名与许可。
- **第三方软件**：
  - three.js（MIT）：`vendor/Three.js-LICENSE.txt`
  - Draco decoder（Apache License 2.0）：`vendor/DracoLicense.txt`
  - Lucide icons（ISC，部分图标来自 MIT 许可的 Feather）：`vendor/LucideLicense.txt`
  - markdown-it（MIT）：`vendor/MarkdownLicense.txt`

> 本项目用于教育与一般训练记录，不是医疗器械，不用于诊断、治疗或临床决策。

## 免责声明

运动与术后恢复存在个体差异。应用中的定位、统计和模型回复仅供记录与沟通参考，不能替代医生的诊断或康复师的评估。如出现胸痛、呼吸困难、晕厥、明显无力、关节卡住、持续肿胀发热等症状，请及时就医。
