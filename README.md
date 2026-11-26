# SpreadJS 每页右侧竖排文字 Demo

这个分支改为验证第二种方案：在表格右侧预留窄列，使用 `pageInfo()` 获取页段，在每个页段建立竖排文字单元格。为与现有的浏览器打印层实验对照，`main` 分支仍保留第一种方案。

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

浏览器打开 `http://localhost:5174`，点击“按当前分页重建标签”，再点“打印预览”。选择 A4、纵向、缩放 100%、关闭浏览器页眉页脚，检查 4 个打印页右侧的标签。修改行高后再次重建，可观察分页和标签位置更新。

无需输入或加载客户文件，页面自动创建 129 条虚构物料记录。控制台输出 `pageInfo()` 每页行列范围、合并范围和标签数。正式项目使用有效许可证，试用标识取决于本机授权状态。

## 关键实现

- `public/app.js`：创建右侧预留列、配置 `PrintInfo`、根据分页段生成单元格标签。
- `buildPageLabels()`：获取初始分页，在每页起始行插入强制分页符，重新读取分页信息，再将该页右侧窄列的标签格合并覆盖该页行段。
- `spread.pageInfo(0)`：返回的 `pages` 含 `row`、`rowCount`、`column`、`columnCount`，用于确定每个标签区间。
- `public/index.html`、`public/styles.css`：最小操作界面和工作表容器。
- `server.js`：提供页面及 npm 安装的运行时资源。

窄列宽 26 像素，竖排方向通过 `isVerticalText(true)` 设置。初始按自然分页算页段边界后，在每页首行调用 `setRowPageBreak(row, true)` 固定边界，再合并该页段标签列单元格。若字号、行高、纸张或边距变化，先点击“按当前分页重建标签”，让页段重新计算。标签格使用该页行段的可用高度居中显示。

## 预期结果

打印预览生成 4 页表格，并在每一页右侧窄列显示“一白存根、二红客户、三蓝回单、四黄财务”的竖排标签。标签单元格与该页数据行等高，最后一页按剩余行数显示。

## 实际验证

- 通过 JavaScript 语法检查、npm 依赖检查；依赖包安装审计为 0 个漏洞。
- 在 Chrome 158.0.8127.88 加载 SpreadJS 页面，得到 4 页，生成 4 个竖排标签单元格、4 个页段合并以及 3 个分页符，无 JavaScript 运行错误。
- 页面行高调整后，重建得到的新分页行段与单元格合并范围一致；连续重建两次仍恰有 4 个标签格，没有旧合并残留。
- 以真实打印 iframe 画布生成 4 页 PDF，渲染检查每页均显示右侧竖排标签，表格主体未与其重叠；PDF 和截图留在本地 `output/`。

## 限制

- 页签随工作表内容一起打印和导出，但它们是表格的一部分，会占用右侧列宽。
- 若用户调整纸张、边距、缩放、行高或内容，必须先点击重建按钮；重建后使用手动分页符将当前页段锁定。之后若又改动分页因素，需要再次重建。
- 分页方案仅按纵向页段工作。若打印产生横向多页，同一纵向页段仍是一个标签块；当前 Demo 用 `fitPagesWide(1)` 固定为单列页面。
- Chrome/Edge 浏览器 PDF 已验证；未验证物理打印机和 WPS PDF 驱动，生产使用前仍需确认边距。

## MCP 核验

已调用 SpreadJS MCP 的 overview、search、fetch，核验 `isVerticalText()`、`pageInfo()`、`IPageInfoItem` 的页段属性、`setRowPageBreak()` 和合并单元格 API。

## GitHub

https://github.com/qianbeichenchen/spreadjs-print-side-label-demo
