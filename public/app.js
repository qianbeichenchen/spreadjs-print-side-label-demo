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
  const labelColumn = 6
  let labelPageBreaks = []
  let labelSpanStarts = []

  function setupSheet() {
    const rowCount = 130
    const columnWidths = [58, 170, 270, 76, 76, 84, 26]
    const header = ['序号', '物料编号', '品名', '单位', '数量', '备注', '']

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
    printInfo.margin({ top: 34, bottom: 34, left: 28, right: 28, header: 0, footer: 0 })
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

  function buildPageLabels() {
    sheet.suspendPaint()
    try {
      labelSpanStarts.forEach(row => {
        sheet.removeSpan(row, labelColumn)
        sheet.setValue(row, labelColumn, '')
      })
      labelPageBreaks.forEach(row => sheet.setRowPageBreak(row, false))
      labelSpanStarts = []
      labelPageBreaks = []

      const initialPages = spread.pageInfo(0).pages
      let pages = initialPages
      for (let pass = 0; pass < 4; pass += 1) {
        const breaks = pages.slice(1).map(page => page.row).filter(row => row > 0)
        breaks.forEach(row => {
          if (!labelPageBreaks.includes(row)) {
            sheet.setRowPageBreak(row, true)
            labelPageBreaks.push(row)
          }
        })
        const updatedPages = spread.pageInfo(0).pages
        const samePageStarts = updatedPages.length === pages.length && updatedPages.every((page, index) => page.row === pages[index].row)
        pages = updatedPages
        if (samePageStarts) break
      }

      pages.forEach((page, pageIndex) => {
        if (page.column !== 0 || page.columnCount < labelColumn + 1) {
          console.warn('[Page label] 当前分页未包含右侧标签列：', page)
          return
        }

        const firstRow = page.row
        const rowCount = Math.min(page.rowCount, sheet.getRowCount() - firstRow)
        if (rowCount <= 0) return

        sheet.addSpan(firstRow, labelColumn, rowCount, 1, Sheets.SheetArea.viewport)
        const labelCell = sheet.getCell(firstRow, labelColumn, Sheets.SheetArea.viewport)
        labelCell.value(labelText)
        labelCell.isVerticalText(true)
        labelCell.hAlign(Sheets.HorizontalAlign.center)
        labelCell.vAlign(Sheets.VerticalAlign.center)
        labelCell.font('11px Microsoft YaHei')
        labelCell.foreColor('#173e72')
        labelSpanStarts.push(firstRow)

        console.log(`[Page label] 第 ${pageIndex + 1} 页：行 ${firstRow} 至 ${firstRow + rowCount - 1}`)
      })
    } finally {
      sheet.resumePaint()
    }
    const finalPages = spread.pageInfo(0).pages
    console.table(finalPages)
    console.log('[Page label] 生成标签数：', labelSpanStarts.length)
    return finalPages
  }

  setupSheet()
  buildPageLabels()

  spread.bind(Sheets.Events.BeforePrint, (_, args) => {
    const printDocument = args.iframe && args.iframe.contentDocument
    if (!printDocument) {
      console.error('[BeforePrint] 未取得打印 iframe 文档')
      return
    }
    const pageStyle = printDocument.createElement('style')
    pageStyle.textContent = '@page { size: A4 portrait; margin: 0; } html, body { margin: 0 !important; }'
    printDocument.head.appendChild(pageStyle)
  })

  document.getElementById('rebuild-labels-button').addEventListener('click', buildPageLabels)
  document.getElementById('print-button').addEventListener('click', () => {
    const pageInfo = spread.pageInfo(0)
    console.log('[Print] 当前分页页数：', pageInfo.pages.length, pageInfo.pages)
    if (pageInfo.pages.length !== labelSpanStarts.length) {
      console.warn('[Print] 标签数与页面数不一致；请先重建页签。')
    }
    spread.print(0)
  })

  window.spread = spread
  window.sheet = sheet
})()
