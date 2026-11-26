(() => {
  'use strict'

  const Sheets = GC.Spread.Sheets
  const spread = new Sheets.Workbook(document.getElementById('ss'), {
    sheetCount: 1,
    newTabVisible: false,
    tabStripVisible: false
  })
  const sheet = spread.getActiveSheet()
  const labelText = '一白存根　二红客户　三蓝回单　四黄财务'

  function setupSheet() {
    const rowCount = 92
    const columnWidths = [58, 170, 270, 100, 100, 110]
    const header = ['序号', '物料编号', '品名', '单位', '数量', '备注']

    sheet.setRowCount(rowCount)
    sheet.setColumnCount(columnWidths.length)
    columnWidths.forEach((width, column) => sheet.setColumnWidth(column, width))
    sheet.setRowHeight(0, 34)
    sheet.setArray(0, 0, [header])

    for (let row = 1; row < rowCount; row += 1) {
      sheet.setArray(row, 0, [[
        row,
        `WL1112026113${String(row).padStart(2, '0')}`,
        row % 3 === 0 ? '精密连接器组件' : '电子元件物料',
        '个',
        row % 4 === 0 ? 20 : 10,
        ''
      ]])
      sheet.setRowHeight(row, 28)
    }

    const border = new Sheets.LineBorder('#8f9ca3', Sheets.LineStyle.thin)
    const bodyStyle = new Sheets.Style()
    bodyStyle.font = '12px Microsoft YaHei'
    bodyStyle.hAlign = Sheets.HorizontalAlign.center
    bodyStyle.vAlign = Sheets.VerticalAlign.center
    bodyStyle.wordWrap = true
    bodyStyle.borderLeft = border
    bodyStyle.borderTop = border
    bodyStyle.borderRight = border
    bodyStyle.borderBottom = border
    sheet.getRange(0, 0, rowCount, header.length).setStyle(bodyStyle)

    const headerStyle = new Sheets.Style()
    headerStyle.backColor = '#e9eef2'
    headerStyle.font = 'bold 13px Microsoft YaHei'
    headerStyle.hAlign = Sheets.HorizontalAlign.center
    headerStyle.vAlign = Sheets.VerticalAlign.center
    headerStyle.borderLeft = border
    headerStyle.borderTop = border
    headerStyle.borderRight = border
    headerStyle.borderBottom = border
    sheet.getRange(0, 0, 1, header.length).setStyle(headerStyle)

    sheet.options.rowHeaderVisible = false
    sheet.options.colHeaderVisible = false
    sheet.isPrintLineVisible(true)

    const printInfo = new Sheets.Print.PrintInfo()
    printInfo.paperSize(new Sheets.Print.PaperSize(Sheets.Print.PaperKind.a4))
    printInfo.orientation(Sheets.Print.PrintPageOrientation.portrait)
    printInfo.margin({ top: 34, bottom: 34, left: 28, right: 68, header: 0, footer: 0 })
    printInfo.showGridLine(false)
    printInfo.showBorder(false)
    printInfo.showRowHeader(Sheets.Print.PrintVisibilityType.hide)
    printInfo.showColumnHeader(Sheets.Print.PrintVisibilityType.hide)
    printInfo.centering(Sheets.Print.PrintCentering.horizontal)
    printInfo.fitPagesWide(1)
    printInfo.fitPagesTall(-1)
    printInfo.bestFitRows(false)
    printInfo.repeatRowStart(0)
    printInfo.repeatRowEnd(0)
    sheet.printInfo(printInfo)
  }

  function addSideLabel(printDocument) {
    const style = printDocument.createElement('style')
    style.textContent = `
      .spreadjs-side-label {
        box-sizing: border-box;
        color: #111111;
        font-family: "SimSun", "Microsoft YaHei", serif;
        font-size: 10pt;
        line-height: 1.15;
        position: fixed;
        right: 9mm;
        text-align: center;
        text-orientation: upright;
        top: 54mm;
        white-space: nowrap;
        width: 5mm;
        writing-mode: vertical-rl;
        z-index: 999999;
      }
    `
    printDocument.head.appendChild(style)

    const label = printDocument.createElement('div')
    label.className = 'spreadjs-side-label'
    label.textContent = labelText
    label.setAttribute('aria-label', '每页右侧竖排标签')
    printDocument.body.appendChild(label)
    console.log('[BeforePrint] 已向打印 iframe 注入固定竖排标签')
  }

  setupSheet()

  spread.bind(Sheets.Events.BeforePrint, (_, args) => {
    const printDocument = args.iframe && args.iframe.contentDocument
    if (!printDocument) {
      console.error('[BeforePrint] 未取得打印 iframe 文档')
      return
    }
    const pageStyle = printDocument.createElement('style')
    pageStyle.textContent = '@page { size: A4 portrait; margin: 0; } html, body { margin: 0 !important; }'
    printDocument.head.appendChild(pageStyle)
    if (document.getElementById('side-label-enabled').checked) {
      addSideLabel(printDocument)
    }
  })

  document.getElementById('print-button').addEventListener('click', () => {
    const pageInfo = spread.pageInfo(0)
    console.log('[Print] 当前分页页数：', pageInfo.pages.length, pageInfo.pages)
    spread.print(0)
  })

  window.spread = spread
  window.sheet = sheet
})()
