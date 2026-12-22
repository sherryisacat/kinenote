# KineNote 第三方声明与署名 / Third-Party Notices

本项目代码采用 **MIT** 许可（见 `LICENSE`）；3D 解剖模型采用 **CC BY-SA 4.0** 许可
（见 `LICENSE-MODELS.md`）；第三方软件组件保留各自的许可（见 `vendor/`）。

## 1. 3D 解剖模型（CC BY-SA 4.0）

文件：`muscular.glb`、`skeletal.glb`、`joints.glb`

原始署名（逐字保留）：

    -"BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan"

    -"Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0"

来源与改编说明：

- 上述模型来自 [3d-anatomy](https://github.com/nqwrc/3d-anatomy) 项目的
  `public/models/muscular.glb`、`skeletal.glb`、`joints.glb`，由 BodyParts3D 与
  Z-Anatomy 工作派生。
- 本仓库中模型二进制文件未做修改；KineNote 在运行时重新着色、按系统分组、添加中文
  名称和区域标记，并对模型进行渲染，截图与衍生渲染同样按 CC BY-SA 4.0 共享。
- `docs/` 目录中的截图包含这些模型的渲染结果，同样保留上述署名。
- 本仓库仅分发三项文件 `muscular.glb`、`skeletal.glb`、`joints.glb`，不包含
  [3d-anatomy](https://github.com/nqwrc/3d-anatomy) 上游仓库中的其他模型或部件
  （例如 `nervous.glb`、`visceral.glb`）。这三项模型均以 CC BY-SA 4.0 共享并保留上述署名。

### Wikipedia 结构定义

上游 Z-Anatomy / 3d-anatomy 项目的说明中，解剖结构定义（descriptions）来自 Wikipedia
贡献者，许可为 CC BY-SA 3.0 及 GFDL（https://en.wikipedia.org/wiki/Wikipedia:Copyrights）。
本应用当前只使用模型中的结构名称和其中文译名，不嵌入 Wikipedia 的定义正文；如后续
加入或复用这些定义文字，必须保留本署名并遵循相应许可。

## 2. 第三方软件

| 组件 | 用途 | 许可 | 许可文件 |
| --- | --- | --- | --- |
| three.js r160 | 3D 渲染 | MIT | `vendor/Three.js-LICENSE.txt` |
| GLTFLoader / BufferGeometryUtils（three.js 示例模块） | glTF 加载与几何工具 | MIT | `vendor/Three.js-LICENSE.txt` |
| Draco decoder | 解码压缩模型 | Apache License 2.0 | `vendor/DracoLicense.txt` |
| Lucide icons（含部分 Feather 图标） | 界面图标 | ISC（部分 MIT） | `vendor/LucideLicense.txt` |
| markdown-it 14.1.1 | 消息 Markdown 排版 | MIT | `vendor/MarkdownLicense.txt` |

Three.js 的 MIT 版权声明保留在 `vendor/Three.js-LICENSE.txt`；Draco、Lucide、markdown-it
的完整许可文本分别保留在 `vendor/` 中对应文件。

## 3. 许可链接

- BodyParts3D：https://lifesciencedb.jp/bp3d/
- Z-Anatomy：https://www.z-anatomy.com/
- 3d-anatomy：https://github.com/nqwrc/3d-anatomy
- CC BY-SA 4.0：https://creativecommons.org/licenses/by-sa/4.0/legalcode
- Wikipedia 版权说明：https://en.wikipedia.org/wiki/Wikipedia:Copyrights
- three.js：https://threejs.org/
- Draco：https://github.com/google/draco
- Lucide：https://lucide.dev/
- markdown-it：https://github.com/markdown-it/markdown-it

## 4. 免责声明

本项目是训练记录与解剖可视化辅助工具，不是医疗器械，不用于诊断、治疗或临床决策。
模型和界面仅用于学习与沟通，任何运动或术后恢复决定应咨询合格的医疗专业人员。
