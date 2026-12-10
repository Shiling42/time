# 时光机：shilingliang.com 在更早的年代

主页 [shilingliang.com](https://shilingliang.com) 页脚的蓝色电话亭是一台时光机：点一下，它会飞到本站在更早某一年的样子，每一站都是那个年代最有代表性的网页形态。这个仓库放全部四站和时刻表：

| 年份 | 形态 | 地址 |
|---|---|---|
| 1993 | 最早的网页：九十年代初工作站的浏览器窗口里的一份超文本文档 | /time/1993/ |
| 1997 | 课题组主页：九十年代后期桌面电脑的浏览器窗口里的学术主页 | /time/1997/ |
| 2007 | 博客：蓝天、玻璃和气泡的样子 | /time/2007/ |
| 2012 | 论坛：当年中文论坛的默认样式 | /time/2012/ |

/time/ 本身是时刻表：列出所有年份。没有 JavaScript、或者系统设置了"减少动态效果"时，电话亭直接带人来这里。

1993、1997 和 2012 的样子都照着当年真实网页的存档做，不凭印象。依据的资料在 `research/`：每一年一份（存档地址、尺寸、颜色、字体、当年的措辞），另有两份讲当年的浏览器窗口和文字渲染。这些资料只留在本机，不入库（克隆下来的仓库里没有 `research/`），因为里面有本机的路径和调研时的工作记录。

## 维护流程

<img src="docs/1-overview.svg" width="880" alt="全体图：主站仓库把全部内容整理成 content.json，time 仓库只放四个年代的外观、友情链接和音乐；两边推送后由 GitHub Pages 发布；访客打开某一年时，浏览器先载入这一年的外观，再读取主站的 content.json，并载入主站的时光机和动图">

主站每次推送，GitHub Pages 都会用主站自己的模板把全部内容整理成 `/content.json`。每一年的页面每次被打开，都在访客的浏览器里读这份文件，所以主站改了什么，四个年代下次打开就有什么，中间不需要任何同步。

<img src="docs/2-where.svg" width="880" alt="想改什么，改哪里：论文、新闻、讲座、招生、成员、名字、标题、简介、动图、电话亭和飞行动画都在主站改，四个年代自动跟上；某一年的样子、友情链接和音乐在 time 仓库改，主站不用动；给 content.json 加字段只改主站；加一年或去掉一年、改名或删掉 content.json 的字段要两边一起改">

两个仓库之间只靠 `content.json` 的字段名和主站的 `_data/eras.yml`（时光机的站点列表）连着。

<img src="docs/3-steps.svg" width="880" alt="改完以后怎么做：A 只改内容，改主站、检查、推送主站，全都更新；B 改某一年的样子、链接或音乐，改 time 仓库的文件、本机预览、看效果、核对、推送 time；C 改 content.json 的字段，主站改 content.json 并在本机构建，time 改 core.js 和 2007/aero.js，用本地主站预览，核对，先推主站，再推 time">

### 出了问题看这里

| 看到的现象 | 多半是因为 | 怎么办 |
|---|---|---|
| 页面只有一行"内容没有载入"或一片空白 | 主站还没有 `content.json`，或者它不是合法的 JSON | 打开 https://shilingliang.com/content.json 看看；在主站本机构建后，用 `python3 -m json.tool _site/content.json` 检查 |
| 某一栏空了，或者出现 `undefined` | `content.json` 的某个字段改了名或删了 | 按图 3 的 C，把 `core.js` 或 `2007/aero.js` 里用到它的地方改过来 |
| 动图不见了（1997、2007、2012） | 主站的 `assets/js/figures/machines.js` 改了名或换了接口 | 改 `core.js` 和 `2007/retro.js` 里的 `figure()` |
| 音乐盒不响 | `2007/music/list.json` 写的文件名和 `2007/music/` 里的文件对不上 | 运行 `node dev/check.mjs`，它会列出取不到的文件 |
| 友情链接整块不见了 | `links.json` 写坏了，比如多了一个逗号 | `python3 -m json.tool links.json` 会指出错在哪一行 |
| 点时光机直接打开时刻表，不飞 | 系统开了"减少动态效果"，或者点的时候按着修饰键 | 这是设计如此 |
| 飞到一站时闪一下别的颜色 | 主站 `_data/eras.yml` 里这一年的 `sky` 和这一页首屏的颜色不一样 | 把 `sky` 改成这一页 `html` 的背景色 |
| `node dev/check.mjs` 说找不到 Chrome | 本机没有 Google Chrome | 装上 Chrome，或者设 `CHROME=/path/to/chrome` |

## 内容怎么同步

这里**不存任何内容**。每一站每次打开时都从主站读取 `/content.json`（主站每次推送都会重新生成），所以主站加了论文、讲座、新闻，四个年代自动跟着更新，这个仓库什么都不用改。不属于主站的只有两份清单：

- `links.json`：友情链接，每项一个名字和网址，各年共用。论坛的友情链接只放课题组自己，不列别人的名字。
- `2007/music/list.json`：2007 年博客音乐盒的曲目单（见下）。

1993、1997 和 2012 共用 `core.js`：读取内容，整理成同一个模型（栏目、条目、日期写法、计数），以及接上时光机；每一年只负责排版和"家具"（标签、小部件）。2007 的博客自成一套（`2007/aero.js` 和 `2007/retro.js`），读的是同一份 `content.json`。

主站 `content.json` 增加字段不影响这里。改名或删除字段时，在整个仓库里搜这个字段名，每一处都改，包括 `dev/check.mjs` 里的清单：

```bash
grep -rn 字段名 --exclude-dir=research .
```

然后先发布主站，再发布这里。`content.json` 开头的 `format` 是 1；主站做这种不兼容的改动时把它改成 2，`dev/check.mjs` 就会报错，提醒这里跟着改（改好后把 `dev/check.mjs` 里的 1 也改成 2）。

## 时光机怎么飞

- 站点列表在主站的 `_data/eras.yml`：年份、名称、地址，以及该页首屏的颜色（`sky`，飞行结束时铺满屏幕的颜色，和页面一致才不会闪一下）。主站把这个列表写进页脚电话亭的链接，也写进 `content.json` 的 `eras`。
- 每一站都藏着一台时光机，要找一下才看得到，样子随年代变：
  - 1993：每份文档签名下面一张带蓝框的电话亭小图（当年作为链接的图片都带这圈边框）；
  - 1997：页面最下面 "Best viewed with" 小徽章旁边的电话亭图标；
  - 2007：横幅天空里的一个气泡，电话亭在气泡里；
  - 2012：每层楼作者栏里的一枚"时光机"勋章。

  鼠标移上去，1993 和 1997 的状态栏显示它的地址，2007 和 2012 冒出它的名字。1993 的 Close Window 按钮也会带人坐上时光机。时光机不写进菜单。
- 点一下，调用主站的 `assets/js/modules/timemachine.js` 和 `assets/js/lib/timeflight.js`：随机飞往另一站（全部去过一遍之前不重复），或者飞回现在。往过去飞年份倒数，往未来飞年份正数。
- 飞行动画有四种，每次随机挑一种，四种都飞过一遍之前不重复：钟面隧道、年份之河、逆着时间箭头（灰点先从电话亭里涌出再倒流回去）、漂着钟表的隧道。
- 刚被时光机送到的那一下（`core.js` 的 `arrival()`），1993 和 1997 会放一段当年的"载入"：1993 的状态栏报告传输的字节数（是 content.json 的真实大小），1997 的状态栏写"Connect: Host … contacted"，图片晚一步出现，最后"Document: Done."。两秒以内；按任意键或点一下立刻结束；减少动态效果时直接显示。

## 新增或去掉一年

1. 在这里新建文件夹 `<年份>/`（`index.html`、`style.css`、`app.js`），页面支持 `?all`（全部展开），并藏一台时光机：一个链接，交给 `core.js` 的 `timeMachine()`。
2. 在时刻表 `index.html` 里加一行；在这份 README 开头的表格和"时光机怎么飞"的清单里加上这一年。如果这一年不列朋友的名字，把年份加进 `dev/check.mjs` 的 `NO_FRIENDS`。
3. 运行 `node dev/check.mjs`，没有问题再发布这个仓库。
4. 在主站 `_data/eras.yml` 加一条（`sky` 写成带引号的 `"#rrggbb"`，填这一页首屏的颜色），并在主站的 `_docs/design-manual.md` 7.19 和 `_docs/maintenance.md` 第 5 节的年份清单里加上它；发布主站。

去掉一年：先删主站 `eras.yml` 里那一条并发布主站，再删这里的文件夹、时刻表那一行和 README 里提到它的地方，然后发布这里。

设计新的一年要先调研当年真实的网页存档，这一步需要人或者能力强的模型；其余步骤照上面做即可。

## 本地预览和检查

需要 Node 22 以上和 Google Chrome，不用安装任何东西。

发布这个仓库之前，运行：

```bash
node dev/check.mjs
```

它自己开一个本机预览，对照线上主站的 `content.json` 检查，最后关掉预览。它会核对：`content.json` 有没有这里要读的字段；`links.json` 写得对不对；主站列的站点、这里的年份文件夹和时刻表是否一致；每一年的页面上是否有 `content.json` 的全部文字、有没有露出 `undefined`、时光机接上没有；主站的时光机脚本、动图、字体和 2007 的曲子取不取得到。最后一行写"All checks passed."才算通过；有问题它会一条条说明。

改了主站 `content.json` 的字段时，先在主站本机构建（`_site` 文件夹），再对照它检查：

```bash
node dev/check.mjs --site ../shiling42.github.io/_site
```

想在浏览器里看：

```bash
node dev/serve.mjs                       # 线上内容，打开 http://localhost:4820/time/
```

```bash
node dev/serve.mjs ../shiling42.github.io/_site 4821   # 主站的本地构建，打开 http://localhost:4821/time/
```

```bash
node dev/shot.mjs "http://localhost:4820/time/1997/" shot.png --phone   # 截图看效果
```

在地址后加 `?all`，页面会把所有栏目、所有条目一次全部展开，检查就是这样做的。`dev/plain.html` 是不带任何样式、直接列出整个内容模型的最短页面。

## 文件

| 文件 | 是什么 |
|---|---|
| `index.html` | 时刻表（/time/），列出所有年份 |
| `core.js` | 1993、1997、2012 共用：读取内容、整理成同一个模型、接上时光机 |
| `1993/` `1997/` `2012/` | 各一年：`index.html` 是骨架，`style.css` 是样子，`app.js` 排版并做小部件 |
| `2007/` | 博客：`index.html`、`aero.css`、`aero.js`（读取内容并排版）、`retro.js`（日期、计数、月历、音乐盒、动图）、`aurora.svg`（天空）、`music/` |
| `links.json` | 友情链接，各年共用 |
| `docs/` | 上面的三张图 |
| `dev/check.mjs` | 发布前的检查（见上） |
| `dev/serve.mjs` | 本机预览，地址和线上一样 |
| `dev/shot.mjs` | 截图 |
| `dev/plain.html` | 不带样式、列出整个内容模型的页面 |
| `.nojekyll` | 让 GitHub Pages 原样发布这些文件 |
| `CLAUDE.md` | 给接手维护的 AI 的简要说明 |

## 2007 年博客的音乐盒

音乐盒里是 Marbles 房间（https://shilingliang.com/marbles/）的四首原创曲子：午后（Afternoon）、夏天（Summer）、空教室（Empty classroom）和摇篮曲（Lullaby），按这个顺序轮流播放，只在点击之后才响。曲子由 Claude 在作者的指导下作曲和混音；古筝、二胡和梆笛的音色来自免费的 DSK Asian DreamZ SoundFont，其余乐器来自 S. Christian Collins 的 GeneralUser GS，由 FluidSynth 渲染。每个文件的开头和结尾各多出一秒，是为循环播放留的，播放器会跳过这两段。曲目单 `2007/music/list.json` 写着每首的文件、标题、从第几秒放起、放多长。

## 规矩

- 页面不含主站内容，主站文字一字不改；加上去的只是"家具"。
- 不编造事实和数字：计数要么是内容本身的真实数量，要么是本机浏览器自己的记录，并且写明。
- 不用任何真实产品或机构的名称、标志；图标和装饰都自己画。
- 不从别的网站加载任何东西（字体、图片、脚本）。
- 页面要求搜索引擎不收录（`noindex`），让搜索结果里出现的是主站。
- 键盘可用，手机上不横向滚动，尊重"减少动态效果"。

## 发布

GitHub Pages 发布 `main` 分支的根目录（有 `.nojekyll`，文件原样发布）。同一账号的主页设置了域名 shilingliang.com，所以这个名叫 `time` 的仓库出现在 https://shilingliang.com/time/ 。主站仓库里不要建名叫 `time` 的顶层文件夹。

Made with Claude (Anthropic).
