# 脆皮捏捏 · Cuipi Nienie

[English](README.en.md)

在浏览器里按破小番茄、捏开开心果脆巧，或把桂花酿里的圆子慢慢压扁。鼠标按住或者手指按下去就是捏。

<p>
  <img src="assets/thumbnails/tomato.png" width="80" alt="袋装小番茄">
  <img src="assets/thumbnails/chocolate.png" width="80" alt="开心果脆巧">
  <img src="assets/thumbnails/apple.png" width="80" alt="红苹果切片">
  <img src="assets/thumbnails/egg.png" width="80" alt="爆浆鸡蛋">
  <img src="assets/thumbnails/seal.png" width="80" alt="小海豹奶糖">
  <img src="assets/thumbnails/osmanthus.png" width="80" alt="桂花酿">
</p>

捏捏盒里有九款，分别是袋装小番茄、桂花酿、开心果脆巧、樱花冻、焦糖布丁、西瓜冰、红苹果切片、爆浆鸡蛋和小海豹奶糖。

## 在线游玩

<https://ucuaoioooq.github.io/cuipi-web/>

纯静态网页，不需要安装任何东西，手机浏览器打开链接就能玩。

## 本仓库说明

本仓库基于 [AhoStudio/cuipi-nienie](https://github.com/AhoStudio/cuipi-nienie) 修改而来，许可证与版权归原作者，见[许可证](#许可证)一节。当前改动：

- **移除了摄像头手势输入**，只保留鼠标、触屏和键盘操作。相应的手势识别模块、骨架预览、录制入口和 7.5 MB 手部识别模型一并删除，页面加载更快、完全离线可用。
- 增加三款甜点和六种桌面，各款有独立的材质音效和手感设置。
- 桂花酿的碎壳在移动、旋转之后按顶点检查袋边与膜面。

## 快速开始（本地运行）

在 GitHub 仓库页点 **Code → Download ZIP**，下载后**完整解压**，不要在压缩包里直接双击。

推荐按下面的方式启动一个本地服务再玩。直接双击 `app/index.html` 也能打开，但 3D 引擎会改从网上加载。

### Windows

双击根目录的 **`start.bat`**，浏览器会自动打开游戏。

- 直接按住画面中的捏捏即可。
- 再次双击 `start.bat` 会重新打开正在运行的游戏，不会重复启动。
- 默认端口 8765 被占用时，会自动换一个端口，启动窗口里会显示新地址。
- 关闭那个黑色的启动窗口，游戏服务就停止了。

### macOS / Linux

需要 Python 3.7 或更新版本。在项目根目录运行：

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory app
```

然后在浏览器打开 <http://127.0.0.1:8765/>。

## 怎么玩

- 在捏捏盒切换款式。手机上可以横向滑动底部一排，或点标题两侧的箭头。
- 选择擀面杖后上下滚压。木槌点按敲一次，长按连击。星星压模会同时按下五个点。用手指工具可以双指拉开苹果。
- **调参**里可以改变各款的稠度或阻力、填充高度和脆壳手感。带「重塑」的参数松手后会重新生成当前款。桂花酿可以直接调整液面。参数按款式分别保存在当前浏览器。
- 在右上角点调色盘切换桌面。
- **鼠标 / 触屏**：按住捏捏就会往下压。压到一定程度脆皮会裂开，露出里面的软芯；裂开以后按住拖，能把软芯推着走。
- **红苹果切片**：底部可以切换 1 至 5 片。用两根手指按住左右两侧，慢慢往外拉；叠了好几片时，抓住底片露出的边缘可以把整叠一起拉长。电脑上按住 **Shift**，用鼠标把一侧往外拖。松手后每一片都会保留拉开的长度和捏痕，点「重新叠放」复原。

## 发布到网上（GitHub Pages）

项目是纯静态网页，可以直接用 GitHub Pages 托管，别人用手机浏览器打开链接就能玩。

1. 进入仓库的 **Settings → Pages**。
2. **Source** 选 **Deploy from a branch**，分支选代码所在分支，目录选 **/(root)**，保存。
3. 等一两分钟，页面上会出现 `https://<用户名>.github.io/<仓库名>/` 形式的链接，发给朋友即可。

根目录的 `index.html` 会自动跳转到 `app/`。[GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 项目结构

```text
.
├── start.bat                 Windows 一键启动
├── index.html                GitHub Pages 首页，自动跳转到 app/
├── app/                      游戏网页本体（直接部署这个目录即可）
│   ├── index.html            游戏主页面
│   ├── style.css
│   ├── src/
│   │   ├── main.js           启动、选款、重置与主循环
│   │   ├── feedback.js       声音与震动反馈
│   │   ├── framing.js        镜头取景
│   │   ├── input/            鼠标、触屏与键盘输入
│   │   ├── physics/          按压、软体网格、黏土、蜡壳与材质
│   │   └── toys/             九款玩具，catalog.js 是款式配置
│   ├── previews/             苹果与桂花酿的独立模型预览（单文件，可直接下载打开）
│   └── vendor/               Three.js（含许可证）
├── assets/                   美术与建模素材（游戏运行时不读取这个目录）
│   ├── thumbnails/           六款玩具的缩略图
│   ├── apple/                红苹果切片的 GLB 模型和美术参考
│   ├── osmanthus/            桂花酿的 GLB 模型、参考图
│   │   └── modeling/         桂花酿的建模源码（Python）和预览页源码
│   └── seal/                 小海豹奶糖参考图
├── tools/
│   ├── local_server.ps1      start.bat 使用的本地服务
│   └── mobile/               手机局域网调试
└── tests/                    物理与模型回归测试
```

## 开发

### 修改款式

桌面和工具见 `app/src/studio.js`，调参默认值见 `app/src/dev/tune.js`。改名称、配色或玩法提示，从 [`app/src/toys/catalog.js`](app/src/toys/catalog.js) 入手。单款的形状、绘制和交互在 `app/src/toys/` 下同名的文件或子目录里。

### 模型预览

- [`app/previews/osmanthus.html`](app/previews/osmanthus.html)：桂花酿预览，游戏里的桂花酿也直接用这个文件。由建模脚本生成，不要手动改。
- [`app/previews/apple-model.html`](app/previews/apple-model.html)：苹果模型的单文件预览，可单独下载。
- [`app/src/toys/apple/preview.html`](app/src/toys/apple/preview.html)：苹果预览的开发版，直接引用游戏源码，改完刷新就能看到当前模型和材质。

### 运行测试

需要 Node.js（建议 20 或更新版本），不需要安装任何依赖。在项目根目录运行：

```sh
npm test
```

或者直接 `node --test`。测试覆盖软体物理、苹果拉伸、小番茄碎皮和桂花酿模型。

### 重新生成桂花酿模型

成品 `assets/osmanthus/osmanthus.glb` 和 `app/previews/osmanthus.html` 已经生成好，只有修改建模源码时才需要重建。在项目根目录运行：

```sh
python3 -m pip install -r assets/osmanthus/modeling/requirements.txt
python3 assets/osmanthus/modeling/build.py
```

- 重建会同时更新 GLB 和预览页。
- 只改了着色器或预览逻辑时，加上 `--viewer-only`，复用现有 GLB，只重新打包预览页。
- Windows 可以把 `python3` 换成 `py -3`。
- 建模要用中文字体画模型上的标签文字，默认找 Windows 上的楷体（`STKAITI.TTF`、`simkai.ttf`）。找不到时，在运行前把环境变量 `CUIPI_FONT` 设为本机中文字体文件的完整路径。

## 许可证

**本项目禁止商用。** 代码和素材以 [PolyForm Noncommercial 1.0.0 许可证](LICENSE) 发布：可以出于非商业目的使用、修改和分发，分发时需附上许可证和版权声明。商业使用须事先取得 AhoStudio 的书面授权。第三方组件沿用各自的许可证，见下文。

## 第三方组件

- **Three.js r160（0.160.0）** 及 RoomEnvironment，MIT 许可证。[随附许可](app/vendor/three-r160/LICENSE) · [上游版本](https://github.com/mrdoob/three.js/tree/r160)
