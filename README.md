# 四年 · The Four Years

一封录取通知书把你送进校园。四次选路之后，你会带着怎样的故事离开？

六幕水墨互动绘本，可以用鼠标、滚轮或触控推进。毕业后可以把这次选择存成 900 × 1600 的长卷，或回到已走过的学年，换一条路再试一次。

## 本地运行

使用 Node.js 22.12 或更高版本，在项目根目录运行以下命令，再打开 Vite 输出的本地地址。

~~~sh
npm ci
npm run dev
~~~

运行 `npm run build` 完成类型检查与生产构建，使用 `npm run preview` 查看成品。默认画面由 Canvas 绘制，无需另行下载插图。

## 读代码与复查

[src](src) 包含学年快照、机遇、结局和水墨笔刷。回到前一年会清除后续学年的快照，收集过的结局仍保存在当前浏览器中。

[qa](qa) 下的脚本单独使用 Playwright 和 Chrome。先执行 `npm install --no-save --package-lock=false playwright` 并准备 Chrome，再启动 `npm run preview -- --port 4176`。在另一个终端运行 `node qa/verify.cjs`。测试会加快部分等待时间，使用 `--real` 可按原速复查。
