export function enableDismissal(dialog) {
  if ('closedBy' in dialog) {
    dialog.closedBy = 'any'
    return
  }
  // Older browsers retarget backdrop events to the dialog itself.
  function outside(event) {
    const box = dialog.getBoundingClientRect()
    return event.target === dialog && (event.clientX < box.left || event.clientX >= box.right ||
      event.clientY < box.top || event.clientY >= box.bottom)
  }
  let startedOutside = false
  dialog.addEventListener('pointerdown', event => {
    startedOutside = event.button === 0 && outside(event)
  })
  dialog.addEventListener('click', event => {
    if (startedOutside && outside(event)) dialog.close()
    startedOutside = false
  })
}

// Keep the original PDF links usable even if the rendering engine cannot load.
export function readPDF(link) {
  const reader = document.createElement('dialog')
  reader.className = 'reader'
  reader.setAttribute('aria-labelledby', 'reader-title')
  reader.innerHTML = `
    <div class="reader-title">
      <div><small id="reader-identity"></small><h3 id="reader-title"></h3></div>
      <button aria-label="Close reader" autofocus>×</button>
    </div>
    <div class="tools">
      <div>
        <button id="back" aria-label="Previous page">‹</button>
        <output id="position">Loading…</output>
        <button id="forward" aria-label="Next page">›</button>
      </div>
      <div>
        <button id="less" aria-label="Zoom out">−</button>
        <output id="scale">100%</output>
        <button id="more" aria-label="Zoom in">+</button>
      </div>
      <div>
        <a target="_blank" rel="noopener">New tab ↗</a>
        <a download>Download ↓</a>
        <button id="expand" aria-label="Fullscreen" title="Fullscreen" aria-pressed="false">⛶</button>
      </div>
    </div>
    <div class="sheets" tabindex="0" aria-label="Document pages">Loading PDF…</div>`
  const find = selector => reader.querySelector(selector)
  const sheets = find('.sheets')
  const filename = link.pathname.split('/').pop()
  find('#reader-title').textContent = link.closest('.filing')?.querySelector('b').firstChild.textContent ||
    link.closest('article').querySelector('h2').textContent
  find('#reader-identity').textContent = 'CONTRACT  /  ' + filename
  reader.querySelectorAll('a').forEach(a => a.href = link.href)
  document.body.append(reader)
  enableDismissal(reader)
  reader.showModal()

  let task, observer, current = 0, zoom = 100
  const pages = []
  const update = () => {
    find('#position').textContent = pages.length ? `Page ${current+1} of ${pages.length}` : '—'
    find('#back').disabled = current === 0
    find('#forward').disabled = current >= pages.length-1
    find('#less').disabled = !pages.length || zoom <= 50
    find('#more').disabled = !pages.length || zoom >= 250
    find('#scale').textContent = zoom+'%'
  }
  function jump(index) {
    current = index
    sheets.scrollTop = pages[index].offsetTop - 16
    update()
  }
  function resize(delta) {
    const ratio = (sheets.scrollTop - pages[current].offsetTop) / pages[current].offsetHeight
    zoom += delta
    sheets.style.setProperty('--width', zoom+'%')
    sheets.scrollTop = pages[current].offsetTop + ratio * pages[current].offsetHeight
    update()
  }
  find('#back').onclick = () => jump(current-1)
  find('#forward').onclick = () => jump(current+1)
  find('#less').onclick = () => resize(-25)
  find('#more').onclick = () => resize(25)
  find('#expand').onclick = e => {
    const full = reader.classList.toggle('expanded')
    e.currentTarget.setAttribute('aria-pressed',full)
    e.currentTarget.setAttribute('aria-label',full?'Exit fullscreen':'Fullscreen')
    if (pages.length) jump(current)
  }
  find('.reader-title button').onclick = () => reader.close()
  reader.onclose = () => {
    observer?.disconnect()
    task?.destroy()
    reader.remove()
    link.focus({preventScroll:true})
  }
  sheets.onscroll = () => {
    if (!pages.length) return

    const threshold = sheets.scrollTop + 32
    const index = pages.findLastIndex(p => p.offsetTop <= threshold)
    const next = Math.max(0,index)
    if (current !== next) { current = next; update() }
  }
  update()
  async function load(){
    const pdfjs = await import('./vendor/pdfjs/pdf.min.mjs')
    if (!reader.open) return
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href
    task = pdfjs.getDocument({
      url: link.href,
      wasmUrl: new URL('./vendor/pdfjs/wasm/', import.meta.url).href,
      isEvalSupported: false
    })
    const pdf = await task.promise
    if (!reader.open) return
    const first = await pdf.getPage(1)
    const size = first.getViewport({scale:1})
    sheets.replaceChildren()
    // Keep only nearby scans in memory, including one screen of lookahead.
    observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) {
          target.renderTask?.cancel()
          target.replaceChildren()
          continue
        }
        const number = Number(target.dataset.page)
        const canvas = document.createElement('canvas')
        canvas.setAttribute('aria-label','Page '+number)
        target.replaceChildren(canvas)
        pdf.getPage(number).then(page => {
          if (!canvas.isConnected) return
          const viewport = page.getViewport({scale:2.5})
          canvas.width = viewport.width
          canvas.height = viewport.height
          target.style.aspectRatio = viewport.width+'/'+viewport.height
          target.renderTask = page.render({canvasContext:canvas.getContext('2d'),viewport})
          return target.renderTask.promise.then(() => {
            canvas.dataset.rendered = 'true'
          })
        }).catch(() => {
          if (canvas.isConnected) target.textContent = 'Page unavailable. Open the original in a new tab.'
        })
      }
    }, {root:sheets,rootMargin:'100% 0px'})
    for (let i=1;i<=pdf.numPages;i++){
      const sheet = document.createElement('div')
      sheet.dataset.page=i
      sheet.style.aspectRatio=size.width+'/'+size.height
      sheets.append(sheet)
      pages.push(sheet)
      observer.observe(sheet)
    }
    update()
  }
  load().catch(() => {
    if(reader.open) sheets.textContent = 'Unable to display this PDF. Try New tab or Download above.'
  })
}
