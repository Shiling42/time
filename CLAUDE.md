# 给维护这个仓库的 AI

先读 `README.md`：三张图讲清了改什么、在哪改、改完怎么做，"出了问题看这里"列了常见的毛病。

- 这个仓库只放四个年代的外观（`1993/` `1997/` `2007/` `2012/`）、未来一站（`future/`）、时刻表（`index.html`）、友情链接（`links.json`）和 2007 年博客的曲子（`2007/music/`）。所有内容都在主站仓库（shiling42.github.io），四个年代打开时在浏览器里读主站的 `/content.json`。
- 主站加论文、新闻、讲座、招生：这里什么都不用做。
- 这里能改的：某一年的样子、`links.json`、`2007/music/`。改完运行 `node dev/check.mjs`，最后一行是 "All checks passed." 才能提交和推送；不通过时按它说的改，不要去改检查本身来让它通过。
- 主站 `content.json` 的字段改名或删除：在这里运行 `grep -rn 字段名 --exclude-dir=research .`，每一处都改，包括 `dev/check.mjs` 里的清单；先推主站，再推这里。
- 不要动：这些页面按地址载入的主站文件（`/assets/js/modules/timemachine.js`、`/assets/js/lib/timeflight.js`、`/assets/js/figures/machines.js`、`/assets/fonts/fonts.css`、`/assets/img/favicon.svg`）；页面里主站的文字（一字不改）。
- 规矩：不编造事实和数字；页面里不写真实产品或机构的名称，也不用它们的标志；不从别的网站载入任何东西；论坛（2012）的友情链接不列别人的名字；每一年的时光机藏在页面里，不做成菜单项；`research/` 不入库。
- 未来一站（`future/`）无论问什么都回答 42，这是设计：不要"修好"它，不要接任何真正回答问题的服务，也不要把它的年份写到页面上（README 的"未来"）。
- 设计新的一年要先调研当年真实的网页存档（README 的"新增或去掉一年"），拿不准时先问主人。
- 只在主人要求时提交和推送。
