import {readPDF, enableDismissal} from './reader.js'
const $ = selector => document.querySelector(selector)
const main = $('#main')
const dialog = $('dialog')
enableDismissal(dialog)
dialog.onclose = () => { document.querySelector("article").replaceChildren() }
$('#close').onclick = () => dialog.close()
const money = cents => (cents / 100).toLocaleString('en-US', {style:'currency', currency:'USD'})
const compact = cents => cents >= 1e11 ? '$'+(cents/1e11).toFixed(3)+'B' : '$'+(cents/1e8).toFixed(1)+'M'
const sum = rows => rows.reduce((n,r)=>n+r.cents,0)
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const groups = [
  ['Services and Charges','Services and charges','#2759cc','Professional services, repairs and other charges'],
  ['Personal Services','Personnel','#149c92','Salaries, wages and other personnel costs'],
  ['Capital Outlays','Capital investments','#f5ae40','Infrastructure, equipment and improvements'],
  ['Debt service - principal and interest','Debt payments','#8c70d8','Principal and interest on debt'],
  ['Supplies','Supplies','#f07860','Materials and supplies'],
  ['Other Disbursements','Transfers between funds','#7890aa','Money moved to another fund']
]
let spending, contracts
let transfers = false
function overview(){
  const rows = spending.filter(r=>transfers || r.code!=='D704')
  const total = sum(rows)
  let offset = 0, arcs = '', legend = ''
  groups.forEach(([category,label,color],i)=>{
    const amount = sum(rows.filter(r=>r.category===category))
    if (!amount) return
    const pct = 100*amount/total
    arcs += `<circle cx="100" cy="100" r="83" fill="none" stroke="${color}" stroke-width="26"
      pathLength="100" stroke-dasharray="${pct-.38} 100" stroke-dashoffset="${-offset}"/>`
    offset += pct
    legend += `<a class="legend" href="#spending/${i}" title="${money(amount)}"><i style="background:${color}"></i>
      <b>${label}</b><strong>${compact(amount)}</strong><span>${pct.toFixed(1)}%</span><em>›</em></a>`
  })
  main.innerHTML = `<div class="hero"><div class="wrap"><small>INDIANA &nbsp; / &nbsp; 2025 FINANCIAL REPORT</small>
    <h1>Indianapolis</h1><p>Explore how the city spent public money in 2025.</p></div></div>
    <div class="wrap body"><section><div class="line"><h2>Where the money went</h2>
    <label><input type="checkbox" ${transfers?'checked':''}>Include transfers</label></div>
    <div class="chart"><div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true">${arcs}</svg>
    <div title="${money(total)}"><strong>${compact(total)}</strong>${transfers?'Total disbursements':'Total spending'}</div></div>
    <div class="key">${legend}</div></div>
    <div class="line note"><span>${transfers?'Includes':'Excludes'} ${compact(sum(spending)-sum(spending.filter(r=>r.code!=='D704')))} moved between funds.</span>
    <a href="#sources">Source: Indiana Gateway ↗</a></div></section>
    <div class="line"><h2>Explore the records</h2></div><div class="cards">
    ${[['spending','2025','Spending by fund','Search 861 entries by fund or expense.'],['contracts','2026','Vendor contracts','Browse 14 filings, including amendments.']].map(([url,year,title,desc])=>
    `<a href="#${url}"><small>${year}</small><h3>${title} →</h3>${desc}</a>`).join('')}</div></div>`
  $('input').onchange = e=>{transfers=e.target.checked;overview();$('input').focus()}
}
function page(title,desc,content){
  main.innerHTML = `<div class="wrap body"><small>INDIANAPOLIS CONSOLIDATED CITY</small><h1>${title}</h1><p>${desc}</p>${content}</div>`
}
const documents = new Map([['87761','22751'], ['88225','22751-A1']])
const eye = '<path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>'
const documentIcon = '<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6"/>'
const download = '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>'
function icon(path){
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
}
function contractRow(r, amendment){
  const file = documents.get(r.id)
  const number = r.file.replace('.pdf','')
  const label = escapeText(r.vendor)+' '+number
  const reader = file
    ? `<a class="action" href="data/${file}.pdf" target="_blank" rel="noopener" title="Read PDF here" aria-label="Read PDF for ${label} here">${icon(documentIcon)}</a>`
    : `<button class="action" disabled title="PDF unavailable" aria-label="No PDF to read for ${label}">${icon(documentIcon)}</button>`
  const action = file
    ? `<a class="action" href="data/${file}.pdf" download title="Download PDF" aria-label="Download PDF for ${label}">${icon(download)}</a>`
    : `<button class="action" disabled title="PDF unavailable" aria-label="PDF unavailable for ${label}">${icon(download)}</button>`
  return `<div class="filing">
    <button class="summary" aria-haspopup="dialog" aria-label="Quick view for ${label}, signed ${r.signed}, estimated cost ${r.estimate}">
      <b>${escapeText(r.vendor)}<sub>${number}${amendment(r)?' · Amendment':''}</sub></b>
      <span>${r.signed}</span><strong>${r.estimate}</strong>
      <span class="action" title="Quick view">${icon(eye)}</span>
    </button>${reader}${action}</div>`
}
function explorer(isContract,category){
  const options = isContract ? ['All filings','Agreements','Amendments'] : ['All categories',...groups.map(g=>g[1])]
  const headings = isContract ? ['Vendor','Signed','Estimated cost','Actions'] : ['Expense','Fund','Amount']
  const data = isContract ? contracts : spending
  page(isContract?'Vendor contracts':'Spending by fund', isContract?
    '14 selected 2026 filings. Estimates may include earlier agreement amounts. Actual payments are unknown.':
    '2025 annual report · All categories include transfers. Select a row for its reporting codes.',
    `<section><div class="filters"><input aria-label="Search records" type="search" placeholder="Search ${isContract?'vendor or contract number':'fund, expense or code'}">
    <select aria-label="Filter">${options.map(o=>`<option>${o}</option>`).join('')}</select>
    <select aria-label="Sort"><option>Highest amount</option><option>Lowest amount</option><option>${isContract?'Vendor':'Expense'} A–Z</option></select></div>
    <p id="count" aria-live="polite"></p><div class="${isContract?'filingHead':'row'} head">${headings.map(h=>'<b>'+h+'</b>').join('')}</div>
    <div id="results"></div><div class="line"><button id="prev">← Previous</button><span id="pages"></span><button id="next">Next →</button></div></section>
    <a href="#sources">Sources and downloads ↗</a>`)
  const [filter,sort] = document.querySelectorAll('select')
  filter.selectedIndex = !isContract && groups[category] ? Number(category)+1 : 0
  const amount = r=>isContract ? Number(r.estimate.replace(/[$,]/g,'')) : r.cents
  const name = r=>isContract ? r.vendor : r.item
  const amendment = r=>/ A\d+/.test(r.file)
  let index=0
  function render(){
    const term = $('input').value.toLowerCase().trim()
    const selection = filter.selectedIndex
    const rows = data.filter(r=> (!selection || (isContract ? amendment(r)===(selection===2) : r.category===groups[selection-1][0]))
      && Object.values(r).join(' ').toLowerCase().includes(term))
    rows.sort((a,b)=>sort.selectedIndex===2 ? name(a).localeCompare(name(b)) :
      (amount(b)-amount(a))*(sort.selectedIndex===1?-1:1))
    $('#count').textContent = rows.length+' records'+(isContract?'':' · '+money(sum(rows)))
    if (isContract) $('#count').textContent += ' · Select the document icon to read a PDF here. Gray icons mean the PDF is unavailable.'
    const slice = rows.slice(index,index+10)
    $('#results').innerHTML = slice.map(r=>isContract ? contractRow(r, amendment) :
      `<button class="row"><b>${escapeText(r.item)}<sub>${r.code}</sub></b>
      <span>${escapeText(r.fund)}</span><strong>${money(r.cents)} ›</strong></button>`).join('') || '<p>No matches. Try another search or filter.</p>'
    document.querySelectorAll('#results button:enabled').forEach((el,i)=>el.onclick=()=>details(slice[i]))
    $('#prev').disabled=index===0
    $('#next').disabled=index+10>=rows.length
    $('#pages').textContent=rows.length ? 'Page '+(index/10+1)+' of '+Math.ceil(rows.length/10):''
  }
  $('.filters').oninput=()=>{index=0;render()}
  $('#prev').onclick=()=>{index-=10;render()}
  $('#next').onclick=()=>{index+=10;render()}
  render()
}
function details(r){
  const fields = r.vendor ? {'Gateway estimate':r.estimate,'Sign date':r.signed,'Contract end':r.end,'Date added':r.added,'Gateway ID':r.id,'Document':r.file,'Paid to date':'Unknown'} :
    {'Disbursement':money(r.cents),'Fund':r.fund,'Fund number':r.number,'Expense code':r.code,'Gateway category':r.category}
  $('article').innerHTML=`<small>${r.vendor?'2026 CONTRACT FILING':'2025 SPENDING'}</small><h2>${escapeText(r.vendor||r.item)}</h2>
    ${Object.entries(fields).map(([k,v])=>`<p class="line">${k}<b>${escapeText(v)}</b></p>`).join('')}
    ${r.file?.startsWith('22751')?`<h3>FYI Center building assessment</h3><p>Marion Superior Court put Schmidt in charge of the 3D scan. Amendment 1 raised the scan allowance from $2,500 to $10,000. The agreement estimate rose from $33,500 to $41,000 (+22.4%).</p>
    <p><a download href="data/22751.pdf">Agreement ↓</a> · <a download href="data/22751-A1.pdf">Amendment ↓</a></p>`:''}
    <a href="#sources" onclick="this.closest('dialog').close()">View sources ↗</a>`
  const file = documents.get(r.id)
  dialog.classList.toggle('preview', Boolean(file))
  if(file){
    $('article h2').insertAdjacentHTML('afterend',`
      <div class="line"><b>${file}.pdf · Page 1</b><a href="data/${file}.pdf" download>Download PDF ↓</a></div>
      <a href="data/${file}.pdf" target="_blank" rel="noopener"><img src="data/${file}.jpg" alt="First page of ${file}. Open full PDF here"></a>`)
  } else if(r.vendor){
    $('article h2').insertAdjacentHTML('afterend','<p>This PDF is unavailable in the local archive.</p>')
  }
  dialog.showModal()
  dialog.scrollTop = 0
}
function sources(){
  const gateway='https://gateway.ifionline.org/'
  const files=[
    ['funds-2025.txt','Disbursements by Fund','Annual Financial Reports · All units · 2025. Original statewide pipe-delimited file.'],
    ['indy.json','Indianapolis spending','Our extract of 861 rows for SBOA unit 49-029.00. Amounts are in cents.'],
    ['departments-2025.txt','Disbursements by Fund and Department','City/Town · 2025. Reference only. This file omits Indianapolis Consolidated City.'],
    ['AFR.xls','Annual Financial Report file layout','Gateway’s spreadsheet describing the financial data fields.'],
    ['contracts.json','Vendor contract listings','Our extract of 14 filings from page 126 for Indianapolis Consolidated City, unit 2425. September–December 2026.'],
    ['22751.pdf','Schmidt Associates · Agreement 22751','Marion Superior Court · October 29, 2026 · Gateway record 87761.'],
    ['22751-A1.pdf','Schmidt Associates · Amendment 1','December 1, 2026 · Gateway record 88225. See page 1 for the scan allowance change.']
  ]
  page('Sources & methods','Indiana Gateway for Government Units publishes these local government filings. Downloads come from this site’s saved copies.',
    files.map(([file,title,info],i)=>`<section class="source"><h3>${title}</h3><p>${info}</p>
    <a href="${gateway+(i>=4?'public/contract-search/':i===3?'guides/downloads/FileLayoutDocumentation_AFR.xls':'public/download.aspx')}">Indiana Gateway ↗</a>
    <a download href="data/${file}">Download ${file.split('.').pop().toUpperCase()} ↓</a></section>`).join('')+
    '<h2>How we count</h2><p>The overview groups 2025 disbursements by accounting category and excludes outgoing transfers (D704) by default to avoid counting funds twice. Shares use the displayed total before rounding. Personnel means personal services, and capital investments means capital outlays.</p><p>Contract links open the Gateway search. Select Indianapolis Consolidated City and match the vendor and signing date. Filings can revise earlier estimates. We keep these separate from 2025 spending and do not add them together.</p>')
}
document.addEventListener('click', event => {
  const link = event.target.closest('.filing a[target], article a[target]')
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  readPDF(link)
})
function route(){
  document.querySelector('.reader')?.close()
  const [key,id]=location.hash.slice(1).split('/')
  dialog.close()
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(key||'overview')))
  if(key==='sources') sources()
  else if(key==='contracts'||key==='spending') explorer(key==='contracts',id)
  else overview()
  scrollTo(0,0)
}
async function load(file){
  const response=await fetch('data/'+file+'.json')
  if(!response.ok) throw Error(file)
  return response.json()
}
try {
  ;[spending,contracts]=await Promise.all(['indy','contracts'].map(load))
  window.onhashchange=route
  route()
} catch(error){
  console.error(error)
  main.textContent='Could not load the local records. Check the site files and reload.'
}
