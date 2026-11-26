# SpreadJS 每页右侧竖排文字 Demo

这个 Demo 验证第一种方案：使用 `BeforePrint` 事件取得 SpreadJS 打印 iframe，在打印文档中注入 `position: fixed` 的右侧竖排元素。浏览器执行分页时，固定元素会跟随每个打印页重复出现。

## 前置条件

- Node.js 18 或更高版本
- SpreadJS 19.2.3（npm registry 核实的版本），核心与打印插件使用相同版本
- 打印模块 `@grapecity-software/spread-sheets-print`
- 本 Demo 不包含许可证密钥；正式项目请按客户环境配置 SpreadJS 许可证。

## 启动

```powershell
npm install
npm start
```

浏览器打开 `http://localhost:5174`，保持勾选“每页右侧文字”，点击“打印预览”。选择 A4、纵向、缩放 100%、关闭浏览器页眉页脚，检查 3 个打印页右侧的文字。取消打印后，可以取消勾选并再次打印作对照。

无需输入或加载客户文件，页面自动创建 91 条虚构物料记录。控制台输出 `pageInfo()` 分页信息，以及 `BeforePrint` 注入记录。正式项目使用有效许可证，试用标识取决于本机授权状态。

## 关键实现

- `public/app.js`：创建多页工作表、配置 `PrintInfo`、监听 `BeforePrint`。
- `addSideLabel()`：向打印 iframe 的 `contentDocument` 注入 CSS 和固定元素。
- `spread.pageInfo(0)`：打印前输出分页信息到浏览器控制台。
- `public/index.html`、`public/styles.css`：最小操作界面和工作表容器。
- `server.js`：提供页面及 npm 安装的运行时资源。

`addSideLabel()` 的 CSS 使用 `position: fixed`、`writing-mode: vertical-rl` 和 `text-orientation: upright`，让每个汉字保持正向，从上向下排列。文字在每页纸张右侧固定，默认距右 9mm、距上 54mm；可直接修改这两个值以及 `font-size`。`PrintInfo.margin()` 为正文预留右侧空间，其单位以组件 API 为准，不能直接填写 CSS 的毫米值。截图中的红框作为标注，不输出边框。

## 预期结果

打印预览生成 3 页表格，并在每一页右侧同一位置显示“一白存根、二红客户、三蓝回单、四黄财务”的竖排标签。最后一页只有少量明细，标签仍保持纸张上的固定位置。

## 实际验证

- 通过 JavaScript 语法检查、npm 依赖检查；安装审计为 0 个漏洞。
- 在 Chrome 158.0.8127.88 加载真实 SpreadJS 页面，`pageInfo()` 为 3 页，打印流程无 JavaScript 运行错误。
- 拦截实际 `BeforePrint` 文档后，保留页面结构和 CSS，将打印 canvas 转为等尺寸图片，分别交给 Chrome 与 Edge 158.0.4370.33 的打印引擎生成 PDF。两者均为 3 页，每页恰好包含一份完整标签，标签坐标一致；已渲染并检查文字与表格间距。
- 重复点击打印后，新打印文档只有 1 个标签；取消勾选后为 0 个。
- Edge 158.0.4370.33 中独立打开 SpreadJS 页面，确认无 JavaScript 运行错误、分页为 3 页、`BeforePrint` 标签注入 1 个。
- 验证 PDF 和截图只保存在本地 `output/`，不上传。

## 限制

- 文字只在 `spread.print()` 的浏览器打印文档中添加；工作表编辑区、Excel 导出和 `savePDF()` 不包含这段文字。
- `position: fixed` 的跨页重复行为依赖浏览器打印引擎，本 Demo 优先验证 Chrome/Edge。不同浏览器、打印机驱动或缩放设置可能产生边距差异。
- 如果每页文字不同，需要先根据 `pageInfo(0).pages` 计算页面，再改成页面级内容或 PDF 后处理方案。
- 未验证物理打印机、WPS PDF 驱动及其他浏览器。生产环境仍需在客户实际浏览器和打印驱动中确认纸张、缩放与边距。
- 不调整分页后 DOM 中的内部页面类名；核心插入逻辑仅使用公开的 `BeforePrint` iframe 入口及浏览器 CSS。

## MCP 核验

已调用 SpreadJS MCP 的 overview、search、fetch，核验 `BeforePrint`、打印插件、`PrintInfo` 与 `pageInfo()`。`position: fixed` 跨页重复属于浏览器行为，其结论来自上述实际打印验证。

## GitHub

https://github.com/qianbeichenchen/spreadjs-print-side-label-demo
