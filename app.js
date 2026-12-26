// WELLMART - Item Master | v19 - SAFE Dropdown Focus + CAPITAL + Barcode in List + Paste + Barcode Dropdown
/* Main item master: generated from final_merged_list.xlsx (5,047 items).
   Same file feeds Item View/Order and ITEM CHECK. */
const MASTER_URL = 'item-master.json?v=146';

// One-time migration of saved data from the previous app name
['list','manual','cache_v2','cache_time'].forEach(k=>{
  const oldKey='kmart_'+k, newKey='wellmart_'+k;
  if(localStorage.getItem(newKey)===null && localStorage.getItem(oldKey)!==null){
    localStorage.setItem(newKey, localStorage.getItem(oldKey));
  }
  localStorage.removeItem(oldKey);
});

let PRODUCTS = [];
let LIST = JSON.parse(localStorage.getItem('wellmart_list') || '[]');
let MYLIST_USER='';
function myListKey(){ return 'wellmart_list_'+(MYLIST_USER||'guest'); }
function myListDirtyKey(){ return 'wellmart_list_dirty_'+(MYLIST_USER||'guest'); }
let LIST_VISIBLE = true;
function setListVisible(show){
  LIST_VISIBLE = !!show;
  localStorage.setItem('wellmart_list_visible_'+(MYLIST_USER||'guest'), LIST_VISIBLE?'1':'0');
  const b=document.getElementById('listBody'); if(b) b.classList.toggle('hidden',!LIST_VISIBLE);
  const t=document.getElementById('listToggleBtn'); if(t) t.textContent = LIST_VISIBLE?'🙈 MY LIST':'👁 MY LIST';
}
function toggleListVisible(){ setListVisible(!LIST_VISIBLE); }
async function initMyList(){
  const email=(typeof HOME_EMAIL!=='undefined'?HOME_EMAIL:'')||'';
  const local=(email.split('@')[0]||'').toLowerCase().replace(/[^a-z0-9_-]/g,'-');
  if(!local) return;
  MYLIST_USER=local;
  LIST = JSON.parse(localStorage.getItem(myListKey()) || '[]');
  lastListState = JSON.stringify(LIST); UNDO_STACK=[];
  LIST_VISIBLE = localStorage.getItem('wellmart_list_visible_'+MYLIST_USER)!=='0';
  setListVisible(LIST_VISIBLE);
  updateMyListButtons(); renderList(); updateUndoBtn();
  if(localStorage.getItem(myListDirtyKey())==='1') return;
  try{
    if(typeof DB==='undefined'||!DB) return;
    const doc=await DB.collection('pettycash').doc('my-list-'+MYLIST_USER).get();
    if(!doc.exists) return;
    const json=(doc.data()||{}).itemsJson||'';
    if(!json) return;
    const arr=JSON.parse(json);
    if(localStorage.getItem(myListDirtyKey())==='1') return;
    LIST=arr; lastListState=JSON.stringify(LIST);
    localStorage.setItem(myListKey(), lastListState);
    renderList();
  }catch(e){}
}
function updateMyListButtons(){
  const b=document.getElementById('exportShareBtn');
  if(b) b.classList.toggle('hidden', !(typeof CURRENT_ROLE!=='undefined'&&CURRENT_ROLE==='admin'));
}
async function saveMyListCloud(notify){
  if(!MYLIST_USER){ if(notify) showToast('Login first'); return; }
  try{
    await DB.collection('pettycash').doc('my-list-'+MYLIST_USER).set({
      email: HOME_EMAIL, itemsJson: JSON.stringify(LIST), updatedAt: Date.now()
    },{merge:true});
    localStorage.removeItem(myListDirtyKey());
    if(notify) showToast('MY LIST saved ✓');
  }catch(e){ if(notify) showToast('Save failed. Check internet'); }
}
function openExportShare(){
  if(!(typeof CURRENT_ROLE!=='undefined'&&CURRENT_ROLE==='admin')){ showToast('Export / Share is for admin only'); return; }
  if(!LIST.length){ showToast('List is empty'); return; }
  showExportMain();
  const m=document.getElementById('exportModal');
  if(m){ m.classList.remove('hidden'); m.classList.add('flex'); }
}
function showExportMain(){
  const t=document.getElementById('exportTitle'); if(t) t.textContent='EXPORT / SHARE / COPY';
  const main=document.getElementById('exportMain'), fmt=document.getElementById('exportFormats');
  if(main) main.classList.remove('hidden');
  if(fmt) fmt.classList.add('hidden');
}
let UNDO_STACK = [];
let lastListState = JSON.stringify(LIST);
function saveList(){
  const prevLen = (()=>{try{return JSON.parse(lastListState).length}catch(e){return 0}})();
  const cur = JSON.stringify(LIST);
  if(cur !== lastListState){
    UNDO_STACK.push(lastListState);
    if(UNDO_STACK.length > 50) UNDO_STACK.shift();
    lastListState = cur;
  }
  localStorage.setItem(myListKey(), cur);
  localStorage.setItem(myListDirtyKey(),'1');
  if(LIST.length>prevLen) setListVisible(true);
  updateUndoBtn();
}
function updateUndoBtn(){
  const b = document.getElementById('undoBtn');
  if(!b) return;
  const empty = UNDO_STACK.length === 0;
  b.disabled = empty;
  b.classList.toggle('opacity-40', empty);
  b.classList.toggle('grayscale', empty);
}
function undoList(){
  if(!UNDO_STACK.length) return;
  const prev = UNDO_STACK.pop();
  LIST = JSON.parse(prev);
  lastListState = prev;
  localStorage.setItem(myListKey(), prev);
  localStorage.setItem(myListDirtyKey(),'1');
  renderList();
  updateUndoBtn();
}
let MANUAL_ITEMS = JSON.parse(localStorage.getItem('wellmart_manual') || '[]');
let html5QrCode = null;
let cameraOn = false;
let lastDotTime = 0;
let MODE = localStorage.getItem('wellmart_mode') === 'view' ? 'view' : 'add';
let VIEW_ONLY=false;
function itemHeaderBack(){ if(VIEW_ONLY){ VIEW_ONLY=false; applyViewOnly(); backUtility(); } else backHome(); }
function applyViewOnly(){
  ['modeSeg','manualAddBtn','noResultManualBtn','myListCard','orderStatusCard','itemBannerCard'].forEach(id=>{const el=document.getElementById(id); if(el) el.style.display=VIEW_ONLY?'none':'';});
  const t=document.getElementById('itemHeaderTitle'); if(t) t.textContent=VIEW_ONLY?'ITEM VIEW ONLY':'WELLMART';
  const hb=document.getElementById('itemHomeBtn'); if(hb) hb.textContent=VIEW_ONLY?'←':'🏠';
  if(VIEW_ONLY){ MODE='view'; const h=document.getElementById('match-heading'); if(h) h.textContent='Matching Items - Tap to View'; }
}
let LIST_VIEW = localStorage.getItem('wellmart_list_view') === 'detailed' ? 'detailed' : 'compact';

function setListView(view){
  LIST_VIEW = view === 'detailed' ? 'detailed' : 'compact';
  localStorage.setItem('wellmart_list_view', LIST_VIEW);
  const cb=document.getElementById('listview-compact-btn'), db=document.getElementById('listview-detailed-btn');
  if(cb) cb.className = LIST_VIEW==='compact' ? 'sel' : '';
  if(db) db.className = LIST_VIEW==='detailed' ? 'sel' : '';
  renderList();
}

// Display order: last added/touched item on top. Excel keeps original add order.
function displayOrder(){
  return LIST.map((it,i)=>({it, i}))
    .sort((a,b)=> ((b.it.touched ?? b.i) - (a.it.touched ?? a.i)))
    .map(x=>x.it);
}
function exportOrder(){
  return LIST.map((it,i)=>({it, i}))
    .sort((a,b)=> ((a.it.seq ?? a.i) - (b.it.seq ?? b.i)))
    .map(x=>x.it);
}
function nextSeq(){ return LIST.reduce((m,it)=>Math.max(m, it.seq||0), 0) + 1; }

function setMode(mode){
  if(VIEW_ONLY) mode='view';
  MODE = mode === 'view' ? 'view' : 'add';
  localStorage.setItem('wellmart_mode', MODE);
  const vb=document.getElementById('mode-view-btn'), ab=document.getElementById('mode-add-btn');
  if(vb) vb.className = MODE==='view' ? 'sel' : '';
  if(ab) ab.className = MODE==='add' ? 'sel' : '';
  const h=document.getElementById('match-heading');
  if(h) h.textContent = MODE==='view' ? 'Matching Items - Tap to View' : 'Matching Items - Tap to Add';
  focusSearch();
}

// Single entry point for every selection: typing full barcode + Enter,
// hardware scanner (Enter), paste, dropdown tap and camera scan.
function selectItem(barcode){
  const p = PRODUCTS.find(x=>x.barcode===barcode);
  if(!p) return;
  if(MODE==='view') openGroupPopup(p);
  else addToListFromSearch(barcode);
}

function focusSearch(){
  const inp = document.getElementById('unified-search-input');
  if(!inp) return;
  inp.focus();
  setTimeout(()=>{ inp.focus(); inp.select(); }, 80);
  setTimeout(()=>{ inp.focus(); }, 300);
}

function setStatus(text, color){
  const t = document.getElementById('status-text');
  const d = document.getElementById('status-dot');
  if(t) t.textContent = text;
  if(d) d.className = `w-2.5 h-2.5 rounded-full animate-pulse ${color || 'bg-emerald-500'}`;
  const lu = document.getElementById('last-update-container');
  const lut = document.getElementById('last-update-time');
  if(lu){ lu.classList.remove('hidden'); lu.classList.add('flex'); }
  if(lut) lut.textContent = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
}

function parseCSVLine(line){
  const out=[]; let cur='', inQ=false;
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(c==='"'){ if(inQ && line[i+1]==='"'){ cur+='"'; i++; } else inQ=!inQ; }
    else if(c===',' && !inQ){ out.push(cur); cur=''; }
    else cur+=c;
  }
  out.push(cur); return out;
}

function masterToProducts(rows){
  const mainById={};
  rows.forEach(r=>{ if(r[8]) mainById[r[7]]=String(r[0]); });
  return rows.map(r=>({
    barcode: String(r[0]), name: r[1], appName: r[11]||r[1]||'',
    mrp: Number(r[4])||0, cost: Number(r[2])||0,
    group: r[9]||'', stock: '',
    cf: String(r[5]==null?'':r[5]), unit: r[6]||'',
    itemNo: r[10]||'', mainBarcode: mainById[r[7]]||String(r[0]),
    isMain: !!r[8], isManual: false
  }));
}

async function loadProducts(){
  setStatus('Loading items...', 'bg-orange-500');
  renderList();
  const cached = localStorage.getItem('wellmart_cache_v5');
  const cachedTime = localStorage.getItem('wellmart_cache_time');
  const isFresh = cached && cachedTime && (Date.now() - Number(cachedTime) < 1000*60*60*6);
  if(isFresh){
    try{
      PRODUCTS = JSON.parse(cached);
      MANUAL_ITEMS.forEach(m=>{ if(!PRODUCTS.find(p=>p.barcode===m.barcode)) PRODUCTS.push(m); });
      setStatus(`${PRODUCTS.length} items loaded • Ready (Cached)`, 'bg-emerald-500');
      fetchFreshInBackground();
      return;
    }catch(e){}
  }
  await fetchFreshInBackground();
}

async function fetchFreshInBackground(){
  try{
    const res = await fetch(MASTER_URL);
    if(!res.ok) throw new Error('master '+res.status);
    PRODUCTS = masterToProducts(await res.json());
    MANUAL_ITEMS.forEach(m=>{ if(!PRODUCTS.find(p=>p.barcode===m.barcode)) PRODUCTS.push(m); });
    try{
      const onlySheet = PRODUCTS.filter(p=>!p.isManual);
      localStorage.setItem('wellmart_cache_v5', JSON.stringify(onlySheet));
      localStorage.setItem('wellmart_cache_time', String(Date.now()));
    }catch(e){}
    setStatus(`${PRODUCTS.length} items loaded • Ready`, 'bg-emerald-500');
  }catch(e){
    console.error(e);
    if(!PRODUCTS.length) setStatus('Connection Error - item master failed to load', 'bg-red-500');
  }
}

function hideAll(){
  ['result-container','list-container','no-result'].forEach(id=>{
    const el=document.getElementById(id);
    if(el) el.classList.add('hidden');
  });
}

function showSingle(p){
  hideAll();
  const c=document.getElementById('result-container');
  if(!c) return;
  c.classList.remove('hidden');
  document.getElementById('result-title').textContent = p.name;
  document.getElementById('result-subtitle').textContent = `${p.group} • Barcode: ${p.barcode}`;
  document.getElementById('result-details').innerHTML = `
    <div class="flex justify-between py-3"><span class="text-slate-400 text-sm">MRP</span><b>AED ${p.mrp.toFixed(2)}</b></div>
    <div class="flex justify-between py-3"><span class="text-slate-400 text-sm">Cost Price</span><b>AED ${p.cost.toFixed(2)}</b></div>
    <div class="flex justify-between py-3"><span class="text-slate-400 text-sm">Live Stock</span><b>${p.stock}</b></div>
    <div class="flex justify-between py-3"><span class="text-slate-400 text-sm">CF</span><b>${p.cf || '-'}</b></div>
    <div class="flex justify-between py-3"><span class="text-slate-400 text-sm">Barcode</span><b class="font-mono">${p.barcode}</b></div>
    ${VIEW_ONLY?'':`<button onclick="addToListFromSearch('${p.barcode}')" class="w-full bg-emerald-600 text-white py-3 rounded-2xl font-bold mt-4">➕ Add to List</button>`}`;
  const btn=document.getElementById('open-group-popup-btn');
  if(btn){ btn.onclick = ()=> openGroupPopup(p); btn.classList.remove('hidden'); }
}

// Keep the dropdown visible above the phone keyboard: size it to the
// visible viewport and scroll it into view when the keyboard is open.
function adjustForKeyboard(){
  const vv = window.visualViewport;
  const ml = document.getElementById('match-list');
  if(!vv || !ml) return;
  const kb = Math.max(0, window.innerHeight - vv.height);
  ml.style.maxHeight = kb > 100
    ? Math.max(140, vv.height * 0.42) + 'px'
    : '';
  return kb;
}
if(window.visualViewport){
  window.visualViewport.addEventListener('resize', adjustForKeyboard);
}

function showList(items){
  hideAll();
  const c=document.getElementById('list-container');
  const list=document.getElementById('match-list');
  if(!c||!list) return;
  c.classList.remove('hidden');
  // SAFE: onmousedown mathram - ontouchstart illa, scroll block aavilla
  list.innerHTML = items.slice(0,50).map(p=>`
    <div onmousedown="event.preventDefault()" onclick="selectItem('${p.barcode}')" class="px-3 py-2 flex justify-between items-center cursor-pointer active:bg-emerald-900/30 bg-slate-800">
      <div><div class="font-bold text-white text-sm leading-tight">${p.name} ${p.isManual?'<span class="text-[10px] bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded-full ml-1">ADDED</span>':''}</div><div class="text-xs text-slate-400">${p.barcode} • ${p.group} • Stock: ${p.stock}</div></div>
      <div class="text-right shrink-0 ml-2"><div class="font-black text-white">MRP AED ${p.mrp.toFixed(2)}</div><div class="text-xs ${p.cost>0 && p.mrp>0 && p.cost>p.mrp ? 'text-red-400 font-black' : 'text-slate-400'}">Cost AED ${p.cost.toFixed(2)}${p.cost>0 && p.mrp>0 && p.cost>p.mrp ? ' ⚠' : ''}</div><div class="text-[10px] ${MODE==='view'?'text-amber-400':'text-emerald-400'} font-bold">${MODE==='view'?'👁 VIEW →':'+ ADD →'}</div></div>
    </div>`).join('');
  const kb = adjustForKeyboard();
  if(kb > 100){
    requestAnimationFrame(()=>{
      const inp=document.getElementById('unified-search-input');
      if(inp) inp.scrollIntoView({block:'start', behavior:'smooth'});
    });
  }
}

function showNoResult(){
  hideAll();
  const el=document.getElementById('no-result');
  if(el) el.classList.remove('hidden');
}

function cleanBarcode(s){
  return (s||'').toString().replace(/[^0-9]/g,'').trim();
}

// Search: EVERY typed word must match a word in the item name/group
// (as a prefix, e.g. "DET BAT", "SOAP 165", "165 SOA" all find
// "DETTOL BATH SOAP ORIGINAL 165GM"). More words = fewer results.
function isSubseq(needle, hay){
  let i = 0;
  for(const c of hay){ if(c === needle[i]) i++; if(i === needle.length) return true; }
  return i === needle.length;
}

function searchProducts(raw){
  const norm = (t)=> (t||'').toLowerCase().replace(/[^a-z0-9]/g,' ').replace(/\s+/g,' ').trim();
  const words = norm(raw).split(' ').filter(w=>w.length>0);
  if(!words.length) return [];
  const scored = [];
  for(const p of PRODUCTS){
    const hay = norm(p.name + ' ' + p.group).split(' ');
    let score = 0, ok = true;
    for(const w of words){
      let best = 0;
      for(const h of hay){
        if(h === w) best = Math.max(best, 3);
        else if(h.startsWith(w)) best = Math.max(best, 2);
        else if(w.length >= 4 && h.includes(w)) best = Math.max(best, 1);
        else if(w.length >= 3 && isSubseq(w, h)) best = Math.max(best, 1);
      }
      if(!best){ ok = false; break; }
      score += best;
    }
    if(ok) scored.push({p, score});
  }
  scored.sort((a,b)=> b.score - a.score || a.p.name.localeCompare(b.p.name));
  return scored.map(x=>x.p);
}

function searchEnter(e){
  if(e.key !== 'Enter') return;
  e.preventDefault();
  const inp = document.getElementById('unified-search-input');
  if(!inp) return;
  const raw = inp.value.trim();
  if(!raw) return;
  const qClean = cleanBarcode(raw);
  if(qClean.length >= 3){
    const exact = PRODUCTS.find(p=>cleanBarcode(p.barcode)===qClean);
    if(exact){ selectItem(exact.barcode); return; }
  }
  const filtered = searchProducts(raw);
  if(filtered.length===1){ selectItem(filtered[0].barcode); return; }
  handleSearch();
  focusSearch();
}

function handleSearch(){
  const inp=document.getElementById('unified-search-input');
  if(!inp) return;
  const raw = inp.value.trim();
  if(raw.length<3){ hideAll(); return; }
  if(!PRODUCTS.length) return;
  const qNum = cleanBarcode(raw);
  const isBarcodeSearch = /^\d+$/.test(raw.trim());
  if(isBarcodeSearch && qNum.length>=3){
    const barcodeMatches = PRODUCTS.filter(p=> cleanBarcode(p.barcode).includes(qNum));
    if(barcodeMatches.length>0){ showList(barcodeMatches); return; }
  }
  const filtered = searchProducts(raw);
  if(filtered.length>=1) showList(filtered);
  else showNoResult();
}

function handlePaste(e){
  setTimeout(()=>{
    const inp = document.getElementById('unified-search-input');
    if(!inp) return;
    let pasted = inp.value.trim().replace(/[\n\r\t ]/g,'').trim();
    if(!pasted) return;
    inp.value = pasted;
    const qClean = cleanBarcode(pasted);
    if(qClean.length>=3){
      const exact = PRODUCTS.find(p=>cleanBarcode(p.barcode)===qClean);
      if(exact){ selectItem(exact.barcode); return; }
      const partial = PRODUCTS.filter(p=>cleanBarcode(p.barcode).includes(qClean));
      if(partial.length>0){ showList(partial); return; }
    }
    handleSearch();
  }, 60);
}

function showSingleByBarcode(barcode){
  const p=PRODUCTS.find(x=>x.barcode===barcode);
  if(p) showSingle(p);
}


function itemVariants(p){
  const main = (p.mainBarcode||'').trim();
  if(!main) return [p];
  const rows = PRODUCTS.filter(x=> (x.mainBarcode||'').trim()===main);
  return rows.length ? rows.slice().sort((a,b)=> (parseFloat(a.cf)||0)-(parseFloat(b.cf)||0)) : [p];
}

function fitItemModalAboveKeyboard(){
  const modal=document.getElementById('item-modal');
  if(!modal || modal.classList.contains('hidden')) return;
  const vv=window.visualViewport;
  if(!vv) return;
  const kb=Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  modal.style.paddingBottom=kb+'px';
  const sheet=modal.firstElementChild;
  if(sheet) sheet.style.maxHeight=Math.max(240, vv.height-8)+'px';
}
if(window.visualViewport && !window.__itemModalKbFit){
  window.__itemModalKbFit=true;
  window.visualViewport.addEventListener('resize', fitItemModalAboveKeyboard);
  window.visualViewport.addEventListener('scroll', fitItemModalAboveKeyboard);
}
function openGroupPopup(p){
  const modal=document.getElementById('item-modal');
  if(!modal) return;
  // Keep keyboard open: tapping popup must not blur the search field.
  if(!modal.__kbKeep){
    modal.__kbKeep=true;
    modal.addEventListener('pointerdown', e=>{
      if(e.target.closest('button,tr')) e.preventDefault();
    });
  }
  modal.classList.remove('hidden');
  fitItemModalAboveKeyboard();
  requestAnimationFrame(fitItemModalAboveKeyboard);
  document.getElementById('popup-title').textContent = p.name;
  document.getElementById('popup-subtitle').textContent = p.group;
  document.getElementById('popup-summary').innerHTML = `
    <div class="bg-slate-700 p-2 rounded-xl text-center"><div class="text-slate-400 text-xs">MRP</div><b>AED ${p.mrp.toFixed(2)}</b></div>
    <div class="bg-slate-700 p-2 rounded-xl text-center"><div class="text-slate-400 text-xs">Cost</div><b>AED ${p.cost.toFixed(2)}</b></div>
    <div class="bg-slate-700 p-2 rounded-xl text-center"><div class="text-slate-400 text-xs">Stock</div><b>${p.stock}</b></div>`;
  document.getElementById('popup-rows').innerHTML = itemVariants(p).map(v=>`
    <tr onclick="showSingleByBarcode('${v.barcode}');openGroupPopup(PRODUCTS.find(x=>x.barcode==='${v.barcode}'))" class="cursor-pointer ${v.barcode===p.barcode?'bg-emerald-900/40 font-bold':''}"><td class="px-3 py-2">${v.cf||'-'}</td><td class="px-3 py-2 font-mono">${v.barcode}</td><td class="px-3 py-2 text-right">${v.cost.toFixed(2)}</td><td class="px-3 py-2 text-right">${v.mrp.toFixed(2)}</td><td class="px-3 py-2 text-right">${v.stock}</td></tr>`).join('');
  const addBtn=document.getElementById('popup-add-btn');
  if(addBtn){ if(VIEW_ONLY){ addBtn.classList.add('hidden'); } else { addBtn.textContent = '➕ Add to List'; addBtn.classList.remove('hidden'); addBtn.onclick = ()=> addFromPopup(p.barcode); } }
  const qc=document.getElementById('popup-qty-controls');
  if(qc){ qc.classList.add('hidden'); qc.classList.remove('flex'); }
  const share=document.getElementById('share-btn');
  if(share){
    share.onclick = ()=> shareItem(p);
  }
}

// Draw the CURRENT item popup exactly as it looks on screen
// (screenshot-style): title + X, group, MRP/Cost/Stock boxes,
// CF table with variants, Share/Add-or-qty row, Close button.
// No old WELLMART header card.
function makeItemImage(p){
  const W = 960, pad = 40;
  const canvas = document.createElement('canvas');
  const measure = canvas.getContext('2d');
  measure.font = '800 44px system-ui, sans-serif';
  const words = String(p.name||'').toUpperCase().split(' ');
  const lines = []; let line = '';
  for(const w of words){
    const test = line ? line + ' ' + w : w;
    if(measure.measureText(test).width > W - pad*2 - 90 && line){ lines.push(line); line = w; }
    else line = test;
  }
  if(line) lines.push(line);
  const vars = itemVariants(p);
  const qc = document.getElementById('popup-qty-controls');
  const fromList = qc && !qc.classList.contains('hidden');
  const qty = fromList ? (document.getElementById('popup-qty')?.textContent || '1') : null;
  const titleH = lines.length*54, boxesH = 132, headH = 64, rowH = 72;
  const H = pad + titleH + 40 + 32 + boxesH + 32 + headH + vars.length*rowH + 32 + 96 + 16 + 96 + pad;
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  const rr = (x,y,w,h,r,fill)=>{ c.fillStyle=fill; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); };
  rr(0,0,W,H,48,'#1e293b');
  let y = pad;
  c.fillStyle = '#ffffff'; c.font = '800 44px system-ui, sans-serif'; c.textAlign='left';
  for(const l of lines){ y += 44; c.fillText(l, pad, y); y += 10; }
  // X button top-right
  c.fillStyle = '#334155'; c.beginPath(); c.arc(W-pad-32, pad+32, 32, 0, Math.PI*2); c.fill();
  c.fillStyle = '#ffffff'; c.font = '700 34px system-ui, sans-serif'; c.textAlign='center';
  c.fillText('✕', W-pad-32, pad+44); c.textAlign='left';
  y += 6;
  c.fillStyle = '#94a3b8'; c.font = '400 28px system-ui, sans-serif';
  y += 28; c.fillText(String(p.group||''), pad, y);
  y += 32;
  const gap = 16, bw = (W - pad*2 - gap*2) / 3;
  const boxes = [
    ['MRP', 'AED ' + Number(p.mrp||0).toFixed(2)],
    ['Cost', 'AED ' + Number(p.cost||0).toFixed(2)],
    ['Stock', String(p.stock ?? '')]
  ];
  boxes.forEach(([label, value], i)=>{
    const x = pad + i*(bw+gap);
    rr(x, y, bw, boxesH, 24, '#334155');
    c.textAlign = 'center';
    c.fillStyle = '#94a3b8'; c.font = '400 28px system-ui, sans-serif';
    c.fillText(label, x + bw/2, y + 48);
    c.fillStyle = '#ffffff'; c.font = '800 40px system-ui, sans-serif';
    c.fillText(value, x + bw/2, y + 102);
    c.textAlign = 'left';
  });
  y += boxesH + 32;
  // CF table
  const colX = [pad+24, pad+130, W-pad-310, W-pad-170, W-pad-24];
  rr(pad, y, W-pad*2, headH, 12, '#334155');
  c.fillStyle = '#cbd5e1'; c.font = '700 26px system-ui, sans-serif';
  ['CF','Barcode','Cost','MRP','Stock'].forEach((h,i)=>{
    c.textAlign = i>=2 ? 'right' : 'left';
    c.fillText(h, colX[i], y + 42);
  });
  c.textAlign = 'left'; y += headH;
  vars.forEach(v=>{
    const cur = v.barcode === p.barcode;
    if(cur) rr(pad, y, W-pad*2, rowH, 12, 'rgba(6,78,59,0.55)');
    c.fillStyle = '#ffffff'; c.font = (cur?'800':'400') + ' 32px system-ui, sans-serif';
    const cells = [v.cf||'-', v.barcode, Number(v.cost||0).toFixed(2), Number(v.mrp||0).toFixed(2), String(v.stock ?? '')];
    cells.forEach((t,i)=>{
      c.textAlign = i>=2 ? 'right' : 'left';
      if(i===1) c.font = (cur?'800':'400') + ' 30px ui-monospace, monospace';
      c.fillText(t, colX[i], y + 48);
      if(i===1) c.font = (cur?'800':'400') + ' 32px system-ui, sans-serif';
    });
    c.textAlign = 'left'; y += rowH;
  });
  y += 32;
  const btnW = VIEW_ONLY ? (W - pad*2) : (W - pad*2 - 16) / 2, btnH = 96;
  rr(pad, y, btnW, btnH, 32, '#334155');
  c.fillStyle = '#ffffff'; c.font = '700 34px system-ui, sans-serif'; c.textAlign='center';
  c.fillText('Share Item', pad + btnW/2, y + 60);
  if(fromList){
    const x = pad + btnW + 16;
    rr(x, y, btnW, btnH, 32, '#334155');
    rr(x+24, y+16, 80, 64, 20, '#475569');
    rr(x+btnW-104, y+16, 80, 64, 20, '#059669');
    c.font = '700 40px system-ui, sans-serif';
    c.fillText('-', x+64, y+62);
    c.fillText(String(qty), x+btnW/2, y+62);
    c.fillText('+', x+btnW-64, y+62);
  } else if(!VIEW_ONLY) {
    rr(pad + btnW + 16, y, btnW, btnH, 32, '#059669');
    c.fillText('➕ Add to List', pad + btnW + 16 + btnW/2, y + 60);
  }
  y += btnH + 16;
  rr(pad, y, W-pad*2, btnH, 32, '#334155');
  c.fillText('Close', W/2, y + 60);
  c.textAlign = 'left';
  return new Promise(res => canvas.toBlob(res, 'image/png'));
}

async function shareItem(p){
  const txt = `${p.name}\nBarcode: ${p.barcode}\nMRP: AED ${Number(p.mrp||0).toFixed(2)}\nCost: AED ${Number(p.cost||0).toFixed(2)}\nStock: ${p.stock}\nCF: ${p.cf}`;
  try{
    const blob = await makeItemImage(p);
    if(blob){
      const file = new File([blob], 'wellmart-item-' + p.barcode + '.png', {type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[file]})){
        await navigator.share({text: txt, files: [file]});
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
      if(navigator.clipboard) await navigator.clipboard.writeText(txt);
      showToast('Image downloaded, text copied');
      return;
    }
  }catch(e){
    if(e && e.name === 'AbortError') return;
  }
  if(navigator.share) navigator.share({text:txt});
  else if(navigator.clipboard){ navigator.clipboard.writeText(txt); showToast('Copied!'); }
}

function closeItemModal(){
  const m=document.getElementById('item-modal');
  if(m) m.classList.add('hidden');
  focusSearch();
}

function addFromPopup(barcode){
  const m=document.getElementById('item-modal');
  if(m) m.classList.add('hidden');
  addToListFromSearch(barcode);
}

async function toggleCamera(){
  const cont=document.getElementById('reader-container');
  if(cameraOn){ stopCamera(); return; }
  cont.classList.remove('hidden');
  cameraOn=true;
  html5QrCode = new Html5Qrcode("reader");
  try{
    await html5QrCode.start({facingMode:"environment"}, {fps:10, qrbox:{width:250,height:150}},
      (decoded)=>{
        const inp=document.getElementById('unified-search-input');
        if(inp) inp.value=decoded;
        stopCamera();
        const exact = PRODUCTS.find(p=>cleanBarcode(p.barcode)===cleanBarcode(decoded));
        if(exact) selectItem(exact.barcode);
        else { handleSearch(); focusSearch(); }
      }, ()=>{});
  }catch(e){ console.error(e); stopCamera(); }
}

async function stopCamera(){
  if(html5QrCode){
    try{ await html5QrCode.stop(); await html5QrCode.clear(); }catch(e){}
    html5QrCode=null;
  }
  cameraOn=false;
  const cont=document.getElementById('reader-container');
  if(cont) cont.classList.add('hidden');
}

function manualEnter(e, nextId){
  if(e.key !== 'Enter') return;
  e.preventDefault();
  if(nextId === 'ADD'){ addManualItem(); return; }
  const el = document.getElementById(nextId);
  if(el) el.focus();
}

function manualDot(e, nextId){
  if(e.key !== '.') return;
  const now = Date.now();
  const isDouble = (now - lastDotTime < 700);
  lastDotTime = now;
  if(!isDouble) return;
  e.preventDefault();
  lastDotTime = 0;
  const el = e.target;
  if(el.value.endsWith('.')) el.value = el.value.slice(0, -1);
  if(nextId === 'ADD'){ addManualItem(); return; }
  const next = document.getElementById(nextId);
  if(next) next.focus();
}

function onlyNumber(el, allowDecimal, allowMinus){
  let v = el.value;
  if(allowDecimal){
    v = v.replace(/[^0-9.]/g,'');
    const parts = v.split('.');
    if(parts.length > 2) v = parts[0] + '.' + parts.slice(1).join('');
  } else if(allowMinus){
    const isNeg = v.startsWith('-');
    v = v.replace(/[^0-9]/g,'');
    if(isNeg) v = '-' + v;
  } else {
    v = v.replace(/[^0-9]/g,'');
  }
  el.value = v;
}

function openManualPopup(){
  const m=document.getElementById('manual-modal');
  if(m) m.classList.remove('hidden');
  const searchVal = document.getElementById('unified-search-input')?.value?.trim() || '';
  if(searchVal){
    if(/^\d+$/.test(searchVal)) document.getElementById('m-barcode').value = searchVal;
    else document.getElementById('m-name').value = searchVal.toUpperCase();
  }
  setTimeout(()=> document.getElementById('m-barcode')?.focus(), 100);
}

function closeManualPopup(){
  const m=document.getElementById('manual-modal');
  if(m) m.classList.add('hidden');
  const err=document.getElementById('m-error');
  if(err) err.classList.add('hidden');
  focusSearch();
}

function pendingReorderItem(barcode,name){
  const bc=String(barcode||'').trim(), nm=String(name||'').trim().toLowerCase();
  return (typeof ORDERS!=='undefined'?ORDERS:[]).find(o=>o.status==='pending'&&['nostock','notreceived'].includes(effectiveMarker(o))&&((bc&&String(o.barcode||'').trim()===bc)||(nm&&String(o.name||'').trim().toLowerCase()===nm)));
}
function blockPendingAdd(barcode,name){
  if(!pendingReorderItem(barcode,name)) return false;
  showToast('⚠ Already in pending list as RE ORDER. ADD TO LIST from ORDER STATUS, or CLEAR it there first');
  return true;
}
function addManualItem(){
  const barcode = document.getElementById('m-barcode').value.trim().replace(/\.$/,'');
  const name = document.getElementById('m-name').value.trim().toUpperCase();
  const mrp = parseFloat(document.getElementById('m-mrp').value) || 0;
  const cost = parseFloat(document.getElementById('m-cost').value) || 0;
  const cf = document.getElementById('m-cf').value.trim().replace(/\.+$/,'').replace(/[^0-9-]/g,'');
  const stock = document.getElementById('m-stock').value.trim().replace(/\.+$/,'').replace(/[^0-9-]/g,'');
  const err = document.getElementById('m-error');
  if(barcode.length < 3){
    err.textContent = 'Barcode minimum 3 number venam';
    err.classList.remove('hidden');
    document.getElementById('m-barcode').focus(); return;
  }
  if(name.length < 3){
    err.textContent = 'Name minimum 3 letter venam';
    err.classList.remove('hidden');
    document.getElementById('m-name').focus(); return;
  }
  err.classList.add('hidden');
  if(blockPendingAdd(barcode,name)) return;
  const manual = { barcode, name, mrp, cost, group:'MANUAL ADDED', stock: stock || '', cf: cf || '', itemNo:'', isManual:true };
  if(!PRODUCTS.find(p=>p.barcode===barcode)) PRODUCTS.push(manual);
  else { const idx = PRODUCTS.findIndex(p=>p.barcode===barcode); PRODUCTS[idx]=manual; }
  if(!MANUAL_ITEMS.find(p=>p.barcode===barcode)) MANUAL_ITEMS.push(manual);
  localStorage.setItem('wellmart_manual', JSON.stringify(MANUAL_ITEMS));
  const ex = LIST.find(x=>x.barcode===barcode);
  if(ex){ ex.qty += 1; ex.touched = Date.now(); }
  else LIST.push({ barcode, name, mrp, cost, stock: stock||'', cf: cf||'', qty:1, isManual:true, seq: nextSeq(), touched: Date.now() });
  saveList();
  renderList();
  ['m-barcode','m-name','m-mrp','m-cost','m-cf','m-stock'].forEach(id=>{ document.getElementById(id).value=''; });
  closeManualPopup();
  const inp = document.getElementById('unified-search-input');
  if(inp) inp.value='';
  hideAll();
  focusSearch();
}

function addToList(barcode){
  const p = PRODUCTS.find(x=>x.barcode===barcode);
  if(!p) return;
  if(blockPendingAdd(p.barcode,p.name)) return;
  const ex = LIST.find(x=>x.barcode===barcode);
  if(ex){ ex.qty += 1; ex.touched = Date.now(); }
  else LIST.push({ barcode: p.barcode, name: (p.name||'').toUpperCase(), mrp: p.mrp, cost: p.cost, stock: p.stock, cf: p.cf, qty: 1, isManual: !!p.isManual, seq: nextSeq(), touched: Date.now() });
  saveList();
  renderList();
}

function addToListFromSearch(barcode){
  addToList(barcode);
  const inp = document.getElementById('unified-search-input');
  if(inp) inp.value = '';
  hideAll();
  focusSearch();
}

function showToast(msg){
  let t = document.getElementById('toast');
  if(!t){
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-2xl z-[100] font-bold text-sm max-w-[90%] text-center';
    document.body.appendChild(t);
  }
  t.textContent = '✓ ' + msg;
  t.style.display = 'block';
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>{ t.style.display='none'; }, 1500);
}

function changeQty(barcode, delta){
  const it = LIST.find(x=>x.barcode===barcode);
  if(!it) return;
  it.qty += delta;
  if(it.qty<=0) LIST = LIST.filter(x=>x.barcode!==barcode);
  saveList();
  renderList();
}

function removeItem(barcode){
  LIST = LIST.filter(x=>x.barcode!==barcode);
  saveList();
  renderList();
}

function clearList(){
  if(!LIST.length) return;
  LIST = []; saveList(); renderList();
  showToast('List cleared. Undo amarthiyal thirike varum');
}

function viewListItem(barcode){
  const it = LIST.find(x=>x.barcode===barcode);
  if(!it) return;
  const p = PRODUCTS.find(x=>x.barcode===barcode) ||
    { barcode: it.barcode, name: it.name, mrp: it.mrp, cost: it.cost,
      group: it.isManual ? 'MANUAL ADDED' : '', stock: it.stock, cf: it.cf, isManual: it.isManual };
  openGroupPopup(p);
  const addBtn=document.getElementById('popup-add-btn');
  if(addBtn) addBtn.classList.add('hidden');
  const qc=document.getElementById('popup-qty-controls');
  if(qc){ qc.classList.remove('hidden'); qc.classList.add('flex'); }
  const qtyEl=document.getElementById('popup-qty');
  if(qtyEl) qtyEl.textContent = it.qty;
  const minus=document.getElementById('popup-minus-btn');
  const plus=document.getElementById('popup-plus-btn');
  if(minus) minus.onclick = ()=> popupChangeQty(barcode, -1);
  if(plus) plus.onclick = ()=> popupChangeQty(barcode, 1);
}

function popupChangeQty(barcode, delta){
  changeQty(barcode, delta);
  const it = LIST.find(x=>x.barcode===barcode);
  if(!it){ closeItemModal(); showToast('Removed from list'); return; }
  const qtyEl=document.getElementById('popup-qty');
  if(qtyEl) qtyEl.textContent = it.qty;
}

function renderList(){
  const listDiv = document.getElementById('listItems');
  const listCount = document.getElementById('listCount');
  const totalEl = document.getElementById('totalAmount');
  if(!listDiv) return;
  let total = 0, totalCost = 0, totalQty = 0;
  listDiv.innerHTML = displayOrder().map(it=>{
    const amt = it.mrp*it.qty; total+=amt;
    totalCost += Number(it.cost||0) * it.qty;
    totalQty += it.qty;
    const costNum = Number(it.cost||0);
    const stockNum = parseFloat(it.stock);
    const isCostHigh = costNum > 0 && it.mrp > 0 && costNum > it.mrp;
    const isStockNeg = !isNaN(stockNum) && stockNum < 0;
    const nameCls = it.isManual ? 'text-red-400 font-black' : 'text-white';
    const mrpCls = isCostHigh ? 'text-red-400 font-black' : 'text-white';
    const costCls = isCostHigh ? 'text-red-400 font-black' : 'text-slate-400';
    const stockCls = isStockNeg ? 'text-red-400 font-black' : 'text-slate-400';
    const displayName = (it.name||'').toUpperCase();
    if(LIST_VIEW==='compact'){
      return `<div class="flex justify-between items-center py-1">
      <div class="pr-2 min-w-0 flex-1">
        <div class="text-white text-[13px] leading-tight truncate">${displayName}${it.isManual?' <span class="text-[10px] bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded-full font-black">ADDED</span>':''}</div>
        <div class="text-[11px] leading-tight"><span class="${costCls}">Cost ${costNum.toFixed(2)}${isCostHigh?' ⚠':''}</span> <span class="${mrpCls}">| MRP ${it.mrp.toFixed(2)}</span> <span class="${stockCls}">| Stock ${it.stock||'-'}${isStockNeg?' ⚠':''}</span></div>
      </div>
      <div class="flex gap-1 items-center shrink-0">
        <button onclick="changeQty('${it.barcode}',-1)" class="w-7 h-7 rounded-full font-bold text-sm" style="background:#2e2124;color:#d0a8a8;border:1px solid #6a454c">-</button>
        <b class="w-5 text-center text-sm">${it.qty}</b>
        <button onclick="changeQty('${it.barcode}',1)" class="w-7 h-7 rounded-full font-bold text-sm" style="background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a">+</button>
        <button onclick="viewListItem('${it.barcode}')" class="w-7 h-7 bg-slate-700 rounded-lg text-sm" title="View details">👁</button>
      </div></div>`;
    }
    return `<div class="flex justify-between items-center py-1.5">
      <div class="pr-2 min-w-0"><b class="${nameCls} text-sm leading-tight">${displayName}</b> ${it.isManual?'<span class="text-[10px] bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded-full font-black">ADDED</span>':''}<br>
      <small class="text-slate-400 font-mono text-[11px] leading-tight">${it.barcode}</small>
      <small class="${mrpCls} text-[11px] leading-tight">| MRP ${it.mrp.toFixed(2)}</small> <small class="${costCls} text-[11px] leading-tight">| Cost ${costNum.toFixed(2)} ${isCostHigh?'⚠':''}</small> <small class="${stockCls} text-[11px] leading-tight">| Stock ${it.stock||'-'} ${isStockNeg?'⚠':''}</small> <small class="text-slate-400 text-[11px] leading-tight">| CF ${it.cf||'-'}</small></div>
      <div class="flex gap-1 items-center shrink-0">
        <button onclick="changeQty('${it.barcode}',-1)" class="w-7 h-7 rounded-full font-bold text-sm" style="background:#2e2124;color:#d0a8a8;border:1px solid #6a454c">-</button>
        <b class="w-5 text-center text-sm">${it.qty}</b>
        <button onclick="changeQty('${it.barcode}',1)" class="w-7 h-7 rounded-full font-bold text-sm" style="background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a">+</button>
        <button onclick="viewListItem('${it.barcode}')" class="w-7 h-7 bg-slate-700 rounded-lg text-sm" title="View details">👁</button>
      </div></div>`;
  }).join('') || '';
  if(listCount) listCount.textContent = LIST.length + ' items';
  updateUndoBtn();
  if(totalEl) totalEl.textContent = total.toFixed(2);
  const tc = document.getElementById('totalCost');
  if(tc) tc.textContent = totalCost.toFixed(2);
  const tq = document.getElementById('totalQty');
  if(tq) tq.textContent = totalQty;
  const ti = document.getElementById('totalItems');
  if(ti) ti.textContent = LIST.length;
  const tci = document.getElementById('totalCostInc');
  if(tci) tci.textContent = (totalCost * 1.05).toFixed(2);

}

function makeExcelBlob(){
  const data = [['Barcode','Item Name','Qty','MRP','Cost Price','Cost Inc','Stock','CF','Type']];
  const rows = exportOrder();
  rows.forEach(it=>{
    const p = PRODUCTS.find(x=>x.barcode===it.barcode);
    const stock = it.stock || (p ? p.stock : '');
    const cf = it.cf || (p ? p.cf : '');
    const cost = it.cost || (p ? p.cost : 0);
    const type = it.isManual ? 'ADDED - NOT IN DATABASE' : '';
    data.push([String(it.barcode), (it.name||'').toUpperCase(), it.qty, it.mrp, cost, Number((Number(cost||0)*1.05).toFixed(2)), stock, cf, type]);
  });
  const ws = XLSX.utils.aoa_to_sheet(data);
  const range = XLSX.utils.decode_range(ws['!ref']);
  for(let r=1; r<=range.e.r; r++){
    const cellRef = XLSX.utils.encode_cell({r:r, c:0});
    if(ws[cellRef]){ ws[cellRef].t = 's'; ws[cellRef].z = '@'; }
    const it = rows[r-1];
    if(it && it.isManual){
      for(let c=0; c<=8; c++){
        const ref = XLSX.utils.encode_cell({r:r, c:c});
        if(!ws[ref]) continue;
        ws[ref].s = { font:{ color:{ rgb:"FFDC2626" }, bold:true } };
      }
    }
    if(it && Number(it.cost||0) > 0 && Number(it.mrp||0) > 0 && Number(it.cost) > Number(it.mrp)){
      [3,4,5].forEach(c=>{
        const ref = XLSX.utils.encode_cell({r:r, c:c});
        if(ws[ref]) ws[ref].s = { font:{ color:{ rgb:"FFDC2626" }, bold:true } };
      });
    }
    const stockNum = parseFloat(it?.stock);
    if(!isNaN(stockNum) && stockNum < 0){
      const ref = XLSX.utils.encode_cell({r:r, c:6});
      if(ws[ref]) ws[ref].s = { font:{ color:{ rgb:"FFDC2626" }, bold:true } };
    }
  }
  ws['!cols'] = [{wch:18},{wch:35},{wch:8},{wch:12},{wch:12},{wch:12},{wch:12},{wch:10},{wch:24}];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Wellmart List");
  const out = XLSX.write(wb, {bookType:'xlsx', type:'array'});
  return new Blob([out], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function exportExcel(){
  if(!LIST.length){ showToast('List is empty'); return; }
  downloadBlob(makeExcelBlob(), exportFileName('xlsx'));
}
function exportFileName(ext){
  return 'wellmart-list-' + new Date().toISOString().slice(0,10) + '.' + ext;
}
function downloadBlob(blob, name){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
}
async function shareBlob(blob, name){
  const file = new File([blob], name, {type: blob.type});
  if(navigator.canShare && navigator.canShare({files:[file]})){
    try{ await navigator.share({files:[file], title:'Wellmart List'}); return; }
    catch(e){ if(e && e.name === 'AbortError') return; }
  }
  downloadBlob(blob, name);
  showToast('Sharing not available. File downloaded');
}
let EXPORT_MODE = 'export';
async function doExportAction(type){
  if(!(typeof CURRENT_ROLE!=='undefined'&&CURRENT_ROLE==='admin')){ showToast('Export / Share is for admin only'); return; }
  if(!LIST.length){ showToast('List is empty'); return; }
  let blob, name;
  try{
    if(type === 'excel'){
      if(!window.XLSX){ showToast('Excel failed to load. Check internet'); return; }
      blob = makeExcelBlob(); name = exportFileName('xlsx');
    }
    else if(type === 'pdf'){ blob = makePdfBlob(); if(!blob) return; name = exportFileName('pdf'); }
    else { blob = new Blob([listTextLines().join('\n') + '\n'], {type:'text/plain;charset=utf-8'}); name = exportFileName('txt'); }
  }catch(e){ showToast('Could not create file. Try again'); return; }
  if(EXPORT_MODE === 'share') await shareBlob(blob, name);
  else downloadBlob(blob, name);
}

function applyExportVisibility(){
  const admin=(typeof CURRENT_ROLE!=='undefined'&&CURRENT_ROLE==='admin');
  ['exportBtn','shareBtn'].forEach(id=>{const b=document.getElementById(id);if(b)b.style.display=admin?'':'none';});
  const b=document.getElementById('exportShareBtn');
  if(b) b.classList.toggle('hidden', !admin);
}
function openExport(mode){
  if(!(typeof CURRENT_ROLE!=='undefined'&&CURRENT_ROLE==='admin')){ showToast('Export / Share is for admin only'); return; }
  if(!LIST.length){ showToast('List is empty'); return; }
  EXPORT_MODE = mode === 'share' ? 'share' : 'export';
  const t = document.getElementById('exportTitle');
  if(t) t.textContent = EXPORT_MODE === 'share' ? 'SHARE' : 'EXPORT';
  const main=document.getElementById('exportMain'), fmt=document.getElementById('exportFormats');
  if(main) main.classList.add('hidden');
  if(fmt) fmt.classList.remove('hidden');
  const m = document.getElementById('exportModal');
  m.classList.remove('hidden'); m.classList.add('flex');
}
function closeExport(){
  const m = document.getElementById('exportModal');
  m.classList.add('hidden'); m.classList.remove('flex');
  showExportMain();
}
function listItemCost(it){
  const p = PRODUCTS.find(x=>x.barcode===it.barcode);
  return Number(it.cost || (p ? p.cost : 0)) || 0;
}
// Cost including 5% VAT
function listItemCostInc(it){ return listItemCost(it) * 1.05; }
function listTextLines(){
  return exportOrder().map(it => {
    const p = PRODUCTS.find(x=>x.barcode===it.barcode);
    const cf = parseFloat(it.cf || (p ? p.cf : 0)) || 0;
    const qtyTxt = cf > 1 ? `${it.qty} (1x${cf})` : `${it.qty} pc`;
    return `${(it.name||'').toUpperCase()} (${listItemCostInc(it).toFixed(2)}) - ${qtyTxt}`;
  });
}
async function copyListText(){
  if(!(typeof CURRENT_ROLE!=='undefined'&&CURRENT_ROLE==='admin')){ showToast('Export / Share is for admin only'); return; }
  if(!LIST.length){ showToast('List is empty'); return; }
  const text = listTextLines().join('\n');
  /* Start the clipboard write and open the share screen together, in the
     same tap, so neither waits on (or loses the tap gesture to) the other. */
  let copyPromise=null;
  if(navigator.clipboard&&navigator.clipboard.writeText){
    copyPromise=navigator.clipboard.writeText(text).then(()=>true).catch(()=>false);
  }
  let shared=false;
  if(navigator.share){
    try{ await navigator.share({text}); shared=true; }
    catch(e){ /* user closed share sheet; copy still runs */ }
  }
  let copied = copyPromise ? await copyPromise : false;
  if(!copied){
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try{ copied = document.execCommand('copy'); }catch(err){}
    ta.remove();
  }
  if(copied) showToast('Copied!');
  else if(!shared) showToast('Copy failed');
}
function exportText(){
  if(!LIST.length){ showToast('List is empty'); return; }
  const lines = listTextLines();
  const blob = new Blob([lines.join('\n') + '\n'], {type:'text/plain;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'wellmart-list-' + new Date().toISOString().slice(0,10) + '.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
}
function makePdfBlob(){
  if(!window.jspdf){ showToast('PDF failed to load. Check internet'); return null; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:'mm', format:'a4'});
  const rows = exportOrder();
  let grand = 0;
  const body = rows.map((it,i)=>{
    const cost = listItemCostInc(it);
    const amount = cost * it.qty;
    grand += amount;
    const p = PRODUCTS.find(x=>x.barcode===it.barcode);
    return [i+1, String(it.barcode), (it.name||'').toUpperCase(),
      it.cf || (p ? p.cf : ''), it.qty, cost.toFixed(2),
      Number(it.mrp||0).toFixed(2), amount.toFixed(2)];
  });
  const header = ()=>{
    doc.setFillColor(5,150,105); doc.rect(0,0,210,24,'F');
    doc.setTextColor(255,255,255); doc.setFont('helvetica','bold'); doc.setFontSize(20);
    doc.text('WELLMART', 14, 15);
    doc.setFont('helvetica','normal'); doc.setFontSize(11);
    doc.text('Supermarket - Item List', 14, 21);
    const d = new Date().toLocaleDateString('en-GB');
    doc.text(d, 196 - doc.getTextWidth(d), 15);
    doc.text(rows.length + ' items', 196 - doc.getTextWidth(rows.length + ' items'), 21);
  };
  doc.autoTable({
    startY: 30,
    head: [['#','Barcode','Item Name','CF','Qty','Cost Inc','MRP','Amount']],
    body,
    theme: 'grid',
    styles: {fontSize: 9, cellPadding: 2},
    headStyles: {fillColor: [15,23,42], textColor: 255, fontStyle: 'bold'},
    columnStyles: {0:{cellWidth:10},1:{cellWidth:32},3:{cellWidth:12,halign:'center'},
      4:{cellWidth:14,halign:'center'},5:{cellWidth:20,halign:'right'},
      6:{cellWidth:20,halign:'right'},7:{cellWidth:24,halign:'right'}},
    didDrawPage: header
  });
  let y = doc.lastAutoTable.finalY + 10;
  if(y > 280){ doc.addPage(); header(); y = 36; }
  doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.setTextColor(15,23,42);
  const totalTxt = 'Grand Total (Cost Inc VAT): AED ' + grand.toFixed(2);
  doc.text(totalTxt, 196 - doc.getTextWidth(totalTxt), y);
  return doc.output('blob');
}
function exportPDF(){
  if(!LIST.length){ showToast('List is empty'); return; }
  const blob = makePdfBlob();
  if(blob) downloadBlob(blob, exportFileName('pdf'));
}

// ===== Home / sections =====
let CURRENT_ROLE = null;
let CURRENT_STAFF = '';
let CURRENT_LEVEL = '';
const AUTH_EMAIL_MAP={'muhsin@wellmartdip.com':{role:'admin',staff:'Muhsin',itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:true,customerPreview:true,staffProfile:true},'sruthi@wellmartdip.com':{role:'staff',staff:'Sruthi',itemViewOrder:true,manageStatusOrder:false,utility:false,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:false,customerPreview:true,staffProfile:true},'vyshakh@wellmartdip.com':{role:'staff',staff:'Vyshakh',itemViewOrder:false,manageStatusOrder:true,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:false,customerPreview:true,staffProfile:true},'ashiq@wellmartdip.com':{role:'staff',staff:'Ashiq',itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true}};
let HOME_EMAIL=''; let CURRENT_UID='';
const DESIGNATIONS=['Admin','Manager','Cashier','Salesman','Delivery Boy','Store Keeper','Butcher','Fisher','Vegetable Section','Cosmetic Section','Accountant','Staff'];
const DESIGNATION_RIGHTS={
 'Admin':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:true,customerPreview:true,staffProfile:true},
 'Manager':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:false,customerPreview:true,staffProfile:true},
 'Cashier':{itemViewOrder:true,manageStatusOrder:false,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:false,customerPreview:true,staffProfile:true},
 'Salesman':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true},
 'Delivery Boy':{itemViewOrder:false,manageStatusOrder:false,itemCheck:true,pettyCash:false,deliveryManagement:true,admin:false,customerPreview:true,staffProfile:true},
 'Store Keeper':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true},
 'Butcher':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true},
 'Fisher':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true},
 'Vegetable Section':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true},
 'Cosmetic Section':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true},
 'Accountant':{itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:true,customerPreview:true,staffProfile:true},
 'Staff':{itemViewOrder:false,manageStatusOrder:false,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true}};
function parseDesignations(v){
 const arr=Array.isArray(v)?v:String(v||'').split(/[+,/]/);
 return DESIGNATIONS.filter(d=>arr.some(x=>String(x).trim().toLowerCase()===d.toLowerCase()));
}
function designationRights(list){
 const out={promotion:true,itemViewOrder:false,manageStatusOrder:false,itemCheck:true,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:true,staffProfile:true};
 const ds=parseDesignations(list); ds.forEach(d=>{const r=DESIGNATION_RIGHTS[d];Object.keys(r).forEach(k=>{if(r[k])out[k]=true;});});
 out.utility=ds.some(d=>d!=='Cashier');
 return out;
}
/* ===== USER LEVEL rights (z178): designation is a label only.
   Rights come from LEVEL: Owner (all, VIEW ONLY) / Admin (all) /
   Supervisor (items+manage+delivery) / Cashier (items+petty+delivery,
   petty Payments+Close Counter only) / Staff (items+profile+
   attendance). Own PROFILE for every level (Owner view only).
   No stored level: a COMBINED designation (e.g. "Accountant + Admin")
   keeps the old designation rights; otherwise the migration map by
   username/name applies, everyone else Staff. No data is migrated. */
const USER_LEVELS=['Owner','Admin','Supervisor','Cashier','Staff'];
const LEVEL_RIGHTS={
 'Owner':{promotion:true,itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:true,customerPreview:true,staffProfile:true,utility:true,attendance:true},
 'Admin':{promotion:true,itemViewOrder:true,manageStatusOrder:true,itemCheck:true,pettyCash:true,deliveryManagement:true,admin:true,customerPreview:true,staffProfile:true,utility:true,attendance:true},
 'Supervisor':{promotion:true,itemViewOrder:true,manageStatusOrder:true,itemCheck:false,pettyCash:false,deliveryManagement:true,admin:false,customerPreview:false,staffProfile:true,utility:false,attendance:false},
 'Cashier':{promotion:true,itemViewOrder:true,manageStatusOrder:false,itemCheck:false,pettyCash:true,deliveryManagement:true,admin:false,customerPreview:false,staffProfile:true,utility:false,attendance:false},
 'Staff':{promotion:true,itemViewOrder:true,manageStatusOrder:false,itemCheck:false,pettyCash:false,deliveryManagement:false,admin:false,customerPreview:false,staffProfile:true,utility:false,attendance:true}};
const LEVEL_MIGRATION={'muhsin':'Admin','shabeeb':'Admin','haris':'Admin','sruthi':'Cashier','farooq':'Cashier','sidheek':'Cashier','muhammed':'Supervisor'};
function normLevel(v){ const t=String(v||'').trim().toLowerCase(); if(t==='delivery')return 'Supervisor'; const x=USER_LEVELS.find(l=>l.toLowerCase()===t); return x||''; }
function isCombinedDesignation(v){ return Array.isArray(v)?parseDesignations(v).length>1:String(v||'').includes('+')&&parseDesignations(v).length>1; }
function levelForIdentity(email,name,access){
  const stored=normLevel(access&&access.level); if(stored) return stored;
  if(access&&isCombinedDesignation(access.designations)) return ''; // old rights fallback
  const local=String(email||'').split('@')[0].trim().toLowerCase();
  if(LEVEL_MIGRATION[local]) return LEVEL_MIGRATION[local];
  const nm=String(name||(access&&access.name)||'').trim().toLowerCase();
  if(LEVEL_MIGRATION[nm]) return LEVEL_MIGRATION[nm];
  const first=nm.split(/\s+/)[0]; if(LEVEL_MIGRATION[first]) return LEVEL_MIGRATION[first];
  return 'Staff';
}
function levelForStaffRecord(rec,name){
  if(rec&&normLevel(rec.level)) return normLevel(rec.level);
  const desig=(rec&&rec.designations)||(rec&&rec.profile&&rec.profile.position);
  if(isCombinedDesignation(desig)) return '';
  return levelForIdentity((rec&&rec.email)||'',name||(rec&&rec.name)||'',null);
}
function ownerViewOnly(){ if(typeof CURRENT_LEVEL!=='undefined'&&CURRENT_LEVEL==='Owner'){ showToast('👁 VIEW ONLY - Owner cannot add / edit / delete'); return true; } return false; }
function mappedForEmail(email,access){
  email=String(email||'').toLowerCase();
  const desig=parseDesignations(access&&access.designations);
  const local=(email.split('@')[0]||'Staff');
  const name=(access&&access.name)||(AUTH_EMAIL_MAP[email]&&AUTH_EMAIL_MAP[email].staff)||local.replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  // Logged-in user re-checked without the access doc: keep session level.
  let level='';
  if(access) level=levelForIdentity(email,name,access);
  else if(email&&email===HOME_EMAIL&&CURRENT_LEVEL) level=CURRENT_LEVEL;
  else if(email&&email===HOME_EMAIL&&CURRENT_ROLE==='admin'&&CURRENT_DESIGNATIONS.length>1) level=''; // combined fallback session
  else level=levelForIdentity(email,name,null);
  if(level) return Object.assign({role:(level==='Owner'||level==='Admin')?'admin':'staff',staff:name,designations:desig,level:level},LEVEL_RIGHTS[level]);
  // Combined designation, no level: preserve old designation rights.
  return Object.assign({role:desig.includes('Admin')?'admin':'staff',staff:name,designations:desig,level:''},designationRights(desig));
}
function rightsOfMapped(mapped){
  const out={}; ['promotion','itemViewOrder','manageStatusOrder','itemCheck','pettyCash','deliveryManagement','admin','customerPreview','staffProfile','utility','attendance'].forEach(k=>out[k]=!!(mapped&&mapped[k]));
  return out;
}
const TAB_PERM={promotion:'promotion',items:'itemViewOrder',manage:'manageStatusOrder',petty:'pettyCash',admin:'admin',check:'itemCheck',delivery:'deliveryManagement',customer:'customerPreview',profile:'staffProfile',attendance:'attendance',utility:'utility',viewonly:'itemViewOnly',notifications:'admin'};
/* Own STAFF PROFILE: any logged-in level may open their own profile
   (Owner view only); other staff profiles are viewed/edited by
   Admin/Owner inside Admin > Staff Management. */
function canOpenStaffProfile(mapped){ return !!HOME_EMAIL; }
function permAllowed(key,mapped){ if(key==='itemViewOnly') return true; const v=CURRENT_PERMISSIONS&&CURRENT_PERMISSIONS[key]; return v!==undefined?v===true:!!(mapped&&mapped[key]); }
function applyHomePermissions(){
  const mapped=mappedForEmail(HOME_EMAIL);
  if(typeof applyCashTabPermissions==='function') applyCashTabPermissions();
  document.querySelectorAll('[data-tab]').forEach(b=>{
    const key=TAB_PERM[b.getAttribute('data-tab')];
    b.style.display=(HOME_EMAIL&&permAllowed(key,mapped))?'':'none';
  });
  document.querySelectorAll('[data-util]').forEach(b=>{
    const key=TAB_PERM[b.getAttribute('data-util')];
    b.style.display=(HOME_EMAIL&&permAllowed(key,mapped))?'':'none';
  });
  const login=document.getElementById('homeLogin'), user=document.getElementById('homeUser');
  if(login) login.classList.toggle('hidden',!!HOME_EMAIL);
  if(user){ user.classList.toggle('hidden',!HOME_EMAIL); user.classList.toggle('flex',!!HOME_EMAIL); }
  const ov=document.getElementById('ownerViewLabel'); if(ov) ov.classList.toggle('hidden',!(HOME_EMAIL&&CURRENT_LEVEL==='Owner'));
  const lb=document.getElementById('homeLogoutBtn');
  if(lb&&mapped){ lb.textContent='⏻'; lb.title='Logout - '+mapped.staff; }
}
async function staffEmailLogin(email,password,remember=true){
  if(!/@wellmartdip\.com$/.test(email)) throw new Error('not-allowed');
  let mapped=mappedForEmail(email);
  if(!DB) initFirebase();
  if(!AUTH) throw new Error('auth unavailable');
  try{ await AUTH.setPersistence(remember?firebase.auth.Auth.Persistence.LOCAL:firebase.auth.Auth.Persistence.SESSION); }catch(e){}
  const cred=await AUTH.signInWithEmailAndPassword(email,password);
  let mustChange=false;
  CURRENT_UID=cred.user.uid;
  try{ const ad=await DB.collection('pettycash').doc('staff-access-'+cred.user.uid).get();
    if(!ad.exists && !AUTH_EMAIL_MAP[email]) throw new Error('inactive');
    if(ad.exists && ad.data().active===false) throw new Error('inactive');
    if(ad.exists) mapped=mappedForEmail(email,ad.data());
    CURRENT_PERMISSIONS=rightsOfMapped(mapped);
    mustChange = ad.exists ? ad.data().mustChangePassword===true : mapped.role!=='admin';
    if(mapped.role==='admin' && mustChange){ mustChange=false;
      try{ await DB.collection('pettycash').doc('staff-access-'+cred.user.uid).set({mustChangePassword:false},{merge:true}); }catch(e2){} }
  }catch(e){ if(e.message==='inactive') throw e; }
  if(HOME_EMAIL&&HOME_EMAIL!==email&&typeof clearCcSessionState==='function') clearCcSessionState();
  CURRENT_ROLE=mapped.role; CURRENT_STAFF=mapped.staff; CURRENT_DESIGNATIONS=mapped.designations||[]; CURRENT_LEVEL=mapped.level||''; HOME_EMAIL=email; initMyList();
  return {mapped,mustChange};
}
/* Typing "name@" auto-completes the shop domain; only when text grows,
   so deleting back to "name@" does not re-add it. */
function homeEmailAutoDomain(el){
  const v=el.value, prev=el.dataset.prevLen?+el.dataset.prevLen:0;
  el.dataset.prevLen=v.length;
  if(v.length>prev && v.length>1 && v.endsWith('@') && v.indexOf('@')===v.length-1){
    el.value=v+'wellmartdip.com'; el.dataset.prevLen=el.value.length;
    try{ el.setSelectionRange(el.value.length,el.value.length); }catch(e){}
  }
}
function homeEmailFull(){
  const v=(document.getElementById('homeEmail')?.value||'').trim().toLowerCase();
  return (v && !v.includes('@')) ? v+'@wellmartdip.com' : v;
}
function toggleHomePass(btn){ const i=document.getElementById('homePass'); if(!i) return; const show=i.type==='password'; i.type=show?'text':'password'; btn.textContent=show?'🙈':'👁️'; }
async function homeForgot(){
  const email=homeEmailFull();
  const err=document.getElementById('homeLoginErr'), msg=document.getElementById('homeLoginMsg');
  if(msg) msg.classList.add('hidden');
  if(!email){ if(err){err.textContent='Enter your Email ID first, then tap Forgot Password.';err.classList.remove('hidden');} return; }
  try{ if(!DB) initFirebase(); await AUTH.sendPasswordResetEmail(email);
    if(err) err.classList.add('hidden');
    if(msg){ msg.textContent='Password reset email sent. Check your inbox / spam.'; msg.classList.remove('hidden'); }
  }catch(e){ if(err){err.textContent='Could not send reset email. Check the Email ID.';err.classList.remove('hidden');} }
}
async function homeLogin(){
  const email=homeEmailFull();
  const pass=document.getElementById('homePass')?.value||'';
  const remember=document.getElementById('homeRemember')?.checked!==false;
  const err=document.getElementById('homeLoginErr');
  try{
    const r=await staffEmailLogin(email,pass,remember);
    try{ if(remember){localStorage.setItem('wmRememberEmail',email);localStorage.setItem('wmRemember','1');} else {localStorage.removeItem('wmRememberEmail');localStorage.setItem('wmRemember','0');} }catch(e){}
    document.getElementById('homePass').value='';
    if(err) err.classList.add('hidden');
    const done=()=>{applyHomePermissions();applyExportVisibility();refreshNotifBadge();maybeOpenRequestedSection(r.mapped);};
    if(r.mustChange) showForceChangePassword(done); else done();
  }catch(e){
    if(err){ err.textContent=e.message==='inactive'?'Access disabled. Contact manager.':'Login failed. Check email/password.'; err.classList.remove('hidden'); }
  }
}
async function homeLogout(){
  HOME_EMAIL=''; CURRENT_UID=''; CURRENT_ROLE=null; CURRENT_STAFF=''; CURRENT_LEVEL=''; CURRENT_PERMISSIONS={}; CURRENT_DESIGNATIONS=[];
  try{ PROMO_MARKED.clear(); PROMO_ITEMS=[]; PROMO_LOADED=false; }catch(e){}
  if(typeof ADMIN_WORK!=='undefined') ADMIN_WORK=null;
  if(typeof clearCcSessionState==='function') clearCcSessionState(); // draft/view/open form die with the session
  try{ if(AUTH) await AUTH.signOut(); }catch(e){}
  applyHomePermissions(); paintNotifBadge(0); showScreen('homeScreen');
}
function hideNativeLoading(){ const el=document.getElementById('nativeLoading'); if(el) el.style.display='none'; document.documentElement.classList.remove('nativeSection'); }
function proceedSection(target){
  hideNativeLoading();
  if(target==='delivery'){ location.href='shop.html?admin=1&v=20261225z4'; return; }
  if(target==='customer'){ location.href='index.html?preview=1&v=20261225z3'; return; }
  if(target==='admin'){ showScreen('adminScreen'); renderStaffList(); loadCash(); loadProfileRequests('adminProfileQueue'); loadNewStaffRequests(); loadAdminCustomers(); }
  else if(target==='attendance'){ openAttendance(); }
  else if(target==='utility'){ applyHomePermissions(); showScreen('utilityScreen'); startOrders(); }
  else if(target==='profile'){
    if(!canOpenStaffProfile()){ showToast('Access is not allowed for this account.'); showScreen('homeScreen'); return; }
    showScreen('profileScreen'); loadMyProfile();
  }
  else if(target==='notifications'){ showScreen('adminScreen'); ADMIN_OPEN_SECTION=''; toggleAdminSection('notifications'); }
  else if(target==='items'){ VIEW_ONLY=false; applyViewOnly(); showScreen(null); applyExportVisibility(); startOrders(); renderOrderStatus(); focusSearch(); }
  else if(target==='viewonly'){ VIEW_ONLY=true; applyViewOnly(); showScreen(null); focusSearch(); }
  else if(target==='check'){ showScreen('checkScreen'); openItemCheck(); }
  else if(target==='petty'){ if(isAdminLike()) ADMIN_ENTRY=null; showScreen('pettyScreen'); applyCashTabPermissions(); loadCash(); }
  else if(target==='promotion'){ openPromotion(); }
  else enterManage();
}
/* Web-only return route (e.g. Customer Preview back button): only the
   Utility menu may be requested, and only after login + permission. */
const OPEN_SECTION=(()=>{try{return new URLSearchParams(location.search).get('open')||'';}catch(e){return '';}})();
function maybeOpenRequestedSection(mapped){
  if(OPEN_SECTION==='utility'&&HOME_EMAIL&&permAllowed(TAB_PERM.utility,mapped)) proceedSection('utility');
  else if(OPEN_SECTION==='profile'&&canOpenStaffProfile(mapped)) proceedSection('profile');
}
/* Native app bridge: token is verified with Firebase, never taken from URL. */
const NATIVE_SECTION=(()=>{try{const q=new URLSearchParams(location.search);const v=q.get('native')==='1'?(q.get('section')||'home'):'';if(v)document.documentElement.classList.add('nativeEmbed');return v;}catch(e){return '';}})();
window.__wellmartNativeAuth=async function(token,email,section){
  try{
    email=(email||'').trim().toLowerCase();
    let mapped=mappedForEmail(email); if(!/@wellmartdip\.com$/.test(email)||!token) return;
    const key=(typeof firebaseConfig!=='undefined'&&firebaseConfig.apiKey)||'';
    const res=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token})});
    const data=await res.json();
    const u=data&&data.users&&data.users[0];
    if(!u||(u.email||'').toLowerCase()!==email){ hideNativeLoading(); showScreen('homeScreen'); return; }
    if(!DB) initFirebase();
    CURRENT_UID=u.localId;
    try{ const ad=await DB.collection('pettycash').doc('staff-access-'+u.localId).get();
      if(!ad.exists&&!AUTH_EMAIL_MAP[email]) return;
      if(ad.exists&&ad.data().active===false) return;
      if(ad.exists) mapped=mappedForEmail(email,ad.data());
      CURRENT_PERMISSIONS=rightsOfMapped(mapped);
    }catch(e){}
    if(HOME_EMAIL&&HOME_EMAIL!==email&&typeof clearCcSessionState==='function') clearCcSessionState();
    CURRENT_ROLE=mapped.role; CURRENT_STAFF=mapped.staff; CURRENT_DESIGNATIONS=mapped.designations||[]; CURRENT_LEVEL=mapped.level||''; HOME_EMAIL=email; initMyList();
    applyHomePermissions(); refreshNotifBadge();
    const target=section||'home';
    if(target==='home'){ showScreen('homeScreen'); window.__wmNativeDone=true; return; }
    if(target==='profile'?!canOpenStaffProfile(mapped):!permAllowed(TAB_PERM[target],mapped)){ hideNativeLoading(); showScreen('homeScreen'); return; }
    proceedSection(target); window.__wmNativeDone=true;
  }catch(e){}
};
document.addEventListener('DOMContentLoaded',()=>{ applyHomePermissions(); applyExportVisibility();
  if(NATIVE_SECTION&&NATIVE_SECTION!=='home') setTimeout(()=>{ if(!window.__wmNativeDone&&!HOME_EMAIL){ hideNativeLoading(); showScreen('homeScreen'); } },8000);
  try{ const em=localStorage.getItem('wmRememberEmail'), rm=localStorage.getItem('wmRemember');
    const ei=document.getElementById('homeEmail'), cb=document.getElementById('homeRemember');
    if(em&&ei) ei.value=em; if(cb&&rm!==null) cb.checked=rm==='1'; }catch(e){}
  try{ if(!DB) initFirebase(); if(AUTH) AUTH.onAuthStateChanged(async u=>{
    if(HOME_EMAIL||!u) return;
    const email=(u.email||'').toLowerCase(); let mapped=mappedForEmail(email); if(!/@wellmartdip\.com$/.test(email)) return; CURRENT_UID=u.uid;
    let mustChange=false;
    try{ const ad=await DB.collection('pettycash').doc('staff-access-'+u.uid).get();
      if(!ad.exists&&!AUTH_EMAIL_MAP[email]){ await AUTH.signOut(); return; }
      if(ad.exists&&ad.data().active===false){ await AUTH.signOut(); return; }
      if(ad.exists) mapped=mappedForEmail(email,ad.data());
      CURRENT_PERMISSIONS=rightsOfMapped(mapped);
      mustChange=ad.exists?ad.data().mustChangePassword===true:mapped.role!=='admin';
      if(mapped.role==='admin') mustChange=false;
    }catch(e){}
    if(HOME_EMAIL&&HOME_EMAIL!==email&&typeof clearCcSessionState==='function') clearCcSessionState();
    CURRENT_ROLE=mapped.role; CURRENT_STAFF=mapped.staff; CURRENT_DESIGNATIONS=mapped.designations||[]; CURRENT_LEVEL=mapped.level||''; HOME_EMAIL=email; initMyList();
    const done=()=>{applyHomePermissions();applyExportVisibility();refreshNotifBadge();maybeOpenRequestedSection(mapped);
      if(NATIVE_SECTION&&NATIVE_SECTION!=='home'&&(NATIVE_SECTION==='profile'?canOpenStaffProfile(mapped):permAllowed(TAB_PERM[NATIVE_SECTION],mapped))){window.__wmNativeDone=true;proceedSection(NATIVE_SECTION);}};
    if(mustChange) showForceChangePassword(done); else done();
  }); }catch(e){}
});
let CURRENT_PERMISSIONS={};
let CURRENT_DESIGNATIONS=[];
let AUTH=null;
function isAdminLike(){ return CURRENT_LEVEL==='Admin'||CURRENT_LEVEL==='Owner'||CURRENT_ROLE==='admin'; } // Admin/Owner level (Owner view-only, mutations guarded)
function showScreen(id){
  if(id!=='checkScreen' && typeof stopItemCheck==='function') stopItemCheck();
  if(id!=='promotionScreen' && typeof promoStopCamera==='function') promoStopCamera();
  ['homeScreen','manageScreen','pettyScreen','adminScreen','checkScreen','profileScreen','utilityScreen','orderHistoryScreen','attendanceScreen','promotionScreen'].forEach(x=>{
    const el = document.getElementById(x);
    if(!el) return;
    if(x === id){ el.classList.remove('hidden'); el.classList.add('flex'); }
    else { el.classList.add('hidden'); el.classList.remove('flex'); }
  });
}
function resetOrderFilters(){
  ORDER_FILTER='pending'; MARKER_FILTER='all'; STOCK_SEL={};
  OM_SORT='newest'; OM_STAFF_FILTER=''; OM_ORDERNO_FILTER='';
}
function backHome(){ if(window.WMNative&&WMNative.goHome){ WMNative.goHome(); return; } hideNativeLoading(); resetOrderFilters(); applyHomePermissions(); showScreen('homeScreen'); refreshNotifBadge(); }
function backUtility(){ if(!permAllowed('utility',mappedForEmail(HOME_EMAIL))){ backHome(); return; } VIEW_ONLY=false; applyViewOnly(); if(window.WMNative&&WMNative.goUtility){ WMNative.goUtility(); return; } hideNativeLoading(); applyHomePermissions(); showScreen('utilityScreen'); }
function openSection(name){
  if(!HOME_EMAIL){ showToast('Login first'); const e=document.getElementById('homeEmail'); if(e)e.focus(); return; }
  if(name==='profile'?!canOpenStaffProfile():!permAllowed(TAB_PERM[name],mappedForEmail(HOME_EMAIL))){ showToast('Access is not allowed for this account.'); return; }
  proceedSection(name);
}
function backFromProfile(){ backHome(); }
function backFromAttendance(){
  if(permAllowed('utility',mappedForEmail(HOME_EMAIL))) backUtility(); else backHome();
}
function enterManage(){
  if(!HOME_EMAIL||!permAllowed('manageStatusOrder',mappedForEmail(HOME_EMAIL))){ showToast('Access is not allowed for this account.'); return; }
  resetOrderFilters();
  showScreen('manageScreen');
  startOrders();
}
async function hashPass(text){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wellmart:' + text));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
const DEFAULT_STAFF=['Muhsin','Sruthi','Vyshakh','Ashiq'];
const CURRENT_STAFF_EMAILS={'muhsin':'muhsin@wellmartdip.com','sruthi':'sruthi@wellmartdip.com','vyshakh':'vyshakh@wellmartdip.com','ashiq':'ashiq@wellmartdip.com'};
function isCurrentStaffRecord(x){const n=(x&&x.name||'').trim().toLowerCase();const e=((x&&x.email)||(x&&x.profile&&x.profile.email)||'').trim().toLowerCase();return DEFAULT_STAFF.some(d=>d.toLowerCase()===n)||Object.values(CURRENT_STAFF_EMAILS).includes(e)||x.added===true||!!x.uid;}
let STAFF_CONFIG=null;
async function loadStaffConfig(){
  try{
    if(!DB) initFirebase();
    const doc=await DB.collection('pettycash').doc('staff-config').get();
    STAFF_CONFIG=(doc.exists&&doc.data().staff)?doc.data().staff.filter(isCurrentStaffRecord):[];
  }catch(e){ STAFF_CONFIG=[]; }
  return STAFF_CONFIG;
}
async function saveStaffConfig(){
  if(ownerViewOnly()) throw new Error('VIEW ONLY');
  await DB.collection('pettycash').doc('staff-config').set({staff:STAFF_CONFIG});
}
function staffDesignationLabel(rec){
  const d=parseDesignations((rec&&rec.designations)||(rec&&rec.profile&&rec.profile.position));
  return d.length?d.join(' + '):'No designation';
}
function staffLevelLabel(rec,name){
  const lv=levelForStaffRecord(rec,name);
  return lv||'Old rights (combined)';
}
const SUPER_ADMIN_EMAIL='muhsin@wellmartdip.com';
function isSuperAdmin(){ return String(HOME_EMAIL||'').toLowerCase()===SUPER_ADMIN_EMAIL; }
function isSuperRecord(name,email){ return String(email||'').toLowerCase()===SUPER_ADMIN_EMAIL; }
function staffEmailForName(n){ const rec=(STAFF_CONFIG||[]).find(x=>String(x.name||'').toLowerCase()===String(n||'').toLowerCase()); return String((rec&&(rec.email||(rec.profile&&rec.profile.email)))||CURRENT_STAFF_EMAILS[String(n||'').toLowerCase()]||'').toLowerCase(); }
function visibleStaffNames(){ return allStaffNamesRaw().filter(n=>isSuperAdmin()||!isSuperRecord(n,staffEmailForName(n))); }
function allStaffNamesRaw(){ const extra=(STAFF_CONFIG||[]).map(x=>(x.name||'').trim()).filter(n=>n&&!DEFAULT_STAFF.some(d=>d.toLowerCase()===n.toLowerCase())); return [...DEFAULT_STAFF,...extra]; }
function allStaffNames(){ return visibleStaffNames(); }
let STAFF_EDITING='', STAFF_FORM_SNAPSHOT='';
function staffFormSnapshot(){ const o={name:document.getElementById('newStaffName')?.value||'',level:document.getElementById('pf_level')?.value||'',cu:[document.getElementById('cuUsername')?.value||'',document.getElementById('cuName')?.value||'',document.getElementById('cuPassword')?.value||'',document.getElementById('cuDesignation')?.value||'',document.getElementById('cuLevel')?.value||'']}; PROFILE_KEYS.forEach(k=>o[k]=document.getElementById('pf_'+k)?.value||''); return JSON.stringify(o); }
function staffFormDirty(){ const f=document.getElementById('addStaffForm'); return !!(f&&!f.classList.contains('hidden')&&STAFF_FORM_SNAPSHOT&&staffFormSnapshot()!==STAFF_FORM_SNAPSHOT); }
function confirmDiscardStaff(cb){ if(!staffFormDirty()){cb();return;} openEdit('Discard unsaved staff changes?',[],cb,'DISCARD'); }
async function renderStaffList(){
  const el=document.getElementById('staffList'); if(!el) return;
  await loadStaffConfig();
  const q=(document.getElementById('staffSearch')?.value||'').toLowerCase();
  if(STAFF_EDITING||window.__addingStaff){ el.innerHTML=''; return; }
  if(!q){ el.innerHTML=''; return; }
  el.innerHTML=allStaffNames().filter(n=>n.toLowerCase().includes(q)).map(n=>{
    const rec=(STAFF_CONFIG||[]).find(x=>String(x.name||'').toLowerCase()===n.toLowerCase())||null;
    return `
    <div class="flex items-center gap-2 bg-slate-700/60 rounded-xl px-3 py-2">
      <div class="flex-1 min-w-0"><div class="font-bold text-sm">${escHtml(n)}</div>
      <div class="text-[11px] text-slate-400">${escHtml(staffDesignationLabel(rec))} • Level: <b class="text-amber-300">${escHtml(isSuperRecord(n,staffEmailForName(n))?'Super Admin':staffLevelLabel(rec,n))}</b>${rec&&rec.active===false?' • <b style="color:#f87171">INACTIVE</b>':''}</div></div>
      <button onclick="viewStaff('${escHtml(n)}')" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">PROFILE</button>
    </div>`;}).join('');
}
async function staffSearchInput(){
  if(STAFF_EDITING||window.__addingStaff){ document.getElementById('staffDropdown')?.classList.add('hidden'); const l=document.getElementById('staffList'); if(l)l.innerHTML=''; return; }
  await loadStaffConfig();
  const q=(document.getElementById('staffSearch').value||'').toLowerCase();
  const dd=document.getElementById('staffDropdown');
  const matches=allStaffNames().filter(n=>n.toLowerCase().includes(q));
  dd.innerHTML=matches.length?matches.map(n=>`<button onclick="pickStaff('${escHtml(n)}')" class="w-full text-left px-3 py-2.5 font-bold text-sm border-b border-slate-700 last:border-0 active:bg-slate-700">👤 ${escHtml(n)}</button>`).join('')
    :'<div class="px-3 py-2.5 text-sm text-slate-400">No staff found</div>';
  dd.classList.remove('hidden');
  renderStaffList();
}
function pickStaff(name){
  document.getElementById('staffSearch').value=name;
  document.getElementById('staffDropdown').classList.add('hidden');
  viewStaff(name);
}
async function openFindStaff(){
  confirmDiscardStaff(async()=>{
  STAFF_EDITING=''; window.__addingStaff=false;
  document.getElementById('addStaffForm')?.classList.add('hidden');
  await loadStaffConfig();
  document.getElementById('findStaffList').innerHTML=allStaffNames().map(n=>`<button onclick="pickStaff('${escHtml(n)}');closeFindStaff()" class="w-full text-left px-3 py-2.5 rounded-xl bg-slate-700/60 font-bold text-sm">👤 ${escHtml(n)}</button>`).join('');
  const m=document.getElementById('findStaffModal'); m.classList.remove('hidden'); m.classList.add('flex');
  });
}
function closeFindStaff(){ const m=document.getElementById('findStaffModal'); m.classList.add('hidden'); m.classList.remove('flex'); }
function toggleAddStaff(){
  confirmDiscardStaff(()=>{
  STAFF_EDITING='';
  const f=document.getElementById('addStaffForm');
  const opening=f.classList.contains('hidden'); window.__addingStaff=opening;
  if(opening){ document.getElementById('newStaffName').value=''; PROFILE_KEYS.forEach(k=>{const el=document.getElementById('pf_'+k); if(el)el.value='';}); ['pf_level','cuLevel','cuDesignation'].forEach(id=>{const el=document.getElementById(id); if(el)el.value='';}); }
  f.classList.toggle('hidden');
  if(opening){ STAFF_FORM_SNAPSHOT=staffFormSnapshot(); const l=document.getElementById('staffList'); if(l)l.innerHTML=''; f.scrollIntoView({behavior:'smooth'}); }
  else { window.__addingStaff=false; renderStaffList(); }
  });
}

let ADMIN_OPEN_SECTION='staff', ADMIN_CUSTOMERS=[], ADMIN_SHOW_CUSTOMERS=false;
function toggleAdminSection(key){
  ADMIN_OPEN_SECTION=(ADMIN_OPEN_SECTION===key?'':key);
  const defs={staff:['adminSecStaff','adminSecStaffBtn','👥 STAFF MANAGEMENT'],notifications:['adminSecNotifications','adminSecNotificationsBtn','🔔 NOTIFICATIONS'],customer:['adminSecCustomer','adminSecCustomerBtn','🧑 CUSTOMER MANAGEMENT'],supplier:['adminSecSupplier','adminSecSupplierBtn','🏪 SUPPLIER MASTER'],petty:['adminSecPetty','adminSecPettyBtn','💵 DAILY SALE AND PAYMENTS']};
  Object.keys(defs).forEach(k=>{
    const body=document.getElementById(defs[k][0]),btn=document.getElementById(defs[k][1]);
    const open=ADMIN_OPEN_SECTION===k;
    if(body)body.classList.toggle('hidden',!open);
    if(btn){btn.innerHTML=(open?'🙈 ':'👁 ')+defs[k][2]+(k==='notifications'?'<span id="adminNotifBadge" style="display:none;background:#dc2626;color:#fff;border-radius:999px;padding:2px 9px;font-size:12px;margin-left:8px;vertical-align:2px"></span>':'');btn.style.borderWidth=open?'2px':'1px'; if(k==='notifications') paintNotifBadge(NOTIF_COUNT);}
  });
  if(ADMIN_OPEN_SECTION==='notifications') loadNotifications();
  if(ADMIN_OPEN_SECTION==='customer') loadAdminCustomers();
  if(ADMIN_OPEN_SECTION==='staff'){ loadProfileRequests('adminProfileQueue'); loadNewStaffRequests(); }
  if(ADMIN_OPEN_SECTION==='supplier') loadSupplierMaster();
  if(ADMIN_OPEN_SECTION==='petty') loadCash();
}
function custMobileKey(m){let d=String(m||'').replace(/\D/g,'');if(d.indexOf('00971')===0)d=d.slice(5);else if(d.indexOf('971')===0&&d.length>=12)d=d.slice(3);if(d.length===10&&d[0]==='0')d=d.slice(1);return d;}
async function loadAdminCustomers(){
  const el=document.getElementById('customerList'); if(!el)return;
  try{
    if(!DB)initFirebase();
    const byKey={};
    try{ const idx=await DB.collection('pettycash').doc('customer-index').get();
      const cs=(idx.exists&&idx.data().customers)||{};
      Object.values(cs).forEach(c=>{const k=c.mobileKey||custMobileKey(c.mobile);if(k)byKey[k]={...c,mobileKey:k,orderCount:0};});
    }catch(e){}
    const doc=await DB.collection('pettycash').doc('customer-orders').get();
    const orders=(doc.exists&&doc.data().orders)||{};
    Object.values(orders).forEach(o=>{
      const k=o.mobileKey||custMobileKey(o.mobile||o.phone); if(!k)return;
      const c=byKey[k]||(byKey[k]={mobileKey:k,orderCount:0});
      c.orderCount=(c.orderCount||0)+1;
      if((o.time||0)>=(c.lastOrderAt||0)){c.lastOrderAt=o.time||0;if(o.name)c.name=o.name;if(o.mobile||o.phone)c.mobile=o.mobile||o.phone;if(o.building)c.building=o.building;if(o.flat)c.flat=o.flat;}
    });
    ADMIN_CUSTOMERS=Object.values(byKey).sort((x,y)=>(y.lastOrderAt||0)-(x.lastOrderAt||0));
  }catch(e){ ADMIN_CUSTOMERS=[]; }
  renderAdminCustomers();
}
function findAdminCustomers(){ const s=document.getElementById('customerSearch'); if(s)s.value=''; ADMIN_SHOW_CUSTOMERS=true; loadAdminCustomers(); }
function renderAdminCustomers(){
  const el=document.getElementById('customerList'); if(!el)return;
  const q=(document.getElementById('customerSearch')?.value||'').trim().toLowerCase();
  if(!ADMIN_SHOW_CUSTOMERS&&!q){el.innerHTML='<div class="text-center text-sm text-slate-400 py-3">Customers are added automatically by the app. Tap FIND to see all, or type to search</div>';return;}
  const list=ADMIN_CUSTOMERS.filter(c=>{
    const addr=((c.building||'')+' '+(c.flat||'')).toLowerCase();
    return !q||(c.name||'').toLowerCase().includes(q)||String(c.mobile||'').replace(/\D/g,'').includes(q.replace(/\D/g,''))||addr.includes(q);
  });
  el.innerHTML=list.length?list.map(c=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl p-3"><div class="font-black text-sm">👤 ${escHtml(c.name||'Customer')}</div>${c.mobile?`<div class="text-xs text-slate-400">📱 ${escHtml(c.mobile)}</div>`:''}${(c.building||c.flat)?`<div class="text-xs text-slate-400">🏠 ${escHtml(c.building||'')}${c.flat?', Flat '+escHtml(c.flat):''}</div>`:''}<div class="text-[11px] text-slate-400">Orders: ${c.orderCount||0}${c.lastOrderAt?' • Last: '+new Date(c.lastOrderAt).toLocaleString():''}</div></div>`).join('')
    :'<div class="text-center text-sm text-slate-400 py-3">No customers found</div>';
}
const PROFILE_KEYS=["fullName", "gender", "dob", "nationality", "marital", "languages", "uaeMobile", "whatsapp", "email", "homeCode","homeMobile","homeAddress", "emergencyUae", "emergencyHome", "passport", "passportExpiry", "emiratesId", "eidExpiry", "visaStatus", "visaExpiry", "uid", "joining", "position", "applyFor", "education", "experience", "skills", "reference"];
function collectProfile(){ const o={}; PROFILE_KEYS.forEach(k=>o[k]=document.getElementById('pf_'+k)?.value||''); return o; }
async function viewStaff(name){
  await loadStaffConfig();
  if(!isSuperAdmin()&&isSuperRecord(name,staffEmailForName(name))) return;
  window.__addingStaff=false; STAFF_EDITING=name;
  const ex=(STAFF_CONFIG||[]).find(x=>x.name.toLowerCase()===name.toLowerCase());
  document.getElementById('newStaffName').value=name;
  PROFILE_KEYS.forEach(k=>{ const el=document.getElementById('pf_'+k); if(el) el.value=(ex&&ex.profile&&ex.profile[k])||''; });
  const lvEl=document.getElementById('pf_level'); if(lvEl) lvEl.value=levelForStaffRecord(ex,name)||'';
  const acEl=document.getElementById('pf_active'); if(acEl) acEl.value=(ex&&ex.active===false)?'inactive':'active';
  const posEl=document.getElementById('pf_position');
  if(posEl&&ex&&!posEl.value){ const d=parseDesignations(ex.designations); if(d.length===1)posEl.value=d[0]; }
  const l=document.getElementById('staffList'); if(l)l.innerHTML='';
  document.getElementById('staffDropdown')?.classList.add('hidden');
  document.getElementById('addStaffForm').classList.remove('hidden');
  STAFF_FORM_SNAPSHOT=staffFormSnapshot();
  document.getElementById('addStaffForm').scrollIntoView({behavior:'smooth'});
}
async function addStaff(){
  if(ownerViewOnly()) return;
  const name=(document.getElementById('newStaffName').value||'').trim();
  if(!isSuperAdmin()&&(name.toLowerCase()==='muhsin'||String(collectProfile().email||'').toLowerCase()===SUPER_ADMIN_EMAIL||isSuperRecord(name,staffEmailForName(name)))){ showToast('Not allowed'); return; }
  const pass='';
  if(!name){ showToast('Enter username'); return; }
  const uae=(document.getElementById('pf_uaeMobile').value||'').replace(/\s/g,'');
  if(uae && !/^05[0258]\d{7}$/.test(uae)){ showToast('UAE mobile must start with 050/052/055/058 (10 digits)'); return; }
  await loadStaffConfig();
  const ex=STAFF_CONFIG.find(x=>x.name.toLowerCase()===name.toLowerCase());
  if(window.__addingStaff&&ex){ showToast('Staff already exists'); return; }
  const isDefault=DEFAULT_STAFF.some(n=>n.toLowerCase()===name.toLowerCase());
  const desig=parseDesignations(collectProfile().position);
  const level=normLevel(document.getElementById('pf_level')?.value)||levelForStaffRecord(ex,name);
  const isActive=document.getElementById('pf_active')?.value!=='inactive';
  if(ex){ ex.profile=collectProfile(); ex.email=CURRENT_STAFF_EMAILS[name.toLowerCase()]||ex.email||''; if(desig.length)ex.designations=desig; if(level)ex.level=level; ex.active=isActive; }
  else STAFF_CONFIG.push({name:name,email:CURRENT_STAFF_EMAILS[name.toLowerCase()]||collectProfile().email||'',added:!isDefault,passHash:'',designations:desig,level:level,active:isActive,profile:collectProfile()});
  await saveStaffConfig();
  const rec=STAFF_CONFIG.find(x=>x.name.toLowerCase()===name.toLowerCase());
  if(rec&&rec.uid){ try{ await DB.collection('pettycash').doc('staff-access-'+rec.uid).set({designations:desig,level:level,active:isActive,role:(level==='Owner'||level==='Admin')?'admin':'staff',name:name},{merge:true}); }catch(e){} }
  document.getElementById('newStaffName').value='';
  document.getElementById('addStaffForm').classList.add('hidden');
  STAFF_EDITING=''; STAFF_FORM_SNAPSHOT='';
  renderStaffList(); showToast('✅ Staff saved: '+name);
}
function editStaffPass(name){ showToast('Password is managed by login account'); }
async function createStaffUserCore(opts){
 if(ownerViewOnly()) throw new Error('VIEW ONLY');
 const username=String(opts.username||'').trim().toLowerCase().replace(/@wellmartdip\.com$/,'');
 const name=String(opts.name||'').trim();
 const pass=opts.pass||'';
 const desig=parseDesignations(opts.designation||'');
 const level=normLevel(opts.level);
 if(!/^[a-z0-9._-]+$/.test(username)) throw new Error('Enter username (letters/numbers only)');
 if(username==='muhsin') throw new Error('Username already exists');
 if(!name) throw new Error('Enter name');
 if(pass.length<6) throw new Error('Temporary password must be at least 6 characters');
 if(!desig.length) throw new Error('Select designation');
 if(!level) throw new Error('Select user level');
 const email=username+'@wellmartdip.com';
 if(!DB) initFirebase();
 let secondary=null;
 try{
  secondary=firebase.initializeApp(firebaseConfig,'createUser-'+Date.now());
  const cred=await secondary.auth().createUserWithEmailAndPassword(email,pass);
  const uid=cred.user.uid;
  await secondary.auth().signOut();
  const role=(level==='Owner'||level==='Admin')?'admin':'staff';
  await DB.collection('pettycash').doc('staff-access-'+uid).set({uid:uid,email:email,username:username,name:name,role:role,designations:desig,level:level,active:true,mustChangePassword:true,createdAt:Date.now()});
  await loadStaffConfig();
  const profile={}; PROFILE_KEYS.forEach(k=>profile[k]=(opts.profile&&opts.profile[k])||'');
  if(!profile.fullName)profile.fullName=name;
  profile.email=email; profile.position=desig[0];
  const ex=STAFF_CONFIG.find(x=>(x.email||'').toLowerCase()===email)
        || STAFF_CONFIG.find(x=>String(x.name||'').toLowerCase()===name.toLowerCase()&&!x.uid);
  if(ex){ ex.name=name; ex.email=email; ex.username=username; ex.uid=uid; ex.designations=desig; ex.level=level; ex.profile=Object.assign({},ex.profile,profile); }
  else STAFF_CONFIG.push({name:name,email:email,username:username,uid:uid,added:true,designations:desig,level:level,profile:profile});
  await saveStaffConfig();
  return {email:email,uid:uid,level:level,designation:desig[0]};
 }finally{ if(secondary){ try{ await secondary.delete(); }catch(e){} } }
}
async function createStaffUser(){
 if(ownerViewOnly()) return;
 try{
  const r=await createStaffUserCore({
   username:document.getElementById('cuUsername')?.value||'',
   name:document.getElementById('cuName')?.value||'',
   pass:document.getElementById('cuPassword')?.value||'',
   designation:document.getElementById('cuDesignation')?.value||'',
   level:document.getElementById('cuLevel')?.value||''});
  document.getElementById('cuUsername').value='';document.getElementById('cuName').value='';document.getElementById('cuPassword').value='';
  ['cuDesignation','cuLevel'].forEach(id=>{const el=document.getElementById(id); if(el)el.value='';});
  STAFF_EDITING=''; window.__addingStaff=false; document.getElementById('addStaffForm')?.classList.add('hidden');
  renderStaffList();
  showToast('✅ User created: '+r.email+' ('+r.designation+' • Level: '+r.level+')');
 }catch(e){
  console.error(e);
  showToast(e.code==='auth/email-already-in-use'?'Username already exists':(e.message&&!/VIEW ONLY/.test(e.message)?e.message:'Could not create user. Check details and try again'));
 }
}


/* ===== ATTENDANCE (Utility): own Present/Leave marking, all staff today + month ===== */
let ATT_DATA={}, ATT_STAFF=[];
function attToday(){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const g=t=>parts.find(x=>x.type===t).value;
 return g('year')+'-'+g('month')+'-'+g('day');
}
function attKey(email){ return String(email||'').split('@')[0].replace(/[^a-z0-9_-]/gi,'_').toLowerCase(); }
async function openAttendance(){
 showScreen('attendanceScreen');
 await loadAttendance();
}
async function loadAttendance(){
 if(!DB) initFirebase();
 const today=attToday(), month=today.slice(0,7);
 const el=document.getElementById('attDate');
 if(el) el.textContent=new Date(today+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 try{
  const doc=await DB.collection('pettycash').doc('attendance-'+month).get();
  ATT_DATA=(doc.exists&&doc.data().days)||{};
 }catch(e){ ATT_DATA={}; }
 await loadStaffConfig();
 const seen={}, list=[];
 DEFAULT_STAFF.forEach(n=>{ const email=CURRENT_STAFF_EMAILS[n.toLowerCase()]; if(!isSuperAdmin()&&email===SUPER_ADMIN_EMAIL)return; seen[email]=1; list.push({name:n,email:email}); });
 (STAFF_CONFIG||[]).forEach(x=>{
  const email=(x.email||(x.profile&&x.profile.email)||'').toLowerCase();
  if(!isSuperAdmin()&&email===SUPER_ADMIN_EMAIL)return;
  if(!x.name||(email&&seen[email]))return;
  if(email)seen[email]=1;
  list.push({name:x.name,email:email});
 });
 ATT_STAFF=list;
 renderAttendance();
}
function renderAttendance(){
 const today=attToday(), day=ATT_DATA[today]||{};
 const mine=day[attKey(HOME_EMAIL)];
 const me=document.getElementById('attMine');
 if(me) me.textContent=mine?('Your status today: '+(mine.status==='PRESENT'?'✅ PRESENT':'🏖️ LEAVE')):'You have not marked today yet';
 const isAdmin=CURRENT_ROLE==='admin'&&CURRENT_LEVEL!=='Owner';
 const badge=st=>st==='PRESENT'
  ?'<span class="px-3 py-1 rounded-full text-xs font-black" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">✅ PRESENT</span>'
  :st==='LEAVE'
  ?'<span class="px-3 py-1 rounded-full text-xs font-black" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">🏖️ LEAVE</span>'
  :'<span class="px-3 py-1 rounded-full text-xs font-black" style="background:#334155;color:#94a3b8;border:1px solid #475569">NOT MARKED</span>';
 const list=document.getElementById('attList');
 if(list) list.innerHTML=ATT_STAFF.map(x=>{
  const rec=x.email?day[attKey(x.email)]:null;
  const adminBtns=(isAdmin&&x.email)?'<div class="flex gap-1.5 mt-2"><button onclick="markAttendanceFor(\''+escHtml(x.email)+'\',\''+escHtml(x.name)+'\',\'PRESENT\')" class="flex-1 py-2 rounded-full text-xs font-black" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">✅ PRESENT</button><button onclick="markAttendanceFor(\''+escHtml(x.email)+'\',\''+escHtml(x.name)+'\',\'LEAVE\')" class="flex-1 py-2 rounded-full text-xs font-black" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">🏖️ LEAVE</button></div>':'';
  return '<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5"><div class="flex items-center gap-2"><div class="flex-1 font-bold text-sm">👤 '+escHtml(x.name)+'</div>'+badge(rec&&rec.status)+'</div>'+adminBtns+'</div>';
 }).join('');
 const counts={};
 Object.values(ATT_DATA).forEach(d=>Object.entries(d||{}).forEach(([k,v])=>{
  counts[k]=counts[k]||{PRESENT:0,LEAVE:0,name:v.name||k};
  if(v.status==='PRESENT'||v.status==='LEAVE')counts[k][v.status]++;
 }));
 const month=document.getElementById('attMonth');
 if(month) month.innerHTML=ATT_STAFF.map(x=>{
  const c=(x.email&&counts[attKey(x.email)])||{PRESENT:0,LEAVE:0};
  return '<div class="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5"><div class="flex-1 font-bold text-sm">👤 '+escHtml(x.name)+'</div><span class="text-xs font-black text-emerald-400">✅ '+c.PRESENT+' present</span><span class="text-xs font-black text-red-400">🏖️ '+c.LEAVE+' leave</span></div>';
 }).join('');
}
async function markAttendance(status){ return markAttendanceFor(HOME_EMAIL,CURRENT_STAFF,status); }
async function markAttendanceFor(email,name,status){
 if(ownerViewOnly()) return;
 if(!isSuperAdmin()&&String(email||'').toLowerCase()===SUPER_ADMIN_EMAIL)return;
 if(!email){ showToast('Login first'); return; }
 if(!DB) initFirebase();
 const today=attToday(), month=today.slice(0,7), key=attKey(email);
 const ref=DB.collection('pettycash').doc('attendance-'+month);
 try{
  await DB.runTransaction(async tx=>{
   const doc=await tx.get(ref);
   const days=(doc.exists&&doc.data().days)||{};
   days[today]=days[today]||{};
   days[today][key]={name:name||email,status:status,email:email,time:Date.now(),markedBy:HOME_EMAIL};
   tx.set(ref,{days:days},{merge:true});
  });
  showToast(status==='PRESENT'?'✅ Marked PRESENT':'🏖️ Marked LEAVE');
  await loadAttendance();
 }catch(e){ console.error(e); showToast('Could not mark. Try again'); }
}

/* ===== STAFF PROFILE: staff request -> admin approval -> database ===== */
const COUNTRY_CODES=[['India','+91'],['Pakistan','+92'],['Bangladesh','+880'],['Nepal','+977'],['Sri Lanka','+94'],['Philippines','+63'],['Indonesia','+62'],['Egypt','+20'],['Ethiopia','+251'],['Kenya','+254'],['Uganda','+256'],['Nigeria','+234'],['Ghana','+233'],['Myanmar','+95'],['China','+86'],['Vietnam','+84'],['Thailand','+66'],['Afghanistan','+93'],['Sudan','+249'],['Yemen','+967'],['Jordan','+962'],['Syria','+963'],['Lebanon','+961'],['Morocco','+212'],['United Arab Emirates','+971'],['Saudi Arabia','+966'],['Qatar','+974'],['Kuwait','+965'],['Oman','+968'],['Bahrain','+973'],['Malaysia','+60'],['Singapore','+65'],['United Kingdom','+44'],['United States','+1'],['Canada','+1'],['Australia','+61'],['South Africa','+27'],['Tanzania','+255'],['Cameroon','+237'],['Iraq','+964'],['Iran','+98'],['Turkey','+90'],['Russia','+7'],['Ukraine','+380'],['Brazil','+55'],['Mexico','+52'],['Japan','+81'],['South Korea','+82'],['Germany','+49'],['France','+33'],['Italy','+39'],['Spain','+34'],['Netherlands','+31'],['Poland','+48'],['Romania','+40'],['Bulgaria','+359'],['Serbia','+381'],['Croatia','+385'],['Greece','+30'],['Portugal','+351'],['Ireland','+353'],['Sweden','+46'],['Norway','+47'],['Denmark','+45'],['Finland','+358'],['New Zealand','+64'],['Fiji','+679'],['Papua New Guinea','+675'],['Cambodia','+855'],['Laos','+856'],['Bhutan','+975'],['Maldives','+960'],['Mauritius','+230'],['Seychelles','+248'],['Madagascar','+261'],['Zambia','+260'],['Zimbabwe','+263'],['Mozambique','+258'],['Angola','+244'],['Senegal','+221'],['Mali','+223'],['Burkina Faso','+226'],['Niger','+227'],['Chad','+235'],['Somalia','+252'],['Eritrea','+291'],['Djibouti','+253'],['Libya','+218'],['Tunisia','+216'],['Algeria','+213'],['Palestine','+970'],['Israel','+972'],['Georgia','+995'],['Armenia','+374'],['Azerbaijan','+994'],['Kazakhstan','+7'],['Uzbekistan','+998'],['Kyrgyzstan','+996'],['Tajikistan','+992'],['Turkmenistan','+993'],['Mongolia','+976'],['North Korea','+850'],['Taiwan','+886'],['Hong Kong','+852'],['Brunei','+673'],['Timor-Leste','+670'],['Other','']];
// ONE staff profile form definition (same fields/order/labels
// as Android ADMIN_PROFILE_FIELDS), used by BOTH login
// CREATE STAFF PROFILE and MY PROFILE, one profile data model.
const PROFILE_FIELDS=[
 ['fullName','Full Name (as per Passport)','text','1. Personal Details'],['dob','Date of Birth / Age (YYYY-MM-DD)','datebtn'],['gender','Gender','select:Male,Female'],['nationality','Nationality','country'],['marital','Marital Status','select:Single,Married,Divorced,Widowed'],['languages','Languages Known','text'],
 ['uaeMobile','UAE Mobile','tel','2. Contact Details'],['whatsapp','WhatsApp Number','tel'],['email','Email ID','email'],['homeCode','Home Country Code','code'],['homeMobile','Home Country Mobile Number','tel'],['homeAddress','Home Country Address','text'],['emergencyUae','Emergency Contact UAE','text'],['emergencyHome','Emergency Contact Home','text'],
 ['passport','Passport Number (optional)','text','3. Documents & Visa'],['passportExpiry','Passport Expiry Date (YYYY-MM-DD)','datebtn'],['emiratesId','Emirates ID Number (optional)','eid'],['eidExpiry','Emirates ID Expiry Date (YYYY-MM-DD)','datebtn'],['visaStatus','Current Visa Status','select:Visit,Cancelled,Own,Family,Golden Visa'],['visaExpiry','Visa Expiry Date (YYYY-MM-DD)','datebtn'],['uid','Unified Number / UID (optional)','text'],['joining','Notice Period / Joining Date','datebtn'],
 ['applyFor','Apply For','applyfor','4. Job & Experience Details'],['position','Designation','position'],['education','Highest Educational Qualification','text'],['experience','Previous Work Experience','text'],['skills','Skills','text'],['reference','Reference','text']];
function formatEmiratesId(v){const d=String(v||'').replace(/\D/g,'').slice(0,15);let o=d.slice(0,3);if(d.length>3)o+='-'+d.slice(3,7);if(d.length>7)o+='-'+d.slice(7,14);if(d.length>14)o+='-'+d.slice(14,15);return o;}
function profileFieldError(key,val){
 val=String(val||'').trim(); if(!val)return '';
 if(key==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val))return 'Enter a valid Email ID (example: name@gmail.com)';
 if(key==='emiratesId'&&!/^784-\d{4}-\d{7}-\d$/.test(formatEmiratesId(val)))return 'Emirates ID must be 784-YYYY-NNNNNNN-N (15 digits)';
 if(key==='uaeMobile'&&!/^05[0258]\d{7}$/.test(val.replace(/\s/g,'')))return 'UAE mobile must start with 050/052/055/058 (10 digits)';
 if(key==='whatsapp'&&val.replace(/\D/g,'').length<7)return 'Enter a valid WhatsApp number';
 return '';}
function validateProfileFields(prefix,profile){
 for(const f of PROFILE_FIELDS){const err=profileFieldError(f[0],profile[f[0]]);const el=document.getElementById(prefix+f[0]);const ee=document.getElementById(prefix+f[0]+'_err');
  if(ee){ee.textContent=err;ee.classList.toggle('hidden',!err);}
  if(el)el.style.border=err?'2px solid #f87171':'';
  if(err){showToast(err);if(el)el.focus();return false;}}
 return true;}
function profileCountryChanged(prefix){
 const n=document.getElementById(prefix+'nationality'),c=document.getElementById(prefix+'homeCode');if(!n||!c)return;
 const hit=COUNTRY_CODES.find(x=>x[0].toLowerCase()===n.value.trim().toLowerCase());
 if(hit&&hit[1])c.value=hit[1];}
function profileFieldInput(prefix,f,values){
 const v=escHtml((values&&values[f[0]])||'');const cls='w-full bg-slate-700 rounded-full px-5 py-3.5 outline-none text-sm';
 let input='';
 if(f[2].startsWith('select:')){
  const opts=f[2].slice(7).split(',');
  input='<select id="'+prefix+f[0]+'" class="'+cls+'"><option value="">Select '+escHtml(f[1].toLowerCase())+' ▾</option>'+opts.map(o=>'<option '+(o===((values||{})[f[0]]||'')?'selected':'')+'>'+escHtml(o)+'</option>').join('')+'</select>';
 }else if(f[2]==='country'){
  input='<input id="'+prefix+'nationality" list="'+prefix+'countryList" value="'+v+'" placeholder="Select nationality ▾" autocomplete="off" oninput="profileCountryChanged(\''+prefix+'\')" onchange="profileCountryChanged(\''+prefix+'\')" class="'+cls+'"><datalist id="'+prefix+'countryList">'+COUNTRY_CODES.map(x=>'<option value="'+escHtml(x[0])+'">'+escHtml(x[1])+'</option>').join('')+'</datalist>';
 }else if(f[2]==='code'){
  input='<input id="'+prefix+'homeCode" list="'+prefix+'codeList" value="'+v+'" placeholder="Select home country code ▾" autocomplete="off" class="'+cls+'"><datalist id="'+prefix+'codeList">'+COUNTRY_CODES.filter(x=>x[1]).map(x=>'<option value="'+escHtml(x[1])+'">'+escHtml(x[0])+'</option>').join('')+'</datalist>';
 }else if(f[2]==='position'){
  // No designation selection in either place; Admin decides.
  input='<input id="'+prefix+'position" type="hidden" value="'+v+'">';
 }else if(f[2]==='applyfor'){
  input='<input id="'+prefix+'applyFor" type="text" value="'+v+'" placeholder="e.g. Cashier / Salesman" class="'+cls+'">';
 }else if(f[2]==='datebtn'){
  input='<button type="button" id="'+prefix+f[0]+'" value="'+v+'" onclick="profileDatePick(\''+prefix+f[0]+'\')" class="'+cls+'" style="text-align:left">'+(v?escHtml(v):'Select date')+' ▾</button>';
 }else if(f[2]==='eid'){
  input='<input id="'+prefix+'emiratesId" type="text" inputmode="numeric" value="'+escHtml(formatEmiratesId((values||{}).emiratesId||''))+'" placeholder="784-YYYY-NNNNNNN-N" maxlength="18" oninput="this.value=formatEmiratesId(this.value)" onblur="validateProfileFields(\''+prefix+'\',{[\'emiratesId\']:this.value})" class="'+cls+'">';
 }else{
  const extra=f[0]==='uaeMobile'?'inputmode="numeric" maxlength="10" placeholder="050 / 052 / 055 / 058..." onblur="validateProfileFields(\''+prefix+'\',{[\'uaeMobile\']:this.value})"'
   :f[0]==='email'?'placeholder="name@gmail.com" onblur="validateProfileFields(\''+prefix+'\',{[\'email\']:this.value})"':'';
  input='<input id="'+prefix+f[0]+'" type="'+f[2]+'" value="'+v+'" '+extra+' class="'+cls+'">';
 }
 const hide=f[2]==='position';
 const req=['fullName','uaeMobile','whatsapp','email'].includes(f[0])||(prefix==='ns_'&&f[0]==='applyFor');
 return (hide?'':'<label class="block text-[11px] font-bold text-slate-400 mt-1.5">'+escHtml(f[1])+(req?' *':'')+'</label>')+input
  +'<div id="'+prefix+f[0]+'_err" class="hidden text-[11px] font-black mt-1" style="color:#f87171"></div>';
}
let MY_PROFILE_REQUEST=null, MY_APPROVED_PROFILE=null, PROFILE_BUSY=false;
function profileRequestId(){ return 'staff-profile-request-'+(CURRENT_UID||HOME_EMAIL.replace(/[^a-z0-9]/gi,'-')); }
function approvedStaffRecord(){
  return (STAFF_CONFIG||[]).find(x=>x.email&&x.email.toLowerCase()===HOME_EMAIL)
      || (STAFF_CONFIG||[]).find(x=>x.profile&&x.profile.email&&x.profile.email.toLowerCase()===HOME_EMAIL)
      || (STAFF_CONFIG||[]).find(x=>x.name&&x.name.toLowerCase()===(CURRENT_STAFF||'').toLowerCase()) || null;
}
function profileSummary(p){
  if(!p||!PROFILE_KEYS.some(k=>p[k])) return '';
  return PROFILE_FIELDS.filter(f=>p[f[0]]).map(f=>`<div class="flex gap-2 py-1 border-b border-slate-700/60"><div class="w-40 shrink-0 text-[11px] font-bold text-slate-400">${escHtml(f[1])}</div><div class="min-w-0 break-words">${escHtml(p[f[0]])}</div></div>`).join('');
}
function profileDatePick(id){
 const b=document.getElementById(id); if(!b)return;
 const d=document.createElement('input'); d.type='date'; d.value=b.value||'';
 d.style.cssText='position:fixed;opacity:0;pointer-events:none';
 document.body.appendChild(d);
 d.onchange=()=>{ b.value=d.value; b.textContent=(d.value||'Select date')+' ▾'; d.remove(); };
 d.oncancel=()=>d.remove();
 if(d.showPicker)d.showPicker(); else d.click();
}
// ONE renderer for both places.
function buildStaffProfileFields(elId,prefix,values){
  const el=document.getElementById(elId); if(!el) return;
  el.innerHTML=PROFILE_FIELDS.map(f=>{
    const head=f[3]?'<div class="font-black text-emerald-400 text-sm pt-3">'+escHtml(f[3])+'</div>':'';
    return head+profileFieldInput(prefix,f,values);
  }).join('');
}
function buildProfileFields(values){
  const el=document.getElementById('profileFields'); if(!el) return;
  el.innerHTML=PROFILE_FIELDS.map(f=>{
    const head=f[3]?'<div class="font-black text-emerald-400 text-sm pt-3">'+escHtml(f[3])+'</div>':'';
    return head+profileFieldInput('sp_',f,values);
  }).join('');
}

function profileHasData(p){return !!(p&&PROFILE_KEYS.some(k=>p[k]));}
function renderProfileHome(){
  const home=document.getElementById('profileHome'); if(!home)return;
  const req=MY_PROFILE_REQUEST, pending=req&&req.status==='pending';
  let status='';
  if(CURRENT_LEVEL==='Owner')status='<div class="w-full py-3.5 rounded-full font-black tracking-wide text-center" style="background:#fef3c7;color:#92400e;border:2px solid #f59e0b">👁 VIEW ONLY</div>';
  else if(pending)status='<button class="w-full py-3.5 rounded-full font-black tracking-wide" style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d">⏳ PENDING APPROVAL</button>';
  else if(req&&req.status==='approved')status='<button class="w-full py-3.5 rounded-full font-black tracking-wide" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">✅ APPROVED</button>';
  else if(req&&req.status==='rejected')status='<button class="w-full py-3.5 rounded-full font-black tracking-wide" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">❌ REJECTED</button>';
  home.innerHTML=status;
}
function toggleProfileView(){
  const v=document.getElementById('profileView'); if(!v)return;
  const show=v.classList.contains('hidden');
  if(show){
    const p=(MY_PROFILE_REQUEST&&MY_PROFILE_REQUEST.status==='pending'&&MY_PROFILE_REQUEST.profile)||MY_APPROVED_PROFILE||(MY_PROFILE_REQUEST&&MY_PROFILE_REQUEST.profile);
    document.getElementById('profileApproved').innerHTML=profileSummary(p);
    document.getElementById('profileEditForm').classList.add('hidden');
    const eb=v.querySelector('button'); if(eb) eb.style.display=CURRENT_LEVEL==='Owner'?'none':'';
  }
  v.classList.toggle('hidden',!show);
}
async function loadMyProfile(){
  if(!canOpenStaffProfile()) return;
  try{
    if(!DB) initFirebase();
    await loadStaffConfig();
    const rec=approvedStaffRecord(); MY_APPROVED_PROFILE=(rec&&rec.profile)||null;
    const doc=await DB.collection('pettycash').doc(profileRequestId()).get();
    MY_PROFILE_REQUEST=doc.exists?doc.data():null;
    renderProfileHome(); updateProfileBadge(); toggleProfileEdit(true);
    { const q=document.getElementById('profileAdminQueue'); if(q)q.innerHTML=''; }
  }catch(e){ showToast('Could not load profile. Check internet and try again.'); }
}
function toggleProfileEdit(force){
  if(force&&ownerViewOnly()) return;
  const form=document.getElementById('profileEditForm'); if(!form)return;
  const show=force!==undefined?force:form.classList.contains('hidden');
  if(show){
    const values=(MY_PROFILE_REQUEST&&MY_PROFILE_REQUEST.status==='pending'&&MY_PROFILE_REQUEST.profile)||MY_APPROVED_PROFILE||{email:HOME_EMAIL,fullName:CURRENT_STAFF||''};
    buildProfileFields(values);
    const sb=document.getElementById('profileSubmitBtn'); if(sb)sb.textContent='SEND TO APPROVAL';
    const ft=document.getElementById('profileFormTitle'); if(ft)ft.textContent='CREATE STAFF PROFILE';
    document.getElementById('profileView').classList.add('hidden');
    const cb=document.getElementById('profileCreateBtn'); if(cb)cb.classList.add('hidden');
    form.classList.remove('hidden');
    if(CURRENT_LEVEL==='Owner'){ form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=true); const sb2=document.getElementById('profileSubmitBtn'); if(sb2){sb2.disabled=true;sb2.textContent='👁 VIEW ONLY';} }
  }else{ form.classList.add('hidden'); renderProfileHome(); }
}
async function submitProfileRequest(){
  if(ownerViewOnly())return;
  if(PROFILE_BUSY||!canOpenStaffProfile())return;
  const profile={}; PROFILE_KEYS.forEach(k=>profile[k]=(document.getElementById('sp_'+k)?.value||'').trim());
  if(!profile.fullName){showToast('Enter Full Name');return;}
  profile.emiratesId=formatEmiratesId(profile.emiratesId);
  if(!validateProfileFields('sp_',profile))return;
  const uae=profile.uaeMobile.replace(/\s/g,'');
  profile.uaeMobile=uae; if(!profile.email)profile.email=HOME_EMAIL;
  profile.position=(MY_APPROVED_PROFILE&&MY_APPROVED_PROFILE.position)||profile.position||'';
  PROFILE_BUSY=true; const sb=document.getElementById('profileSubmitBtn'); if(sb){sb.disabled=true;sb.textContent='⏳ SENDING…';}
  try{
    if(!DB)initFirebase();
    const id=profileRequestId();
    const req={uid:CURRENT_UID||'',email:HOME_EMAIL,name:CURRENT_STAFF||profile.fullName,profile:profile,status:'pending',submittedAt:Date.now(),reviewedAt:0,reviewedBy:''};
    await DB.collection('pettycash').doc(id).set(req);
    const idxRef=DB.collection('pettycash').doc('staff-profile-request-index');
    await DB.runTransaction(async tx=>{ const d=await tx.get(idxRef); const ids=(d.exists&&d.data().ids)||[]; if(!ids.includes(id))ids.push(id); tx.set(idxRef,{ids:ids}); });
    MY_PROFILE_REQUEST=req; toggleProfileEdit(false); await loadMyProfile();
    showToast('⏳ Profile sent for admin approval');
  }catch(e){showToast('Could not send profile request. Try again.');}
  finally{PROFILE_BUSY=false; if(sb)sb.disabled=false;}
}
async function fetchProfileRequests(){
  if(!DB)initFirebase();
  const idx=await DB.collection('pettycash').doc('staff-profile-request-index').get();
  const ids=(idx.exists&&idx.data().ids)||[];
  const out=[];
  for(const id of ids){ const d=await DB.collection('pettycash').doc(id).get(); if(d.exists)out.push({id:id,...d.data()}); }
  return out.sort((x,y)=>(y.submittedAt||0)-(x.submittedAt||0));
}
function updateProfileBadge(count){
  const b=document.getElementById('profileBadge'); if(!b)return;
  if(count!==undefined){b.textContent=count?('('+count+' pending)') :'';return;}
  b.textContent=(MY_PROFILE_REQUEST&&MY_PROFILE_REQUEST.status==='pending')?'(⏳ pending)':'';
}
async function loadProfileRequests(targetId){
  const el=document.getElementById(targetId); if(!el||CURRENT_ROLE!=='admin')return;
  el.innerHTML='';
  try{
    await loadStaffConfig();
    const reqs=(await fetchProfileRequests()).filter(r=>r.status==='pending'&&(isSuperAdmin()||String(r.email||'').toLowerCase()!==SUPER_ADMIN_EMAIL));
    updateProfileBadge(reqs.length);
    if(!reqs.length){el.innerHTML='';return;}
    el.innerHTML='<div class="font-black tracking-wide mb-2">📝 PROFILE REQUESTS ('+reqs.length+')</div>'+reqs.map(r=>{
      const old=((STAFF_CONFIG||[]).find(x=>(x.email&&x.email.toLowerCase()===r.email)||(x.name&&x.name.toLowerCase()===(r.name||'').toLowerCase()))||{}).profile||{};
      const changes=PROFILE_FIELDS.filter(f=>(r.profile?.[f[0]]||'')!==(old[f[0]]||'')).map(f=>`<div class="text-xs py-1 border-b border-slate-700/60"><b class="text-slate-400">${escHtml(f[1])}:</b> ${old[f[0]]?escHtml(old[f[0]])+' → ':''}<b>${escHtml(r.profile?.[f[0]]||'(blank)')}</b></div>`).join('')||'<div class="text-xs text-slate-400">No field changes.</div>';
      return `<div class="bg-slate-800 border border-amber-500/50 rounded-2xl p-3 mb-2"><div class="font-black">👤 ${escHtml(r.name||r.email)} <span class="text-amber-400 text-xs">⏳ PENDING</span></div><div class="text-[11px] text-slate-400">${escHtml(r.email||'')} • ${r.submittedAt?new Date(r.submittedAt).toLocaleString():''}</div><div class="mt-2">${changes}</div><div class="flex gap-2 mt-3"><button onclick="reviewProfileRequest('${r.id}',true,this)" class="flex-1 py-2.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-black text-xs">✅ APPROVE & SAVE</button><button onclick="reviewProfileRequest('${r.id}',false,this)" class="flex-1 py-2.5 rounded-full bg-red-100 text-red-800 border border-red-300 font-black text-xs">❌ REJECT</button></div></div>`;
    }).join('');
  }catch(e){el.innerHTML='<div class="text-sm text-red-400">Could not load profile requests.</div>';}
}
async function reviewProfileRequest(id,approve,btn){
  if(ownerViewOnly())return;
  if(PROFILE_BUSY||CURRENT_ROLE!=='admin')return; PROFILE_BUSY=true;
  if(btn){btn.disabled=true;btn.textContent='⏳ PLEASE WAIT…';}
  try{
    if(!DB)initFirebase();
    const ref=DB.collection('pettycash').doc(id); const doc=await ref.get();
    if(!doc.exists||doc.data().status!=='pending'){showToast('Request already reviewed');return;}
    const r=doc.data();
    if(!isSuperAdmin()&&String(r.email||'').toLowerCase()===SUPER_ADMIN_EMAIL){showToast('Not allowed');return;}
    if(approve){
      await loadStaffConfig();
      let rec=(STAFF_CONFIG||[]).find(x=>x.email&&x.email.toLowerCase()===r.email)
           || (STAFF_CONFIG||[]).find(x=>x.profile&&x.profile.email&&x.profile.email.toLowerCase()===r.email)
           || (STAFF_CONFIG||[]).find(x=>x.name&&x.name.toLowerCase()===(r.name||'').toLowerCase());
      if(rec){rec.profile=r.profile;rec.email=r.email;rec.profileApprovedAt=Date.now();rec.profileApprovedBy=HOME_EMAIL;}
      else STAFF_CONFIG.push({name:r.name||r.profile.fullName||r.email,email:r.email,passHash:'',profile:r.profile,profileApprovedAt:Date.now(),profileApprovedBy:HOME_EMAIL});
      await saveStaffConfig();
    }
    await ref.set({status:approve?'approved':'rejected',reviewedAt:Date.now(),reviewedBy:HOME_EMAIL},{merge:true});
    showToast(approve?'✅ Profile approved and saved':'❌ Profile request rejected');
    await loadProfileRequests('adminProfileQueue'); refreshNotifBadge();
    if(!document.getElementById('profileScreen').classList.contains('hidden')) loadMyProfile();
  }catch(e){showToast('Could not review request. Try again.');}
  finally{PROFILE_BUSY=false;}
}


/* ===== NEW STAFF PROFILE (public, login page) -> admin creates ID =====
   Submit writes pettycash/new-staff-request-<ts>-<random> and appends
   its id to pettycash/new-staff-request-index. No account is created.
   Duplicate name/mobile (existing staff or pending request) warns
   first; tapping SEND ANYWAY still sends. Admin approves inside
   Admin > Staff Management > NEW STAFF REQUEST. */
let NS_DUP_CONFIRMED=false, NS_BUSY=false;
function designationOptionsHtml(sel){
  return '<option value="">Select designation</option>'+DESIGNATIONS.map(d=>'<option '+(d===sel?'selected':'')+'>'+escHtml(d)+'</option>').join('');
}
function levelOptionsHtml(sel){
  return '<option value="">Select user level</option>'+USER_LEVELS.map(l=>'<option '+(l===sel?'selected':'')+'>'+l+'</option>').join('');
}
function buildNewStaffFields(){ buildStaffProfileFields('nsFields','ns_',{}); }
function toggleNewStaffForm(force){
  const f=document.getElementById('newStaffForm'); if(!f) return;
  const show=force!==undefined?force:f.classList.contains('hidden');
  if(show){ buildNewStaffFields(); NS_DUP_CONFIRMED=false;
    const w=document.getElementById('nsWarn'); if(w)w.classList.add('hidden');
    const b=document.getElementById('nsSubmitBtn'); if(b)b.textContent='SEND STAFF PROFILE';
    f.classList.remove('hidden'); f.scrollIntoView({behavior:'smooth'});
  }else f.classList.add('hidden');
}
function nsMobileKey(m){ return String(m||'').replace(/\D/g,'').replace(/^971/,'').replace(/^0/,''); }
async function fetchNewStaffRequests(){
  if(!DB) initFirebase();
  const idx=await DB.collection('pettycash').doc('new-staff-request-index').get();
  const ids=(idx.exists&&idx.data().ids)||[];
  const out=[];
  for(const id of ids){ const d=await DB.collection('pettycash').doc(id).get(); if(d.exists)out.push({id:id,...d.data()}); }
  return out.sort((x,y)=>(y.submittedAt||0)-(x.submittedAt||0));
}
async function submitNewStaffRequest(){
  if(NS_BUSY) return;
  const profile={}; PROFILE_KEYS.forEach(k=>profile[k]=(document.getElementById('ns_'+k)?.value||'').trim());
  if(!profile.fullName){ showToast('Enter Full Name'); return; }
  profile.emiratesId=formatEmiratesId(profile.emiratesId);
  if(!validateProfileFields('ns_',profile))return;
  const uae=profile.uaeMobile.replace(/\s/g,'');
  profile.uaeMobile=uae; profile.position='';
  NS_BUSY=true; const sb=document.getElementById('nsSubmitBtn'); if(sb)sb.disabled=true;
  try{
    if(!DB) initFirebase();
    if(!NS_DUP_CONFIRMED){
      const nameKey=profile.fullName.trim().toLowerCase(), mobKey=nsMobileKey(uae||profile.whatsapp);
      let dup='';
      try{
        await loadStaffConfig();
        const hit=(STAFF_CONFIG||[]).find(x=>String(x.name||'').trim().toLowerCase()===nameKey
          ||(mobKey&&[x.profile&&x.profile.uaeMobile,x.profile&&x.profile.whatsapp].some(m=>nsMobileKey(m)===mobKey)));
        if(hit) dup='existing staff "'+(hit.name||profile.fullName)+'"';
      }catch(e){}
      if(!dup){
        try{
          const pend=(await fetchNewStaffRequests()).filter(r=>r.status==='pending');
          const hit=pend.find(r=>String((r.profile&&r.profile.fullName)||r.name||'').trim().toLowerCase()===nameKey
            ||(mobKey&&[r.profile&&r.profile.uaeMobile,r.profile&&r.profile.whatsapp].some(m=>nsMobileKey(m)===mobKey)));
          if(hit) dup='a pending new staff request for "'+((hit.profile&&hit.profile.fullName)||hit.name||profile.fullName)+'"';
        }catch(e){}
      }
      if(dup){
        NS_DUP_CONFIRMED=true;
        const w=document.getElementById('nsWarn');
        if(w){ w.textContent='⚠️ Duplicate warning: this name/mobile matches '+dup+'. Check before sending. Tap SEND ANYWAY only if this is a different person.'; w.classList.remove('hidden'); }
        if(sb)sb.textContent='⚠️ SEND ANYWAY';
        showToast('⚠️ Duplicate warning - check, then SEND ANYWAY if correct');
        return;
      }
    }
    const id='new-staff-request-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
    await DB.collection('pettycash').doc(id).set({profile:profile,name:profile.fullName,mobile:uae||profile.whatsapp||'',status:'pending',submittedAt:Date.now(),reviewedAt:0,reviewedBy:''});
    const idxRef=DB.collection('pettycash').doc('new-staff-request-index');
    await DB.runTransaction(async tx=>{ const d=await tx.get(idxRef); const ids=(d.exists&&d.data().ids)||[]; if(!ids.includes(id))ids.push(id); tx.set(idxRef,{ids:ids}); });
    PROFILE_KEYS.forEach(k=>{const el=document.getElementById('ns_'+k); if(el)el.value='';});
    toggleNewStaffForm(false);
    showToast('✅ Staff profile sent. Admin will create your login ID.');
  }catch(e){ console.error(e); showToast('Could not send staff profile. Try again.'); }
  finally{ NS_BUSY=false; if(sb)sb.disabled=false; }
}
async function loadNewStaffRequests(){
  const el=document.getElementById('newStaffQueue'); if(!el||CURRENT_ROLE!=='admin')return;
  try{
    const reqs=(await fetchNewStaffRequests()).filter(r=>r.status==='pending'&&(isSuperAdmin()||String((r.profile&&r.profile.email)||r.email||'').toLowerCase()!==SUPER_ADMIN_EMAIL));
    if(!reqs.length){ el.innerHTML='<div class="text-sm text-slate-400 py-1">No new staff requests.</div>'; return; }
    el.innerHTML=reqs.map(r=>{
      const p=r.profile||{};
      const suggest=String(p.fullName||r.name||'').trim().toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9._-]/g,'');
      const desig=parseDesignations(p.position)[0]||(DESIGNATIONS.find(d=>d.toLowerCase()===String(p.applyFor||'').trim().toLowerCase())||'');
      return '<div class="bg-slate-800 border border-emerald-500/50 rounded-2xl p-3 mb-2">'
        +'<div class="font-black">🆕 '+escHtml(p.fullName||r.name||'New staff')+' <span class="text-amber-400 text-xs">⏳ PENDING</span></div>'
        +'<div class="text-[11px] text-slate-400">'+(r.submittedAt?new Date(r.submittedAt).toLocaleString():'')+'</div>'
        +'<div class="mt-2 text-sm text-slate-300">'+profileSummary(p)+'</div>'
        +'<div class="font-black text-sm pt-3">✅ APPROVE - CREATE USER ID</div>'
        +'<label class="block text-[11px] font-bold text-slate-400 mt-1">Username (login ID)</label>'
        +'<div class="flex items-center gap-1"><input id="nsr_user_'+r.id+'" value="'+escHtml(suggest)+'" autocomplete="off" class="flex-1 min-w-0 bg-slate-700 rounded-xl px-3 py-2.5 outline-none text-sm"><span class="text-xs font-bold text-slate-400">@wellmartdip.com</span></div>'
        +'<label class="block text-[11px] font-bold text-slate-400 mt-1.5">Designation (label only)</label>'
        +'<select id="nsr_desig_'+r.id+'" class="w-full bg-slate-700 rounded-xl px-3 py-2.5 outline-none text-sm font-bold">'+designationOptionsHtml(desig)+'</select>'
        +'<label class="block text-[11px] font-bold text-slate-400 mt-1.5">User Level (rights come from level)</label>'
        +'<select id="nsr_level_'+r.id+'" class="w-full bg-slate-700 rounded-xl px-3 py-2.5 outline-none text-sm font-bold">'+levelOptionsHtml('Staff')+'</select>'
        +'<label class="block text-[11px] font-bold text-slate-400 mt-1.5">Temporary Password (staff must change at first login)</label>'
        +'<input id="nsr_pass_'+r.id+'" type="text" placeholder="Temporary password" autocomplete="off" class="w-full bg-slate-700 rounded-xl px-3 py-2.5 outline-none text-sm">'
        +'<div class="flex gap-2 mt-3"><button onclick="approveNewStaffRequest(\''+r.id+'\',this)" class="flex-1 py-2.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-black text-xs">➕ CREATE USER ID</button>'
        +'<button onclick="rejectNewStaffRequest(\''+r.id+'\',this)" class="flex-1 py-2.5 rounded-full bg-red-100 text-red-800 border border-red-300 font-black text-xs">❌ REJECT</button></div></div>';
    }).join('');
  }catch(e){ console.error(e); el.innerHTML='<div class="text-sm text-red-400">Could not load new staff requests.</div>'; }
}
async function approveNewStaffRequest(id,btn){
  if(ownerViewOnly())return;
  if(PROFILE_BUSY||CURRENT_ROLE!=='admin')return; PROFILE_BUSY=true;
  if(btn){btn.disabled=true;btn.textContent='⏳ PLEASE WAIT…';}
  try{
    if(!DB)initFirebase();
    const ref=DB.collection('pettycash').doc(id); const doc=await ref.get();
    if(!doc.exists||doc.data().status!=='pending'){ showToast('Request already reviewed'); return; }
    const r=doc.data(), p=r.profile||{};
    const created=await createStaffUserCore({
      username:document.getElementById('nsr_user_'+id)?.value||'',
      name:p.fullName||r.name||'',
      pass:document.getElementById('nsr_pass_'+id)?.value||'',
      designation:document.getElementById('nsr_desig_'+id)?.value||'',
      level:document.getElementById('nsr_level_'+id)?.value||'',
      profile:p});
    await ref.set({status:'approved',username:created.email,level:created.level,designation:created.designation,reviewedAt:Date.now(),reviewedBy:HOME_EMAIL},{merge:true});
    showToast('✅ User ID created: '+created.email+' (Level: '+created.level+')');
    await loadNewStaffRequests(); renderStaffList(); refreshNotifBadge();
  }catch(e){
    console.error(e);
    showToast(e.code==='auth/email-already-in-use'?'Username already exists':(e.message&&!/VIEW ONLY/.test(e.message)?e.message:'Could not create user ID. Try again.'));
    if(btn){btn.disabled=false;btn.textContent='➕ CREATE USER ID';}
  }finally{ PROFILE_BUSY=false; }
}
async function rejectNewStaffRequest(id,btn){
  if(ownerViewOnly())return;
  if(PROFILE_BUSY||CURRENT_ROLE!=='admin')return; PROFILE_BUSY=true;
  if(btn){btn.disabled=true;btn.textContent='⏳ PLEASE WAIT…';}
  try{
    if(!DB)initFirebase();
    await DB.collection('pettycash').doc(id).set({status:'rejected',reviewedAt:Date.now(),reviewedBy:HOME_EMAIL},{merge:true});
    showToast('❌ New staff request rejected');
    await loadNewStaffRequests(); refreshNotifBadge();
  }catch(e){ showToast('Could not reject request. Try again.'); if(btn)btn.disabled=false; }
  finally{ PROFILE_BUSY=false; }
}

/* First-login forced password change */
function showForceChangePassword(onDone){
  let ov=document.getElementById('forceChangeOverlay');
  if(!ov){ov=document.createElement('div');ov.id='forceChangeOverlay';
    ov.style.cssText='position:fixed;inset:0;z-index:300;background:rgba(15,23,42,.78);display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML='<div style="background:#fff;border-radius:24px;padding:22px;width:100%;max-width:380px">'
    +'<div style="font-weight:900;font-size:20px;color:#0c4a6e">Change Password</div>'
    +'<div style="font-size:13px;color:#64748b;margin:6px 0 14px">First login: set your own new password to continue.</div>'
    +'<input id="forceNewPass" type="password" autocomplete="new-password" placeholder="New password (min 6 characters)" style="width:100%;box-sizing:border-box;border:2px solid #e0f2fe;border-radius:14px;padding:12px;margin-bottom:10px">'
    +'<input id="forceConfirmPass" type="password" autocomplete="new-password" placeholder="Confirm new password" style="width:100%;box-sizing:border-box;border:2px solid #e0f2fe;border-radius:14px;padding:12px">'
    +'<div id="forceChangeErr" style="color:#dc2626;font-weight:700;font-size:13px;min-height:18px;margin:8px 0"></div>'
    +'<button id="forceChangeBtn" style="width:100%;background:#dcfce7;color:#15803d;border:1px solid #86efac;font-weight:900;border-radius:999px;padding:13px">CHANGE PASSWORD</button></div>';
    document.body.appendChild(ov);}
  ov.style.display='flex';
  const btn=document.getElementById('forceChangeBtn'),err=document.getElementById('forceChangeErr');
  btn.disabled=false; err.textContent='';
  btn.onclick=async()=>{
    const np=document.getElementById('forceNewPass').value, cp=document.getElementById('forceConfirmPass').value;
    if(np.length<6){err.textContent='Password must be at least 6 characters';return;}
    if(np!==cp){err.textContent='Passwords do not match';return;}
    btn.disabled=true; err.textContent='';
    try{
      const user=AUTH.currentUser; if(!user) throw new Error('no user');
      await user.updatePassword(np);
      await DB.collection('pettycash').doc('staff-access-'+user.uid).set({mustChangePassword:false},{merge:true});
      ov.style.display='none';
      document.getElementById('forceNewPass').value='';document.getElementById('forceConfirmPass').value='';
      if(onDone)onDone();
    }catch(e){btn.disabled=false;err.textContent='Could not change password. Try again.';}
  };
  setTimeout(()=>document.getElementById('forceNewPass').focus(),100);
}
// ===== PETTY CASH =====
let CASH={petty:0,income:0,counter:0,expenses:[],incomes:[],days:[],dayOpen:false,counterCloses:[],counterAdds:[],shiftStarts:[],lastCounterCloseT:0,dayStartT:0,transfers:[],customSuppliers:[],tempPays:[],tempLoans:[],bankBalance:0,bankMagBalance:0,bankNetBalance:0,openingChange:0,bankPayments:[],bankToMain:0,bankMainEntries:[],adminShiftOpenings:[],businessDate:'',shiftOpenEditable:true,carryMismatch:null};
let CASH_TAB='main';
let CASH_TAB_FORCE=false; // EDIT SHIFT OPENING admin route to Close Counter
// ADMIN SHIFT WORK (z154): local UI context only, never a normal open
// shift. {shift,userName,startT,wasClosed,wasNotOpen}. A not-open shift
// opened for admin work carries adminWork:true on its shiftStart rec so
// normal-user logic can ignore it; a closed shift stays closed in shared
// data while admin works in it. Entries created/last edited by admin
// carry adminEntry:true and display " (admin)".
let ADMIN_WORK=null;
let ADMIN_WORK_USER={}; // shift -> selected user in Admin controls
// z158: NOT OPEN admin fields stay hidden until OPEN is pressed;
// VIEW is a read-only overlay below LIVE SHIFT (never ADMIN_WORK).
// z160 ADMIN DAY SHIFT: admin without VIEW/EDIT/OPEN on a user shift
// is on the internal day-basis ADMIN DAY SHIFT (business day, not
// Shift 1/2, staff never sees it). Admin Payments live in the
// PAYMENTS tab in that mode (OTHER = Other Income + Opening Balance
// only); VIEW locks ALL tabs read-only; EDIT/OPEN make that user
// shift editable (ADMIN WORKING, entries (admin), tally that user);
// EXIT returns to ADMIN DAY SHIFT. New/edited Admin Payments keep
// adminPayment/noShiftAdminPayment/dayCloseExpense and add
// adminDayShift:true; existing records display as ADMIN DAY SHIFT
// with no data rewrite. expenseClass is auto: Supplier=DIRECT, all
// other categories=INDIRECT (no dropdown in form/edit/day-edit).
// z159: Admin Close Counter starts with ONLY the ADMIN SHIFT WORK
// two rows; the lower LIVE SHIFT section stays hidden for admin
// until VIEW / EDIT / OPEN is pressed, and EXIT VIEW / EXIT ADMIN
// WORK / cancelling OPEN hides it again. Staff see LIVE SHIFT
// normally always. There is no FULL CLOSE SHIFT button: full close
// is the lower Close Counter form + its final CLOSE COUNTER button
// (closed-shift edit keeps UPDATE). CLOSE TEMPORARY remains.
let ADMIN_OPEN_FORM=null; // {shift,user,petty,change} admin only
let ADMIN_VIEW=null; // {shift,startT} admin only, read-only
// z163 admin Daily Sale entry: admin first sees ONLY three shift
// cards (SHIFT 1 / SHIFT 2 / ADMIN SHIFT). ADMIN_ENTRY=null is that
// picker; 'admin' is the ADMIN SHIFT day tabs. A selected user shift
// is ADMIN_VIEW / ADMIN_WORK / ADMIN_OPEN_FORM as before. EXIT/back
// from a selected or ADMIN SHIFT returns to the picker. Staff never
// see the picker and keep their own shift/tabs/figures.
let ADMIN_ENTRY=null;
// z164 Close Day shortcuts: OTHER INCOME / ADMIN PAYMENTS / BANK TO
// SHOP on the Close Day screen open the same forms as their tabs.
// Save or Cancel returns to the same Close Day place: same tab and
// context, physical-cash input preserved, and the shortcuts row kept
// at the same viewport position (anchored, so report growth above it
// after a save does not move the user's place).
let CLOSE_DAY_RETURN=null; // {kind:'income'|'adminpay'|'bankmain',scrollTop,anchorDelta,physicalCash,adminEntry,pageTab}
// z165 Close Day page tabs (OPENING/ADMIN SHIFT/SHIFT 1/SHIFT 2/BANK/
// DAY CLOSE, default DAY CLOSE). State persists across re-renders and
// shortcut save/cancel return; physical draft is the static input.
let CLOSE_DAY_PAGE_TAB='dayclose';
function setCloseDayPageTab(tab){
  if(!['opening','admin','shift1','shift2','bank','dayclose'].includes(tab)) return;
  CLOSE_DAY_PAGE_TAB=CLOSE_DAY_PAGE_TAB===tab?'':tab; renderCash();
}
function closeDayReturnTab(kind){ return kind==='income'?'income':kind==='adminpay'?'main':'bank'; }
function captureCloseDayReturn(kind){
  const box=document.getElementById('pettyScreen');
  const anchor=document.getElementById('dayCloseShortcuts');
  const phys=document.getElementById('physicalCash');
  CLOSE_DAY_RETURN={kind,
    scrollTop:box?box.scrollTop:0,
    anchorDelta:(box&&anchor)?anchor.getBoundingClientRect().top-box.getBoundingClientRect().top:null,
    physicalCash:phys?phys.value:'',
    adminEntry:ADMIN_ENTRY,pageTab:'dayclose'}; // shortcuts live on DAY CLOSE only
}
function clearCloseDayReturn(){ CLOSE_DAY_RETURN=null; paintCloseDayReturnUI(); }
function returnToCloseDay(kind){
  if(!CLOSE_DAY_RETURN||CLOSE_DAY_RETURN.kind!==kind) return false;
  const r=CLOSE_DAY_RETURN; CLOSE_DAY_RETURN=null;
  if(isAdminLike()&&!adminShiftContext()) ADMIN_ENTRY=r.adminEntry==='admin'?'admin':ADMIN_ENTRY;
  CLOSE_DAY_PAGE_TAB='dayclose'; // save/cancel always return to DAY CLOSE
  CASH_TAB='close'; CASH_TAB_FORCE=false;
  applyCashTabPermissions(); renderCash();
  const phys=document.getElementById('physicalCash');
  if(phys&&r.physicalCash!=null&&phys.value!==r.physicalCash){
    phys.value=r.physicalCash; renderCash(); // status follows restored input
  }
  const restore=()=>{
    const box=document.getElementById('pettyScreen');
    const anchor=document.getElementById('dayCloseShortcuts');
    if(!box) return;
    if(anchor&&anchor.offsetParent!==null&&r.anchorDelta!=null)
      box.scrollTop+=(anchor.getBoundingClientRect().top-box.getBoundingClientRect().top)-r.anchorDelta;
    else box.scrollTop=r.scrollTop||0;
  };
  restore();
  if(window.requestAnimationFrame) requestAnimationFrame(restore);
  setTimeout(restore,80);
  return true;
}
function cancelCloseDayShortcut(kind){
  const editReturnKind=!CASH_EDIT?null:CASH_EDIT.kind==='income'?'income'
    :['adminPayCash','adminPayBank'].includes(CASH_EDIT.kind)?'adminpay'
    :CASH_EDIT.kind==='bankMain'?'bankmain':null;
  if(editReturnKind===kind) cancelCashEdit();
  if(kind==='income') clearIncomeForm();
  else if(kind==='adminpay') clearAdminPayForm();
  else if(kind==='bankmain'){
    const a=document.getElementById('bankMainAmt'); if(a) a.value='';
    const acc=document.getElementById('bankMainAccount'); if(acc) acc.value='';
    const sel=document.getElementById('bankMainShift'); if(sel) delete sel.dataset.touched;
  }
  if(!returnToCloseDay(kind)) renderCash();
}
function ensureCloseDayCancelButtons(){
  [['income','incSaveBtn',false],['adminpay','admSaveBtn',false],['bankmain','bankMainBtn',true]]
  .forEach(([kind,btnId,afterRow])=>{
    const btn=document.getElementById(btnId); if(!btn) return;
    let c=document.getElementById('closeDayCancel-'+kind);
    if(!c){
      c=document.createElement('button');
      c.type='button'; c.id='closeDayCancel-'+kind;
      c.textContent='✖ CANCEL - BACK TO CLOSE DAY';
      c.className='w-full mt-2 py-3 rounded-2xl font-black';
      c.style.cssText='background:#fee2e2;color:#991b1b;border:1px solid #fca5a5';
      c.onclick=()=>cancelCloseDayShortcut(kind);
      (afterRow?btn.parentElement:btn).insertAdjacentElement('afterend',c);
    }
  });
}
function paintCloseDayReturnUI(){
  ensureCloseDayCancelButtons();
  ['income','adminpay','bankmain'].forEach(kind=>{
    const c=document.getElementById('closeDayCancel-'+kind);
    if(c) c.style.display=(CLOSE_DAY_RETURN&&CLOSE_DAY_RETURN.kind===kind)?'':'none';
  });
  ensureCloseDayShortcutButtons();
}
function ensureCloseDayShortcutButtons(){
  const adminBtn=document.getElementById('closeDayAdminPayBtn');
  if(!adminBtn||!adminBtn.parentElement) return;
  let bankBtn=document.getElementById('closeDayBankMainBtn');
  if(!bankBtn){
    bankBtn=document.createElement('button');
    bankBtn.type='button'; bankBtn.id='closeDayBankMainBtn';
    bankBtn.textContent='BANK TO SHOP (CASH)';
    bankBtn.className='flex-1 py-3 rounded-full font-black text-xs';
    bankBtn.style.cssText='background:#e0f2fe;color:#155e86;border:1px solid #7dd3fc;min-width:140px';
    bankBtn.onclick=()=>openCloseDayBankToShop();
    adminBtn.parentElement.appendChild(bankBtn);
    const head=document.querySelector('#dayCloseShortcuts > div');
    if(head) head.textContent='OTHER INCOME / ADMIN PAYMENTS / BANK TO SHOP (ADMIN DAY SHIFT)';
  }
  // Day main-cash destination is Admin Shift work, like Admin
  // Payments: admin in ADMIN SHIFT only, never inside a user shift.
  bankBtn.style.display=(isAdminLike()&&!adminShiftContext())?'':'none';
}
function adminPickerMode(){ return isAdminLike()&&!adminShiftContext()&&ADMIN_ENTRY!=='admin'; }
function enterAdminShift(){
  if(!isAdminLike()) return;
  ADMIN_ENTRY='admin'; CASH_TAB='main'; CASH_TAB_FORCE=false;
  showScreen('pettyScreen'); renderCash();
}
// z165 DAY AND SHIFT HISTORY: 4th card beside SHIFT 1 / SHIFT 2 / ADMIN
// SHIFT in the admin entry picker. Opens ADMIN SHIFT > Close Day
// scrolled to the DAY AND SHIFT HISTORY list; tapping a day opens it
// read-only in the same 6-tab Close Day layout, Back returns here.
function openDayAndShiftHistory(){
  if(!isAdminLike()){ showToast('DAY AND SHIFT HISTORY is admin only'); return; }
  ADMIN_ENTRY='admin'; CASH_TAB='close'; CASH_TAB_FORCE=false;
  showScreen('pettyScreen'); applyCashTabPermissions(); renderCash();
  const h=document.getElementById('dayHistoryHeading')||document.getElementById('dayHistory');
  if(h) setTimeout(()=>h.scrollIntoView({behavior:'smooth',block:'start'}),60);
}
function openDaySaleHistory(){ openDayAndShiftHistory(); } // old name alias
function exitToShiftPicker(){ ADMIN_ENTRY=null; CASH_TAB_FORCE=false; renderCash(); }
function pettyBack(){
  if(CLOSE_DAY_RETURN){ cancelCloseDayShortcut(CLOSE_DAY_RETURN.kind); return; }
  if(isAdminLike()){
    const ctx=adminShiftContext();
    if(ctx){
      if(ctx.mode==='view') exitAdminView();
      else if(ctx.mode==='openForm') cancelAdminOpenForm();
      else exitAdminWork();
      return;
    }
    if(ADMIN_ENTRY==='admin'){ exitToShiftPicker(); return; }
  }
  backHome();
}
function renderAdminShiftPicker(){
  const tabs=document.getElementById('cashTabs'); if(!tabs) return;
  const backBtn=document.querySelector('#pettyScreen button[onclick="backHome()"]');
  if(backBtn) backBtn.setAttribute('onclick','pettyBack()');
  let box=document.getElementById('adminShiftPicker');
  if(!box){
    box=document.createElement('div'); box.id='adminShiftPicker';
    box.className='px-3 pt-3 pb-24 max-w-lg w-full mx-auto space-y-3';
    tabs.insertAdjacentElement('beforebegin',box);
  }
  if(!adminPickerMode()){ box.classList.add('hidden'); box.innerHTML=''; return; }
  box.classList.remove('hidden');
  const shiftCard=n=>{
    const rec=shiftStartRec(n), closed=rec&&isShiftClosed(rec);
    const temp=rec&&rec.adminWork&&!closed;
    const detail=!rec?(CASH.dayOpen?'Not opened yet':'Open the day first in ADMIN SHIFT')
      :temp?'Temporary admin open - staff cannot see it':closed?'Closed':'Live';
    const btns=!rec
      ?`<button type="button" ${CASH.dayOpen?'':'disabled'} onclick="revealAdminOpenForm(${n})" class="px-6 py-3 rounded-full font-black text-[12px] shrink-0 ${CASH.dayOpen?'':'opacity-40'}" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b">OPEN</button>`
      :`<button type="button" onclick="viewAdminShift(${n})" class="px-5 py-3 rounded-full font-black text-[12px] shrink-0" style="background:#e2e8f0;color:#334155;border:1px solid #94a3b8">VIEW</button>
        <button type="button" onclick="editAdminShift(${n})" class="px-5 py-3 rounded-full font-black text-[12px] shrink-0" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button>`;
    return `<div class="bg-slate-800 border border-slate-700 rounded-2xl px-4 py-4">
      <div class="flex justify-between gap-2 items-center">
        <div class="min-w-0"><div class="font-black text-base">${escHtml(shiftStatusLine(n,rec))}</div>
        <div class="text-[11px] text-slate-400 mt-0.5">${escHtml(detail)}</div></div>
        <div class="flex gap-1.5 shrink-0">${btns}</div>
      </div></div>`;
  };
  box.innerHTML=shiftCard(1)+shiftCard(2)
    +`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-4 py-4">
      <div class="flex justify-between gap-2 items-center">
        <div class="min-w-0"><div class="font-black text-base">ADMIN SHIFT</div>
        <div class="text-[11px] text-slate-400 mt-0.5">Admin Payments, Other, Bank, Close Counter, Close Day</div></div>
        <button type="button" onclick="enterAdminShift()" class="px-5 py-3 rounded-full font-black text-[12px] shrink-0" style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5">OPEN</button>
      </div></div>`
    +`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-4 py-4">
      <div class="flex justify-between gap-2 items-center">
        <div class="min-w-0"><div class="font-black text-base">DAY AND SHIFT HISTORY</div>
        <div class="text-[11px] text-slate-400 mt-0.5">Past business days - day close and shift closes</div></div>
        <button type="button" onclick="openDayAndShiftHistory()" class="px-5 py-3 rounded-full font-black text-[12px] shrink-0" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">VIEW</button>
      </div></div>`;
}
// Close Counter draft (z158): in-memory only, same session/shift/user.
// Captured on every input/render, restored across Daily Sale tabs and
// back navigation; never saved to the ledger until close/update.
let CC_DRAFT=null; // {key,values:{id:value},changeEditable}
let CC_RENDER_KEY=null; // context the on-screen Close Counter inputs belong to
let CC_RENDER_MODE='none'; // 'edit' | 'view' | 'none'
const CC_DRAFT_IDS=['ccChange','ccCash','ccCardMag','ccCardNet','ccSystem','ccOpenName','ccOpenChange','ccOpenGiven'];
function ccUserKey(){ return (HOME_EMAIL||CURRENT_STAFF||'').toLowerCase(); }
function ccKeyFor(rec){ return rec?ccUserKey()+'|'+Number(rec.shift)+'|'+Number(rec.t):null; }
function ccEditableContext(){
  if(!HOME_EMAIL||ADMIN_VIEW) return null;
  const editClose=EDIT_SHIFT_T?(CASH.counterCloses||[]).find(x=>x.t===EDIT_SHIFT_T)||null:null;
  const editRec=editClose?(openingRecForClose(editClose)
    ||{shift:editClose.shift||1,name:editClose.cashier||editClose.shiftName||'',t:editClose.shiftStartT||editClose.t}):null;
  const awRec=adminWorkRec();
  const rec=editRec||awRec||activeShiftRec()||pausedShiftRecs()[0]||null;
  if(!rec) return null;
  const mine=!!editClose||!!(awRec&&Number(rec.t)===Number(awRec.t))||canFullCloseShift(rec);
  return mine?{rec,editClose,key:ccKeyFor(rec)}:null;
}
function captureCcDraft(){
  if(CC_RENDER_MODE!=='edit'||!CC_RENDER_KEY||ADMIN_VIEW||!HOME_EMAIL) return;
  const values={};
  CC_DRAFT_IDS.forEach(id=>{ const el=document.getElementById(id); if(el) values[id]=el.value; });
  const ch=document.getElementById('ccChange');
  CC_DRAFT={key:CC_RENDER_KEY,values,changeEditable:!!(ch&&!ch.readOnly)};
  // z188: persist draft across tab switches / entry corrections /
  // page reload (session only, cleared on close/day/user/logout).
  try{ sessionStorage.setItem('ccDraft',JSON.stringify(CC_DRAFT)); }catch(_){}
}
function ccDraftInput(){ captureCcDraft(); renderCash(); }
function clearCcDraft(blank){
  CC_DRAFT=null; CC_RENDER_KEY=null; CC_RENDER_MODE='none';
  try{ sessionStorage.removeItem('ccDraft'); }catch(_){}
  if(blank){
    ['ccCash','ccCardMag','ccCardNet','ccSystem','ccOpenName','ccOpenChange','ccOpenGiven']
      .forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
    const ch=document.getElementById('ccChange');
    if(ch){ ch.readOnly=true; ch.classList.add('opacity-70'); }
  }
}
function clearCcSessionState(){
  ADMIN_VIEW=null; ADMIN_OPEN_FORM=null; ADMIN_ENTRY=null; CLOSE_DAY_RETURN=null; clearCcDraft(true);
  const cc=document.getElementById('closeCounterCard');
  if(cc){ delete cc.dataset.viewFor; delete cc.dataset.editFor;
    delete cc.dataset.prefilledFor; delete cc.dataset.adminWorkFor; }
}
function restoreCcDraft(key){
  if(!CC_DRAFT){
    try{ const raw=sessionStorage.getItem('ccDraft');
      if(raw) CC_DRAFT=JSON.parse(raw); }catch(_){}
  }
  if(!CC_DRAFT||CC_DRAFT.key!==key) return false;
  CC_DRAFT_IDS.forEach(id=>{ const el=document.getElementById(id);
    if(el&&CC_DRAFT.values[id]!=null&&el.value!==CC_DRAFT.values[id]) el.value=CC_DRAFT.values[id]; });
  const ch=document.getElementById('ccChange');
  if(ch){ ch.readOnly=!CC_DRAFT.changeEditable; ch.classList.toggle('opacity-70',ch.readOnly); }
  return true;
}
function exitAdminView(render){
  if(!ADMIN_VIEW) return;
  ADMIN_VIEW=null;
  const cc=document.getElementById('closeCounterCard');
  if(cc){ delete cc.dataset.viewFor; delete cc.dataset.editFor;
    delete cc.dataset.prefilledFor; delete cc.dataset.adminWorkFor; }
  // Viewed figures must not leak into the editable form: blank them;
  // the draft (if any) or the saved prefill restores on next render.
  ['ccCash','ccCardMag','ccCardNet','ccSystem','ccOpenName','ccOpenChange','ccOpenGiven']
    .forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
  const ch=document.getElementById('ccChange');
  if(ch){ ch.readOnly=true; ch.classList.add('opacity-70'); }
  CC_RENDER_KEY=null; CC_RENDER_MODE='none';
  ADMIN_ENTRY=null;
  if(render!==false){ renderCash(); showToast('Select SHIFT 1 / SHIFT 2 / ADMIN SHIFT'); }
}
function adminViewRec(){
  if(!ADMIN_VIEW||!isAdminLike()) return null;
  const r=shiftStartRec(ADMIN_VIEW.shift);
  return r&&Number(r.t)===Number(ADMIN_VIEW.startT)?r:null;
}
function adminViewBlocked(){
  if(!adminViewRec()) return false;
  showToast('VIEW ONLY - exit VIEW to make changes'); return true;
}
// Admin with no VIEW/EDIT/OPEN on a user shift = ADMIN DAY SHIFT.
function adminDayShiftMode(){
  return isAdminLike()&&!ADMIN_WORK&&!adminViewRec()&&!ADMIN_OPEN_FORM;
}
function adminEditingPayment(){
  return !!(CASH_EDIT&&['adminPayCash','adminPayBank'].includes(CASH_EDIT.kind));
}
// z162 user-shift parity: VIEW / EDIT / OPEN on a user shift shows
// exactly that user's Daily Sale tabs (designation/data rights;
// Cashier / Sruthi / Faroon = Payments + Close Counter only unless
// their staff data says otherwise), the normal Payments supplier
// form, and Other/Bank/Close for the selected shift only. Admin
// Payments belong to ADMIN DAY SHIFT and never appear in the user
// shift list. A temporary admin-open shift is an existing user
// shift for admin (VIEW/EDIT), not NOT OPEN.
function staffRecordForName(name){
  const n=String(name||'').trim().toLowerCase(); if(!n) return null;
  return (STAFF_CONFIG||[]).find(x=>String(x.name||'').trim().toLowerCase()===n)||null;
}
function designationsForName(name){
  const rec=staffRecordForName(name); if(!rec) return [];
  const d=parseDesignations(rec.designations);
  return d.length?d:parseDesignations(rec.profile&&rec.profile.position);
}
const CASH_TABS_ALL=['main','income','bank','counter','close'];
function dailySaleTabsForUser(name,designations){
  const rec=staffRecordForName(name);
  // Level governs (z178): Cashier = Payments + Close Counter only,
  // Admin/Owner = all tabs, Delivery/Staff = no Daily Sale tabs.
  let level=rec?levelForStaffRecord(rec,name):'';
  if(CURRENT_LEVEL&&String(name||'').trim().toLowerCase()===String(CURRENT_STAFF||'').trim().toLowerCase()) level=CURRENT_LEVEL;
  if(!level&&!rec) level=levelForIdentity('',name,null);
  if(level==='Admin'||level==='Owner') return [...CASH_TABS_ALL];
  if(level==='Cashier') return ['main','counter'];
  if(level) return [];
  // Combined designation, no level: old designation logic.
  const desig=designations&&designations.length?designations:designationsForName(name);
  if(desig.some(d=>['Admin','Manager','Accountant'].includes(d))) return [...CASH_TABS_ALL];
  if(desig.includes('Cashier')) return ['main','counter'];
  if(desig.length) return ['main','counter'];
  return [...CASH_TABS_ALL];
}
function adminShiftContext(){
  if(!isAdminLike()) return null;
  const view=adminViewRec();
  if(view) return {mode:'view',shift:Number(view.shift),name:view.name||'',rec:view};
  const aw=adminWorkRec();
  if(aw&&ADMIN_WORK) return {mode:ADMIN_WORK.wasNotOpen?'open':'edit',shift:Number(aw.shift),name:ADMIN_WORK.userName||aw.name||'',rec:aw};
  if(ADMIN_OPEN_FORM) return {mode:'openForm',shift:Number(ADMIN_OPEN_FORM.shift),name:ADMIN_OPEN_FORM.user||'',rec:null};
  return null;
}
function adminShiftHeading(ctx){
  return 'SHIFT '+Number(ctx.shift)+' \u2014 '+String(ctx.name||'').trim().toUpperCase();
}
function inAdminShiftContext(e,tVal,kind){
  const ctx=adminShiftContext(); if(!ctx) return true;
  if(e&&e.adminDayShift) return false; // Admin Shift (day) entry: never a user shift's
  if(!ctx.rec) return false;
  if(e&&e.shift!=null&&e.shiftStartT==null&&!kind) return Number(e.shift)===Number(ctx.shift);
  const close=shiftCloseRec(ctx.rec);
  return inShiftCtx(e,tVal==null?e.t:tVal,ctxForRec(ctx.rec,close?close.t:null),kind);
}
function adminOpenPendingBlocked(){
  if(isAdminLike()&&ADMIN_OPEN_FORM&&!ADMIN_WORK){
    showToast('Open the user shift first, or EXIT to return to ADMIN DAY SHIFT'); return true;
  }
  return false;
}
function editShiftOpening(){
  const ctx=adminShiftContext(); if(!ctx) return;
  if(ctx.mode==='view'){ showToast('VIEW ONLY - exit VIEW to edit opening'); return; }
  showScreen('pettyScreen');
  CASH_TAB='counter'; CASH_TAB_FORCE=true; // opening edit is the admin route, even outside user tab rights
  applyCashTabPermissions(); renderCash();
  const target=ctx.mode==='openForm'
    ?(['ccAdminOpenPetty'+ctx.shift,'adminOpenPetty'+ctx.shift].map(id=>document.getElementById(id)).find(e=>e&&e.offsetParent!==null))
    :document.getElementById('ccOpeningGroup');
  if(target) target.scrollIntoView({behavior:'smooth',block:'start'});
  const focusEl=ctx.mode==='openForm'?target:document.getElementById('ccOpenChange');
  if(focusEl) setTimeout(()=>{ try{ focusEl.focus({preventScroll:true}); }catch(e){} },80);
}
// Payments tab form switch: ADMIN DAY SHIFT (or editing an existing
// Admin Payment) shows the Admin Payments form; a user shift
// (VIEW read-only / EDIT / OPEN) and staff show the normal form.
// Editing an existing normal expense/loan keeps its own form visible.
function paintAdminDayShiftUI(){
  const panel=document.getElementById('adminDayShiftPanel');
  const normal=document.getElementById('normalPaymentsCard');
  const showAdmin=isAdminLike()&&!adminShiftContext()&&(adminDayShiftMode()||adminEditingPayment());
  const editingNormal=!!(CASH_EDIT&&['expense','giveLoan','getLoan'].includes(CASH_EDIT.kind));
  if(panel) panel.classList.toggle('hidden',!showAdmin||editingNormal);
  if(normal) normal.classList.toggle('hidden',showAdmin&&!editingNormal);
  const cdb=document.getElementById('closeDayAdminPayBtn');
  if(cdb) cdb.style.display=(isAdminLike()&&!adminShiftContext())?'':'none';
  ensureCloseDayShortcutButtons();
}
// VIEW ONLY (and OPEN-form pending) lock: every Daily Sale tab's
// inputs/buttons disabled except tab navigation, the Admin Shift
// Work rows (VIEW/EDIT/OPEN + open form + cancel), EXIT VIEW, and
// the view/hide detail toggles needed to read the lists.
function applyAdminModeLock(){
  const locked=!!adminViewRec()||!!(isAdminLike()&&ADMIN_OPEN_FORM&&!ADMIN_WORK);
  ['main','income','bank','counter','close'].forEach(t=>{
    const tab=document.getElementById('cashTab-'+t); if(!tab) return;
    tab.querySelectorAll('input,select,textarea,button').forEach(el=>{
      if(el.closest('#adminCounterShiftCard')) return;
      if(['ccExitViewBtn','expenseDetailsBtn','balanceDetailsBtn','closeDayCancel-income','closeDayCancel-adminpay','closeDayCancel-bankmain'].includes(el.id)) return;
      if(el.classList&&el.classList.contains('cdPageTab')) return; // Close Day page tabs: read navigation
      if(locked){ if(!el.disabled){ el.disabled=true; el.dataset.adminModeLock='1'; } }
      else if(el.dataset.adminModeLock){ el.disabled=false; delete el.dataset.adminModeLock; }
    });
  });
}
function openAdminDayPayments(){
  if(!isAdminLike()){ showToast('ADMIN PAYMENTS is admin only'); return; }
  if(adminViewBlocked()) return;
  if(ADMIN_WORK){ showToast('Exit ADMIN WORK first - Admin Payments are ADMIN DAY SHIFT, not Shift '+ADMIN_WORK.shift); return; }
  if(ADMIN_OPEN_FORM){ showToast('Cancel OPEN first - Admin Payments are ADMIN DAY SHIFT'); return; }
  if(CASH_TAB==='close') captureCloseDayReturn('adminpay');
  if(CASH_EDIT) cancelCashEdit();
  ADMIN_ENTRY='admin';
  setCashTab('main');
  paintCloseDayReturnUI();
  const el=document.getElementById('adminDayShiftPanel');
  if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
}
// Close Day BANK TO SHOP: shortcut to the same Bank tab form with the
// MAIN / DAY CLOSE CASH destination preselected. Save/Cancel returns
// to the same Close Day place (CLOSE_DAY_RETURN).
function openCloseDayBankToShop(){
  if(!isAdminLike()){ showToast('BANK TO SHOP (MAIN / DAY CLOSE CASH) is Admin only'); return; }
  if(adminViewBlocked()) return;
  if(adminShiftContext()){ showToast('Exit the user shift first - Close Day Bank to Shop is ADMIN SHIFT day main cash, not a shift'); return; }
  captureCloseDayReturn('bankmain');
  if(CASH_EDIT) cancelCashEdit();
  ADMIN_ENTRY='admin';
  setCashTab('bank');
  setOtherPanel('bankmain');
  const sel=document.getElementById('bankMainShift');
  if(sel){ sel.value='dayclose'; sel.dataset.touched='1'; }
  renderBankMainShiftOptions();
  paintCloseDayReturnUI();
  const el=document.getElementById('otherPanel-bankmain');
  if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
}
function adminOpenFormInput(n,field,value){
  if(ADMIN_OPEN_FORM&&Number(ADMIN_OPEN_FORM.shift)===Number(n)) ADMIN_OPEN_FORM[field]=value;
  if(field==='user'){ ADMIN_WORK_USER[Number(n)]=value; renderCash(); }
}
let EDIT_SHIFT_T=null; // closed shift edited in same Close Counter window
let CLOSE_COUNTER_BUSY=false;
// Daily Sale edits use the same entry window the details were entered in:
// the entry form is prefilled, its save button becomes UPDATE and a
// CANCEL EDIT button clears the form. CASH_EDIT identifies the existing
// entry being updated (never a new entry); auto/derived rows stay
// read-only and the layout is otherwise unchanged.
let CASH_EDIT=null; // {kind:'expense'|'giveLoan'|'getLoan'|'income'|'adminPayCash'|'adminPayBank'|'bankPay'|'bankMain'|'counterAdd',idx,t,...}
function cashEditList(kind){
  return kind==='expense'||kind==='adminPayCash'?CASH.expenses:kind==='giveLoan'?CASH.tempPays:kind==='getLoan'?CASH.tempLoans
    :kind==='income'?CASH.incomes:kind==='bankPay'||kind==='adminPayBank'?CASH.bankPayments:kind==='bankMain'?CASH.bankMainEntries
    :kind==='counterAdd'?CASH.counterAdds:null;
}
function cashEditEntry(){
  if(!CASH_EDIT) return null;
  const list=cashEditList(CASH_EDIT.kind)||[];
  const atIdx=CASH_EDIT.idx!=null?list[CASH_EDIT.idx]:null;
  if(atIdx&&(CASH_EDIT.t==null||atIdx.t===CASH_EDIT.t)) return atIdx;
  return list.find(x=>x.t===CASH_EDIT.t)||null;
}
function ensureCashEditCancel(id,btn,afterRow){
  if(!btn) return null;
  let c=document.getElementById(id);
  if(!c){
    c=document.createElement('button');
    c.type='button'; c.id=id; c.textContent='✖ CANCEL EDIT';
    c.className='w-full mt-2 py-3 rounded-2xl font-black';
    c.style.cssText='background:#fee2e2;color:#991b1b;border:1px solid #fca5a5';
    c.onclick=()=>userCancelCashEdit();
    (afterRow?btn.parentElement:btn).insertAdjacentElement('afterend',c);
  }
  return c;
}
function refreshCashEditUI(){
  const k=CASH_EDIT?CASH_EDIT.kind:null;
  const setBtn=(id,cancelId,editing,normal,afterRow)=>{
    const b=document.getElementById(id); if(!b) return;
    b.textContent=editing?'💾 UPDATE':normal;
    const c=ensureCashEditCancel(cancelId,b,afterRow);
    if(c) c.style.display=editing?'':'none';
  };
  setBtn('expSaveBtn','expCancelEditBtn',['expense','giveLoan','getLoan'].includes(k),'SAVE');
  setBtn('incSaveBtn','incCancelEditBtn',k==='income','SAVE');
  setBtn('admSaveBtn','admCancelEditBtn',['adminPayCash','adminPayBank'].includes(k),'SAVE');
  setBtn('bankMainBtn','bankMainCancelEditBtn',k==='bankMain','ADD',true);
  setBtn('bankPaySaveBtn','bankPayCancelEditBtn',k==='bankPay','SAVE BANK PAYMENT');
  renderExpEditFields();
}
// Same-window expense/loan edit fields (Android pcMainEditFields): entered
// details editable in the PAYMENTS card, auto/derived rows read-only, no
// modal. Built once per edit so re-renders never wipe typed values.
function setExpEditChoice(field,value){ if(!CASH_EDIT) return; CASH_EDIT[field]=value; paintExpEditChoices(); }
function paintExpEditChoices(){
  document.querySelectorAll('[data-expchoice]').forEach(b=>{
    const sel=CASH_EDIT&&CASH_EDIT[b.dataset.expchoice]===b.dataset.expvalue;
    b.style.cssText='flex:1;padding:12px 4px;border-radius:999px;font-weight:900;font-size:12px;'
      +(sel?'background:#dbeafe;color:#1d4ed8;border:2px solid #2563eb':'background:#e2e8f0;color:#334155;border:1px solid #94a3b8');
  });
}
function renderExpEditFields(){
  const box=document.getElementById('expEditFields'); if(!box) return;
  const k=CASH_EDIT?CASH_EDIT.kind:null;
  if(!['expense','giveLoan','getLoan'].includes(k)){
    box.classList.add('hidden'); box.innerHTML=''; delete box.dataset.key; return;
  }
  box.classList.remove('hidden');
  const key=k+':'+CASH_EDIT.t+':'+(CASH_EDIT.idx!=null?CASH_EDIT.idx:'')+':'+(CASH_EDIT.returnedT||CASH_EDIT.repaidT||'');
  if(box.dataset.key===key){ paintExpEditChoices(); return; }
  box.dataset.key=key;
  const label=t=>`<label class="text-[11px] text-slate-400 font-bold block mt-3">${t}</label>`;
  const readonly=(t,v)=>label(t)+`<input readonly disabled value="${escHtml(v)}" class="w-full bg-slate-700/60 rounded-xl px-3 py-3 text-white outline-none mt-1 opacity-70">`;
  const choice=(t,field,opts)=>label(t)+'<div class="flex gap-2 mt-1">'
    +opts.map(o=>`<button type="button" data-expchoice="${field}" data-expvalue="${escHtml(o[0])}" onclick="setExpEditChoice('${field}',this.dataset.expvalue)">${escHtml(o[1])}</button>`).join('')+'</div>';
  if(k!=='expense'){
    let lh='';
    if(k==='giveLoan')
      lh+=choice('LOAN TO','loanParty',[['tea','TEA COUNTER'],['mobile','MOBILE COUNTER'],['customer','CUSTOMER']]);
    lh+=label(k==='giveLoan'?'CUSTOMER NAME (mandatory for Customer)':'NAME')
      +`<input id="expEditLoanName" placeholder="Name" autocomplete="off" value="${escHtml(CASH_EDIT.draftName||'')}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`;
    if(k==='giveLoan'&&CASH_EDIT.returned)
      lh+=choice('RETURNED BY','returnedMethod',[['cash','CASH'],['magnetic','CARD - Magnetic (RAK Bank)'],['network','CARD - Network (Mashreq)']])
        +'<div class="text-[11px] text-slate-400 mt-1">Card amount is already in that machine\'s Z report card total at shift close. It is not added again.</div>';
    box.innerHTML=lh;
    paintExpEditChoices();
    return;
  }
  let h='';
  if(CASH_EDIT.catPay){
    h+=choice('PAYMENT TYPE','payType',[['SHOP BILL','SHOP BILL'],['CASH PAY','CASH PAY']]);
    h+=`<input id="expEditRemark" placeholder="Remark (mandatory for CASH PAY)" autocomplete="off" value="${escHtml(CASH_EDIT.remark||'')}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-2">`;
  }
  // Category: auto group read-only; otherwise Cash/Credit choice editable.
  if(CASH_EDIT.autoGroup||(CASH_EDIT.origGroup!=='CASH PURCHASES'&&CASH_EDIT.origGroup!=='CREDIT BILL PAYMENTS'))
    h+=readonly('CATEGORY (auto)',CASH_EDIT.origGroup||'');
  else
    h+=choice('CATEGORY','catChoice',[['CASH PURCHASES','CASH PURCHASE'],['CREDIT BILL PAYMENTS','CREDIT BILL PAYMENT']]);
  // Cash source is fixed (one counter pot): read-only, unchanged.
  h+=readonly('CASH SOURCE',CASH_EDIT.hasLoan?'Counter + Cash Loan':'Counter');
  if(CASH_EDIT.hasLoan){
    h+=label('CASH LOAN FROM')
      +`<input id="expEditLoanName" placeholder="Person name" autocomplete="off" value="${escHtml(CASH_EDIT.loanName||'')}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`
      +label('CASH LOAN AMOUNT')
      +`<input id="expEditLoanAmount" type="number" inputmode="decimal" placeholder="Loan amount" value="${CASH_EDIT.loanAmount!=null?escHtml(String(CASH_EDIT.loanAmount)):''}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`;
  }
  box.innerHTML=h;
  paintExpEditChoices();
}
function clearCashEditInputs(kind){
  const clear=id=>{const el=document.getElementById(id); if(el) el.value='';};
  if(['expense','giveLoan','getLoan'].includes(kind)){
    clear('expSupplier'); clear('expAmount'); clear('expStaff');
    clear('expEditRemark'); clear('expEditLoanName'); clear('expEditLoanAmount');
    const dd=document.getElementById('supplierDropdown'); if(dd) dd.classList.add('hidden');
    updateExpStaffField();
  } else if(kind==='income'){ clearIncomeForm(); }
  else if(kind==='adminPayCash'||kind==='adminPayBank'){ clearAdminPayForm(); }
  else if(kind==='bankPay'){ clear('bankPayName'); clear('bankPayAmount');
    const a=document.getElementById('bankPayAccount'); if(a) a.value='magnetic'; }
  else if(kind==='bankMain'){ clear('bankMainAmt'); clear('bankMainAccount');
    const a=document.getElementById('bankMainShift'); if(a) delete a.dataset.touched; }
  else if(kind==='counterAdd'){}
}
function userCancelCashEdit(){
  const kind=CASH_EDIT?CASH_EDIT.kind:null;
  cancelCashEdit();
  const rk=kind==='income'?'income':['adminPayCash','adminPayBank'].includes(kind)?'adminpay'
    :kind==='bankMain'?'bankmain':null;
  if(rk) returnToCloseDay(rk);
}
function cancelCashEdit(){
  if(!CASH_EDIT) return;
  const kind=CASH_EDIT.kind; CASH_EDIT=null;
  clearCashEditInputs(kind);
  refreshCashEditUI(); renderCash();
}
function beginCashEdit(state){
  // z175 central guard: non-admin can only edit entries in their
  // own shift scope (carried pending loan originals are settle-only).
  if(state&&!isAdminLike()&&!['adminPayCash','adminPayBank'].includes(state.kind)){
    const list=cashEditList(state.kind)||[];
    const e=(state.idx!=null&&list[state.idx]&&(state.t==null||list[state.idx].t===state.t))
      ?list[state.idx]:list.find(x=>x.t===state.t);
    if(e&&cashEditBlocked(e,['giveLoan','getLoan'].includes(state.kind)?'loanEdit':undefined)) return false;
  }
  if(CASH_EDIT) cancelCashEdit(); // starting another edit clears the previous form
  CASH_EDIT=state;
  return true;
}
function finishCashEdit(){ // after a successful UPDATE: clear form + edit state
  if(!CASH_EDIT) return;
  const kind=CASH_EDIT.kind; CASH_EDIT=null;
  clearCashEditInputs(kind);
  refreshCashEditUI();
}
function clearCashEditIf(kind,t){
  if(CASH_EDIT&&CASH_EDIT.kind===kind&&CASH_EDIT.t===t) cancelCashEdit();
}
function goCashEntry(tab,panel,focusId){
  if(isAdminLike()&&!adminShiftContext()) ADMIN_ENTRY='admin';
  showScreen('pettyScreen');
  setCashTab(tab);
  if(panel) setOtherPanel(panel);
  const el=focusId&&document.getElementById(focusId);
  if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
}
// Native v2.02 petty model, one PETTY / COUNTER pot. A shift close is
// "unified" iff it carries cashGiven; old closes without cashGiven keep
// their stored toPetty/total exactly (never recomputed). Unknown/old
// fields already in the ledger (e.g. unified, dayChangeFloat) are left
// untouched in the data, they just no longer drive any maths.
function expCounterAmt(e){ return e.source==='counter'?(e.counterAmount!=null?Number(e.counterAmount||0):Number(e.amount||0)):0; }
function expSourceLabel(e){ return e&&e.dayCloseExpense?'Admin Day Shift':'Counter'; }
// SHIFT OPEN EDITABLE (admin switch, CASH.shiftOpenEditable in
// cash-ledger; undefined = ON). OFF + non-admin: start-shift
// change/given and ccOpen opening fields are readonly (prefilled
// carryover); admin can still edit. Test Mode whole-ledger snapshot
// covers the flag.
function shiftOpenEditableOn(){ return CASH.shiftOpenEditable!==false; }
function shiftOpenLocked(){ return !shiftOpenEditableOn()&&!isAdminLike(); }
let SHIFT_EDITABLE_BUSY=false;
async function toggleShiftOpenEditable(){
  if(adminViewBlocked()) return;
  if(SHIFT_EDITABLE_BUSY) return;
  if(!isAdminLike()){ showToast('Admin only'); return; }
  SHIFT_EDITABLE_BUSY=true;
  try{
    await loadCash();
    CASH.shiftOpenEditable=!shiftOpenEditableOn();
    await saveCash();
    showToast(CASH.shiftOpenEditable?'✅ SHIFT OPEN EDITABLE: ON':'🔒 SHIFT OPEN EDITABLE: OFF - staff cannot edit opening change/given');
  }finally{ SHIFT_EDITABLE_BUSY=false; }
}
function hasPrevDayClose(){ return (CASH.days||[]).length>0; }
function carryoverChange(){ return Number(CASH.openingChange||0)>0?Number(CASH.openingChange):300; }
const round2=n=>Math.round(Number(n||0)*100)/100;
// [counter-change-main] Counter change is SEPARATE from main cash
// (Muhsin 2026-12-25): SHIFT CLOSING CASH (MAIN CASH) excludes the
// change kept in the counter. Change is NEVER less-ed in the tally.
//   Expected Main = System + cashToCounter (opening petty / given,
//     counter adds, cash other income, bank-to-shop) + Temp Loan
//     - Card - Payments - Temp Credit
//   diff = Actual Main - Expected Main (= total - system)
//   Main Cash for Next Shift = closing main; Counter Change Carry
//   Forward = closing change; Total Cash = main + change.
// New closes/temp closes carry mainCashSeparate:true (Android-shared;
// mainCashOnly:true kept as web alias), drawerChangeMinus:
// false, closingMainCash, counterChangeCarryForward, totalCash,
// expectedMainCash, mainCashForNextShift (cash/counterChange/total/
// diff/status keep their names with the new meaning). Old closes
// (drawerChangeMinus:true, cash = drawer total) keep their stored
// diff/main exactly until edited; editing converts them.
function isMainCashOnlyClose(d){ return !!(d&&(d.mainCashSeparate===true||d.mainCashOnly===true||d.drawerChangeMinus===false||d.closingMainCash!=null)); }
function closeChangeOf(d,fallback){ return d&&d.counterChange!=null?Number(d.counterChange||0):(d&&d.change!=null?Number(d.change||0):Number(fallback||0)); }
function closeMainCash(d,fallbackChange){
  if(!d) return 0;
  if(isMainCashOnlyClose(d)) return round2(d.closingMainCash!=null?d.closingMainCash:d.cash);
  if(d.drawerChangeMinus) return round2(Number(d.cash||0)-closeChangeOf(d,fallbackChange));
  return round2(d.cash);
}
function closeTotalCash(d,fallbackChange){ return round2(closeMainCash(d,fallbackChange)+closeChangeOf(d,fallbackChange)); }
function tempMainCash(tc){ if(!tc) return 0; return isMainCashOnlyClose(tc)?round2(tc.closingMainCash!=null?tc.closingMainCash:tc.cash):round2(Number(tc.cash||0)-Number(tc.change||0)); }
function shiftTally(o){
  const cash=round2(o.cash), change=round2(o.counterChange), card=round2(o.card),
    payments=round2(o.payments), tempCredit=round2(o.tempCredit),
    cashToCounter=round2(o.cashToCounter), tempLoan=round2(o.tempLoan), system=round2(o.system);
  const total=round2(cash+card+payments+tempCredit-cashToCounter-tempLoan);
  const expectedMainCash=round2(system+cashToCounter+tempLoan-card-payments-tempCredit);
  return {total,diff:round2(total-system),expectedMainCash,
    closingMainCash:cash,mainCashForNextShift:cash,
    counterChangeCarryForward:change,totalCash:round2(cash+change)};
}
function legacyChangeTerm(d,counterChange){
  if(isMainCashOnlyClose(d)) return 0;
  if(d&&d.drawerChangeMinus) return -Number(counterChange||0);
  return d&&d.counterChange!=null?Number(counterChange||0):0;
}
function mainCashFields(cash,counterChange,tally){
  return {mainCashSeparate:true,mainCashOnly:true,drawerChangeMinus:false,closingMainCash:round2(cash),
    counterChangeCarryForward:round2(counterChange),totalCash:round2(Number(cash||0)+Number(counterChange||0)),
    expectedMainCash:tally?tally.expectedMainCash:null,mainCashForNextShift:round2(cash)};
}
// [/counter-change-main]
// Day-close ADD EXPENSES entries: source:'dayclose', counterAmount:0,
// dayCloseExpense:true, NO shift/shiftStartT tag, CASH.counter not
// increased. shiftCalc payments therefore exclude them, while
// pettyReport groups/totalExp/cashOffice include them exactly once.
const EXPENSE_CLASSES=['DIRECT','INDIRECT:RENT','INDIRECT:SALARY','INDIRECT:UTILITY','INDIRECT:MESS','INDIRECT:MAINTENANCE'];
function dayCloseExpenses(list){ return (list||CASH.expenses||[]).filter(e=>e&&e.dayCloseExpense); }
function dayCloseExpensesTotal(list){ return round2(dayCloseExpenses(list).reduce((a,e)=>a+adminCashAmt(e),0)); }
function dayCloseExpensesBankTotal(list){ return round2(dayCloseExpenses(list).reduce((a,e)=>a+adminBankAmt(e),0)); }
function dayCloseExpensesAllTotal(list){ return round2(dayCloseExpenses(list).reduce((a,e)=>a+Number(e.amount||0),0)); }
function defaultExpenseClass(supplier){
  const g=supplierExpenseGroup(supplier);
  if(EXPENSE_CLASSES.includes(g)) return g;
  const auto=expenseAutoGroup(supplier);
  if(auto===MESS_CAT) return 'INDIRECT:MESS';
  if(auto===STAFF_CAT) return 'INDIRECT:SALARY';
  if(auto===SHOP_CAT) return 'INDIRECT:UTILITY';
  return 'DIRECT';
}
function physicalStatusOf(diff){ return Math.abs(Number(diff||0))<0.005?'MATCHED':(Number(diff)<0?'SHORT':'EXCESS'); }
function dayShifts(){ return [...(CASH.counterCloses||[])].filter(d=>d.t>(CASH.dayStartT||0)).sort((a,b)=>a.t-b.t); }
function shift2CounterAdd(){ const s=dayShifts(); if(!s.length) return null;
  return (CASH.counterAdds||[]).find(e=>e.t>s[0].t)||null; }
function shift2Added(){ // counterAdds give-back, or an old web shift2 transfer already given
  return !!shift2CounterAdd()||(CASH.transfers||[]).some(e=>e.type==='shift2'&&e.t>(CASH.dayStartT||0)); }
function adminShiftOpening(n){ return (CASH.adminShiftOpenings||[]).find(e=>Number(e.shift)===Number(n))||null; }
// Bank-to-shop reversal/deduction: account 'total' entries carry the exact
// per-account split (deductMag/deductNet) so delete/edit reverse exactly.
// Deduction order: Magnetic positive first, then Network positive, then any
// remaining amount deducts from Magnetic going MINUS - bank cash to shop is
// never blocked for low balance; until the current bank balance is entered
// in BANK BALANCE it simply continues negative. There is no OLD bank:
// historical entries may still carry a legacy part, which reverses into
// the stored bankBalance field only and never counts in the bank total.
function bankMainReversal(e){
  if(e&&(e.deductMag!=null||e.deductNet!=null||e.deductLegacy!=null))
    return {magnetic:Number(e.deductMag||0),network:Number(e.deductNet||0),legacy:Number(e.deductLegacy||0)};
  const r={magnetic:0,network:0,legacy:0};
  r[e&&e.account==='magnetic'?'magnetic':e&&e.account==='network'?'network':'legacy']=Number(e&&e.amount||0);
  return r;
}
function reverseBankMainEntry(e){ const r=bankMainReversal(e);
  CASH.bankMagBalance=bankBal('magnetic')+r.magnetic;
  CASH.bankNetBalance=bankBal('network')+r.network;
  CASH.bankBalance=bankBal('legacy')+r.legacy; }
function deductBankTotal(amt){ let left=Number(amt||0);
  const take=a=>{ const d=Math.min(Math.max(bankBal(a),0),left); left-=d; CASH[bankKey(a)]=bankBal(a)-d; return d; };
  let deductMag=take('magnetic'); const deductNet=take('network');
  if(left>0){ CASH.bankMagBalance=bankBal('magnetic')-left; deductMag+=left; left=0; }
  return {deductMag,deductNet}; }
function applyBankMainDeduction(account,amt,e){
  if(account==='total'){ delete e.deductLegacy; Object.assign(e,deductBankTotal(amt)); }
  else { CASH[bankKey(account)]=bankBal(account)-amt; delete e.deductMag; delete e.deductNet; delete e.deductLegacy; } }
// One Bank-to-Shop logic in Bank tab and Admin: a shift bank entry is an
// Admin entry (adminShiftBank) or a total entry tagged with its shift
// (native apps may omit the flag). Both count in the shift given add-back
// and show in Bank to Shop history. A MAIN / DAY CLOSE CASH entry
// carries adminDayShift:true + dayCloseBank:true and NO
// shift/shiftStartT, so it counts in the day Bank to Shop
// total/report and expected main cash only, never in a shift tally.
function isShiftBankEntry(e){ return !!(e&&!e.adminDayShift&&(e.adminShiftBank||e.shift!=null)); }
function shiftStateLabel(rec){ return !rec?'NOT OPEN':isShiftClosed(rec)?'CLOSED':(rec.adminWork?'NOT OPEN':(rec.paused?'LIVE (TEMPORARY CLOSED)':'LIVE')); }
// LIVE SHIFT status (z155): green LIVE, orange NOT OPEN, red CLOSED.
// A temporary adminWork start is NOT OPEN for staff (orange); a paused
// shift is still the live shift, shown LIVE (TEMPORARY CLOSED).
function shiftStatusDot(rec){ return !rec||(rec.adminWork&&!isShiftClosed(rec))?'🟠':isShiftClosed(rec)?'🔴':'🟢'; }
function shiftStatusLine(n,rec){
  const name=rec&&rec.name?' • '+rec.name:'';
  return shiftStatusDot(rec)+' SHIFT '+Number(n)+' — '+shiftStateLabel(rec)+name;
}
function shiftStatusKind(rec){ return !rec||(rec.adminWork&&!isShiftClosed(rec))?'notopen':isShiftClosed(rec)?'closed':'live'; }
// z164 BANK TO SHOP (CASH) destinations (Muhsin 2026-12-26): bank cash
// goes to (a) an open/live shift, or (b) MAIN / DAY CLOSE CASH.
// Never to a closed shift: no closed-shift selection and no
// closed-shift correction/cascade path.
// - Selected user shift (VIEW/EDIT/OPEN): only that shift, and only
//   while it is live. A temporary admin-open shift counts as live for
//   admin. A closed selected shift blocks with a message; the cash is
//   never silently retargeted to the other shift or day cash.
// - ADMIN SHIFT Bank tab: BOTH destinations are offered - each live
//   shift (default: the live counter, physical cash tags that shift
//   tally) and MAIN / DAY CLOSE CASH (adminDayShift + dayCloseBank,
//   no shift tag: adds to Day Close expected main cash, deducts the
//   selected bank, counts once in Final Match, separate report line,
//   never in a shift tally). The Close Day BANK TO SHOP button is a
//   shortcut to this same form with MAIN / DAY CLOSE CASH
//   preselected. A temporary admin-open shift is not an ADMIN SHIFT
//   target; select that shift itself for it.
// - Staff: live shifts only (own live shift is the default); day
//   main cash is Admin Shift work, like Admin Payments.
// A paused (temporary closed) shift is still the live shift, not a
// closed shift, so it remains a valid target.
function bankMainLiveRecs(){ // normal live shifts, active counter first
  return openShiftRecs().slice().sort((a,b)=>(a.paused?1:0)-(b.paused?1:0)||a.t-b.t);
}
function bankMainRecLiveForMe(rec){
  return !!rec&&!isShiftClosed(rec)&&(!rec.adminWork||isAdminLike());
}
function bankMainEntryRec(e){
  if(!e) return null;
  if(e.shiftStartT!=null)
    return todayShiftStarts().find(r=>Number(r.t)===Number(e.shiftStartT))||null;
  if(e.shift!=null) return shiftStartRec(Number(e.shift));
  return null;
}
// No shift tag at all = Admin Shift (day) attribution. New entries are
// flagged adminDayShift; a legacy untagged entry keeps that meaning.
function bankMainEntryIsAdminDay(e){ return !!e&&e.shift==null&&e.shiftStartT==null; }
function bankMainEntryClosed(e){
  if(!e||bankMainEntryIsAdminDay(e)) return false;
  const rec=bankMainEntryRec(e);
  return !rec||isShiftClosed(rec);
}
function bankMainEntryDestLabel(e){
  if(e&&e.dayCloseBank) return ' (MAIN / DAY CLOSE CASH)';
  if(e&&e.shift) return ' (SHIFT '+Number(e.shift)+')';
  if(e&&e.adminDayShift) return ' (ADMIN SHIFT - DAY)';
  return '';
}
function bankMainDayCloseTotal(list){
  return round2((list||CASH.bankMainEntries||[])
    .filter(e=>e&&(e.dayCloseBank||e.adminDayShift)&&bankMainEntryIsAdminDay(e))
    .reduce((a,e)=>a+Number(e.amount||0),0));
}
function bankMainShiftName(n,rec){
  const name=rec&&rec.name?String(rec.name).trim().toUpperCase():'';
  return 'Shift '+Number(n)+(name?' — '+name:'');
}
function bankMainClosedEntryMsg(e){
  const rec=bankMainEntryRec(e);
  const n=e&&e.shift!=null?Number(e.shift):(rec?Number(rec.shift):0);
  return 'This Bank to Shop entry belongs to closed '+bankMainShiftName(n,rec)
    +'. It cannot be edited or deleted here, and it will not be moved to another shift.';
}
// Validate a Bank to Shop target (selector value: 'dayclose', a shift
// number, or '') in the current context. entry = the entry being
// edited, or null for a new entry. Returns {error} or
// {adminDay:true} / {shift:n,rec}. Never retargets silently: a stale
// or closed target is an error the user must resolve explicitly.
function bankMainTarget(raw,entry){
  const ctx=adminShiftContext();
  if(ctx){
    if(ctx.mode==='openForm')
      return {error:'Open '+bankMainShiftName(ctx.shift,null)+' first. Bank to Shop is only to a live shift.'};
    if(!bankMainRecLiveForMe(ctx.rec))
      return {error:'Bank to Shop is not allowed to a closed shift. '
        +bankMainShiftName(ctx.shift,ctx.rec)+' is closed. '
        +'Use ADMIN SHIFT or Close Day for new bank cash: live shift, or MAIN / DAY CLOSE CASH.'};
    if(entry&&entry.adminDayShift)
      return {error:'This is a MAIN / DAY CLOSE CASH Bank to Shop entry. Edit it in ADMIN SHIFT, not in '
        +bankMainShiftName(ctx.shift,ctx.rec)+'.'};
    if(entry&&!bankMainEntryIsAdminDay(entry)){
      const erec=bankMainEntryRec(entry);
      if(!erec||Number(erec.t)!==Number(ctx.rec.t))
        return {error:'This Bank to Shop entry is not for selected '
          +bankMainShiftName(ctx.shift,ctx.rec)+'. It will not be moved to this shift.'};
    }
    if(String(raw)!==String(Number(ctx.shift)))
      return {error:'Bank cash in selected '+bankMainShiftName(ctx.shift,ctx.rec)
        +' can go only to that live shift. MAIN / DAY CLOSE CASH is chosen in ADMIN SHIFT or from Close Day.'};
    return {shift:Number(ctx.shift),rec:ctx.rec};
  }
  if(adminPickerMode())
    return {error:'Select SHIFT 1 / SHIFT 2 / ADMIN SHIFT first.'};
  if(entry&&entry.adminDayShift&&!isAdminLike())
    return {error:'This is a MAIN / DAY CLOSE CASH Bank to Shop entry. Only Admin can edit or delete it.'};
  if(String(raw)==='dayclose'){
    if(!isAdminLike())
      return {error:'MAIN / DAY CLOSE CASH Bank to Shop is Admin only. Bank cash goes only to a live shift.'};
    // Explicit destination choice in ADMIN SHIFT / Close Day form:
    // a live-shift entry may be moved here only by selecting it.
    return {adminDay:true,dayClose:true};
  }
  const n=Number(raw);
  if(![1,2].includes(n)){
    if(isAdminLike())
      return {error:'Select a destination: a live shift, or MAIN / DAY CLOSE CASH. Closed shifts are never offered.'};
    return {error:'No live shift. Bank to Shop is only to a live shift - start the live shift first.'};
  }
  const rec=shiftStartRec(n);
  if(!rec)
    return {error:bankMainShiftName(n,null)+' is not open. Bank to Shop is only to a live shift.'};
  if(isShiftClosed(rec))
    return {error:'Bank to Shop is not allowed to a closed shift. '
      +bankMainShiftName(n,rec)+' is closed. Nothing was added and the cash was not moved to another shift.'};
  if(rec.adminWork)
    return {error:isAdminLike()
      ?bankMainShiftName(n,rec)+' is a temporary admin open. Select that shift itself to add bank cash there, or use ADMIN SHIFT.'
      :bankMainShiftName(n,rec)+' is not a live shift. Bank to Shop is only to a live shift.'};
  return {shift:n,rec};
}
function renderBankMainShiftOptions(){
  const sel=document.getElementById('bankMainShift'); if(!sel) return;
  sel.onchange=()=>{ sel.dataset.touched='1'; renderBankMainShiftOptions(); };
  const editing=(CASH_EDIT&&CASH_EDIT.kind==='bankMain')?cashEditEntry():null;
  const ctx=adminShiftContext();
  const cur=sel.value;
  let opts=[],label='SHIFT (LIVE SHIFT ONLY)',note='',def='';
  const liveLabel=r=>r.adminWork
    ?'🟢 SHIFT '+Number(r.shift)+' — TEMPORARY ADMIN OPEN (LIVE FOR ADMIN)'+(r.name?' • '+r.name:'')
    :shiftStatusLine(r.shift,r);
  if(ctx&&ctx.mode==='openForm'){
    opts=[{v:'',t:'Open this shift first - Bank to Shop only to a live shift'}];
    label='SHIFT (LIVE SHIFT ONLY)';
    note='Open '+bankMainShiftName(ctx.shift,null)+' first. Bank cash cannot be added before the shift is live.';
  }else if(ctx){
    if(bankMainRecLiveForMe(ctx.rec)){
      opts=[{v:String(Number(ctx.shift)),t:liveLabel(ctx.rec)}];
      def=String(Number(ctx.shift));
      note='Bank cash will be added to '+bankMainShiftName(ctx.shift,ctx.rec)+' (live shift).';
    }else{
      opts=[{v:'',t:'🔴 SHIFT '+Number(ctx.shift)+' — CLOSED'+(ctx.name?' • '+ctx.name:'')+' - NOT ALLOWED'}];
      label='SHIFT (CLOSED - BANK TO SHOP NOT ALLOWED)';
      note='Bank to Shop is not allowed to a closed shift. Use ADMIN SHIFT or Close Day: live shift, or MAIN / DAY CLOSE CASH.';
    }
  }else if(adminPickerMode()){
    opts=[{v:'',t:'Select SHIFT 1 / SHIFT 2 / ADMIN SHIFT first'}];
    label='SHIFT';
  }else if(isAdminLike()){
    // ADMIN SHIFT: both destinations (see z164 note above). Default
    // is the live counter shift when one is live, else MAIN / DAY
    // CLOSE CASH; editing preserves the entry's current destination.
    const live=bankMainLiveRecs();
    const editDay=!!(editing&&bankMainEntryIsAdminDay(editing));
    live.forEach(r=>opts.push({v:String(Number(r.shift)),t:liveLabel(r)+' • LIVE COUNTER'}));
    opts.push({v:'dayclose',t:'MAIN / DAY CLOSE CASH (NOT A SHIFT)'});
    label='DESTINATION (LIVE SHIFT / MAIN-DAY CLOSE CASH)';
    def=editDay?'dayclose':(live.length?String(Number(live[0].shift)):'dayclose');
  }else{
    const live=bankMainLiveRecs();
    if(live.length){
      opts=live.map(r=>({v:String(Number(r.shift)),t:liveLabel(r)}));
      const own=live.find(r=>shiftOwnerIsMe(r));
      def=String(Number((own||live[0]).shift));
      note='Bank cash will be added to the live shift shown. Closed shifts are never offered.';
    }else{
      opts=[{v:'',t:'No live shift - Bank to Shop only to a live shift'}];
      note='No live shift. Start the live shift first; bank cash cannot go to a closed shift.';
    }
  }
  sel.innerHTML=opts.map(o=>`<option value="${escHtml(o.v)}">${escHtml(o.t)}</option>`).join('');
  const vals=opts.map(o=>o.v);
  if(sel.dataset.touched&&vals.includes(cur)) sel.value=cur;
  else if(editing&&!bankMainEntryIsAdminDay(editing)&&vals.includes(String(Number(editing.shift))))
    sel.value=String(Number(editing.shift));
  else sel.value=vals.includes(def)?def:(vals[0]||'');
  if(!ctx&&isAdminLike()&&!adminPickerMode()){
    if(sel.value==='dayclose')
      note='Bank cash will be added to MAIN / DAY CLOSE CASH: Day Close expected main cash increases, selected bank decreases, no shift tally. Counts once in Final Match.';
    else{
      const r=bankMainLiveRecs().find(x=>String(Number(x.shift))===sel.value);
      if(r) note='Bank cash will be added to '+bankMainShiftName(r.shift,r)+' (live counter shift tally). Closed shifts are never offered.';
    }
  }
  const lab=sel.previousElementSibling;
  if(lab&&lab.tagName==='LABEL') lab.textContent=label;
  const bal=document.getElementById('bankMainBalanceLine');
  if(bal) bal.textContent='Magnetic (RAK Bank) AED '+fmt(bankBal('magnetic'))+' • Network (Mashreq) AED '+fmt(bankBal('network'))+' • Total Bank Balance AED '+fmt(bankTotal())+(note?' • '+note:'');
  // ADD/UPDATE stays tappable so a blocked target explains itself in a
  // message instead of failing silently; VIEW / OPEN-pending locking
  // (applyAdminModeLock, applied after render) still disables it.
  const btn=document.getElementById('bankMainBtn');
  if(btn&&!adminViewRec()&&!(isAdminLike()&&ADMIN_OPEN_FORM&&!ADMIN_WORK)) btn.disabled=false;
}
// Admin Shift Work rows are in renderAdminShiftControls below.
// No preset, no add-from-bank in Admin.
// Closed-shift correction cascade (Android cashCascadeLaterShift):
// cash that belonged to a closed Shift 1 was handed to Shift 2, so
// Shift 2 petty (givenCash + its counterAdd, set to the new given)
// moves by the same delta and its start difference recalculates.
// No-op from Shift 2, on a zero delta, or if Shift 2 not started.
// Drawer cash itself is not added again anywhere else.
function cascadeLaterShift(fromShift,delta,deltaChange){
  delta=round2(delta); deltaChange=round2(deltaChange||0);
  if(Number(fromShift)!==1||(Math.abs(delta)<0.005&&Math.abs(deltaChange)<0.005)) return;
  // Carryforward mismatch NO state: never silently push Shift 1 carry
  // into Shift 2 opening while carryMismatch is pending. The pending
  // banner EDIT route re-closes Shift 1 and re-asks YES/NO.
  if(carryMismatchPending()) return;
  // While admin is working in Shift 1, the close-time carryforward
  // gate is the single decision point - no earlier silent cascade.
  if(ADMIN_WORK&&Number(ADMIN_WORK.shift)===1) return;
  const rec2=shiftStartRec(2); if(!rec2) return;
  // Main petty moves by the main delta only; counter change carry
  // forward moves by the change delta only. Never mixed.
  const newGiven=round2(Number(rec2.givenCash||0)+delta);
  rec2.givenCash=newGiven;
  rec2.counterChange=round2(Number(rec2.counterChange||0)+deltaChange);
  if(rec2.prevCloseTotal!=null) rec2.prevCloseTotal=round2(Number(rec2.prevCloseTotal)+delta+deltaChange);
  if(rec2.prevMainCash!=null) rec2.prevMainCash=round2(Number(rec2.prevMainCash)+delta);
  if(rec2.prevCloseTotal!=null)
    rec2.startDiff=round2(newGiven+Number(rec2.counterChange||0)-Number(rec2.prevCloseTotal));
  const adds=(CASH.counterAdds||[]).filter(e=>(e.shiftStartT!=null&&Number(e.shiftStartT)===Number(rec2.t))
    ||(Number(e.t)===Number(rec2.t)&&Number(e.shift)===2));
  const add=adds.length?adds[adds.length-1]:null;
  if(add){ add.amount=newGiven; add.shift=2; add.shiftStartT=rec2.t; markAdminEntry(add); }
  else if(newGiven>0) CASH.counterAdds=[...(CASH.counterAdds||[]),
    {amount:newGiven,shift:2,shiftStartT:rec2.t,by:CURRENT_STAFF||rec2.name||'',t:rec2.t,...(isAdminLike()?{adminEntry:true}:{})}];
}
function shift2OpenRec(){ const r=shiftStartRec(2); return (r&&!isShiftClosed(r))?r:null; }
// Android confirmation wording: old/new, Difference SHORT/EXCESS,
// Shift 2 petty old -> new. lines = old/new description lines.
function confirmClosedShift1Correction(lines,delta,onConfirm,deltaChange){
  const rec2=shiftStartRec(2), petty2=rec2?Number(rec2.givenCash||0):0, change2=rec2?Number(rec2.counterChange||0):0;
  deltaChange=round2(deltaChange||0);
  openEdit('⚠️ CLOSED SHIFT 1 CORRECTION',[],async()=>{ await onConfirm(); },'APPLY');
  const fields=document.getElementById('editModalFields');
  if(fields) fields.innerHTML='<div class="text-sm text-slate-200 space-y-2">'
    +lines.map(l=>'<div>'+l+'</div>').join('')
    +'<div>Difference: <b>AED '+fmt(Math.abs(delta+deltaChange))+' '+((delta+deltaChange)<0?'SHORT':'EXCESS')+'</b></div>'
    +'<div>Shift 2 petty (main cash): <b>AED '+fmt(petty2)+' -&gt; AED '+fmt(petty2+delta)+'</b></div>'
    +(Math.abs(deltaChange)>=0.005?'<div>Shift 2 counter change: <b>AED '+fmt(change2)+' -&gt; AED '+fmt(change2+deltaChange)+'</b></div>':'')
    +'<div>Apply this correction?</div></div>';
}
function renderAdminShiftControls(){
  const seBtn=document.getElementById('shiftOpenEditableBtn');
  if(seBtn){
    const on=shiftOpenEditableOn();
    seBtn.textContent=on?'✏️ SHIFT OPEN EDITABLE: ON - TAP TO TURN OFF':'🔒 SHIFT OPEN EDITABLE: OFF - TAP TO TURN ON';
    seBtn.style.cssText='width:100%;padding:13px;border-radius:999px;font-weight:900;font-size:13px;margin-top:8px;'
      +(on?'background:#dcfce7;color:#15803d;border:2px solid #22c55e':'background:#fee2e2;color:#b91c1c;border:2px solid #dc2626');
  }
  const bt=document.getElementById('adminBankTotal');
  if(bt) bt.textContent='Total Bank Balance: AED '+fmt(bankTotal())+' (Magnetic (RAK Bank) AED '+fmt(bankBal('magnetic'))+' • Network (Mashreq) AED '+fmt(bankBal('network'))+')';
  renderBankMainShiftOptions();
  const box=document.getElementById('adminShiftControls');
  const ccBox=document.getElementById('adminCounterShiftControls');
  const ccCard=document.getElementById('adminCounterShiftCard');
  const shiftCtx=adminShiftContext();
  if(ccCard) ccCard.classList.toggle('hidden',!(shiftCtx&&shiftCtx.mode==='openForm'));
  if(!box&&!ccBox) return;
  if(!isAdminLike()){ if(box) box.innerHTML=''; if(ccBox) ccBox.innerHTML=''; return; }
  if(STAFF_CONFIG===null&&!window.__wmAdminStaffLoading){
    window.__wmAdminStaffLoading=true;
    loadStaffConfig().then(()=>{ window.__wmAdminStaffLoading=false; renderCash(); })
      .catch(()=>{ window.__wmAdminStaffLoading=false; });
  }
  validateAdminWork();
  const m=carryMismatchPending();
  const mismatchHtml=m?`<div class="rounded-2xl px-3 py-3" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b">
      <div class="font-black text-[12px]">⚠️ CARRYFORWARD MISMATCH PENDING - Shift 1 closing AED ${fmt(Number(m.newChange||0)+Number(m.newGiven||0))} vs Shift 2 opening AED ${fmt(Number(m.oldChange||0)+Number(m.oldGiven||0))} • Difference AED ${fmt(Math.abs(Number(m.diff||0)))} ${Number(m.diff||0)<0?'SHORT':'EXCESS'} - Shift 2 opening not updated</div>
      <button type="button" onclick="editAdminShift(1)" class="w-full mt-2 py-2.5 rounded-full font-black text-[12px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT SHIFT 1 (ADMIN WORK)</button>
    </div>`:'';
  // Admin Shift Work = ONLY two rows (Shift 1 / Shift 2 status).
  // LIVE or CLOSED: VIEW (read-only layout below LIVE SHIFT) + EDIT
  // (pressing EDIT turns ADMIN WORKING mode ON immediately for that
  // shift - no extra work button/step). NOT OPEN: Select user and
  // carry-forward fields stay hidden until OPEN is pressed; OPEN
  // reveals them (admin only, prefilled separate, editable), then
  // OPEN SHIFT creates the temporary admin open. Staff never sees
  // this section or these fields.
  const adminRowsHtml=prefix=>(shiftCtx?[shiftCtx.shift]:[1,2]).map(n=>{
    const rec=shiftStartRec(n);
    const kind=shiftStatusKind(rec);
    const inWork=!!(rec&&ADMIN_WORK&&Number(ADMIN_WORK.shift)===n&&Number(ADMIN_WORK.startT)===Number(rec.t));
    const closeRec=rec&&isShiftClosed(rec)?shiftCloseRec(rec):null;
    const diff=rec&&rec.startDiff!=null?Number(rec.startDiff):null;
    const detail=shiftCtx?'':!rec?(CASH.dayOpen?'Not opened yet. OPEN selects the shift user and opens it temporarily for admin work - staff cannot see it.':'Open the day first, then OPEN this shift for admin work.')
      :escHtml(new Date(rec.t).toLocaleString())+(closeRec&&closeRec.closedBy?' • Closed By: '+escHtml(closeRec.closedBy):'')
        +(rec.adminWork&&kind==='notopen'?' • Temporary admin open - staff cannot see it':'')
        +'<br>Counter Change Carry Forward IN AED '+fmt(rec.counterChange)+' • Petty Main Cash (Given Cash) AED '+fmt(rec.givenCash)
        +(diff!=null&&Math.abs(diff)>=0.005?' • <b class="'+(diff<0?'text-red-300':'text-amber-300')+'">Difference AED '+fmt(Math.abs(diff))+' '+(diff<0?'SHORT':'EXCESS')+'</b>':diff!=null?' • Difference MATCHED':'')
        +(inWork?' • <b>ADMIN WORKING</b>':'');
    const buttons=shiftCtx?'':!rec
      ?`<button type="button" ${CASH.dayOpen?'':'disabled'} onclick="revealAdminOpenForm(${n})" class="px-5 py-2.5 rounded-full font-black text-[12px] shrink-0 ${CASH.dayOpen?'':'opacity-40'}" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b">OPEN</button>`
      :`<button type="button" onclick="viewAdminShift(${n})" class="px-4 py-2.5 rounded-full font-black text-[12px] shrink-0" style="background:#e2e8f0;color:#334155;border:1px solid #94a3b8">VIEW</button>
        <button type="button" onclick="editAdminShift(${n})" class="px-4 py-2.5 rounded-full font-black text-[12px] shrink-0" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button>`;
    const openForm=(!rec&&CASH.dayOpen&&ADMIN_OPEN_FORM&&Number(ADMIN_OPEN_FORM.shift)===n)
      ?`<div class="mt-3 border-t border-slate-600 pt-3">
        <label class="text-[11px] text-slate-300 font-bold block">SELECT USER</label>
        <select id="${prefix}OpenUser${n}" onchange="adminOpenFormInput(${n},'user',this.value)" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">${allStaffNames().map(nm=>`<option value="${escHtml(nm)}" ${nm===ADMIN_OPEN_FORM.user?'selected':''}>${escHtml(nm.toUpperCase())}</option>`).join('')}</select>
        <label class="text-[11px] text-slate-300 font-bold block mt-3">CARRY FORWARD PETTY (MAIN CASH, SEPARATE)</label>
        <input id="${prefix}OpenPetty${n}" type="number" inputmode="decimal" value="${escHtml(String(ADMIN_OPEN_FORM.petty??''))}" oninput="adminOpenFormInput(${n},'petty',this.value)" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">
        <label class="text-[11px] text-slate-300 font-bold block mt-3">CARRY FORWARD CHANGE (COUNTER CHANGE, SEPARATE - NEVER LESS)</label>
        <input id="${prefix}OpenChange${n}" type="number" inputmode="decimal" value="${escHtml(String(ADMIN_OPEN_FORM.change??''))}" oninput="adminOpenFormInput(${n},'change',this.value)" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">
        <div class="text-[11px] text-slate-400 mt-1">Prefilled carryover, each editable separately. Staff cannot see this temporary open.</div>
        <div class="flex gap-2 mt-3">
          <button type="button" onclick="confirmAdminOpenShift(${n},'${prefix}')" class="flex-1 py-3 rounded-full font-black text-[12px]" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b">OPEN SHIFT ${n}</button>
          <button type="button" onclick="cancelAdminOpenForm()" class="px-5 py-3 rounded-full font-black text-[12px]" style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5">CANCEL</button>
        </div>
      </div>`:'';
    return `<div class="bg-slate-700/60 rounded-2xl px-3 py-3">
      <div class="flex justify-between gap-2 items-center">
        <div class="min-w-0"><div class="font-black text-sm">${escHtml(shiftCtx?adminShiftHeading(shiftCtx):shiftStatusLine(n,rec))}</div>
        ${detail?`<div class="text-[11px] text-slate-300 mt-0.5">${detail}</div>`:''}</div>
        <div class="flex gap-1.5 shrink-0">${buttons}</div>
      </div>${openForm}
    </div>`;
  }).join('');
  if(box) box.innerHTML=mismatchHtml+adminRowsHtml('admin');
  // Close Counter copy: ONLY the two rows (mismatch banner above the
  // tabs already carries its EDIT route).
  if(ccBox) ccBox.innerHTML=adminRowsHtml('ccAdmin');
}
function inShiftWin(t,from,to){ return t>from&&(to==null||t<=to); }
const sumWin=(list,from,to,key)=> (list||[]).filter(e=>inShiftWin(Number(e[key||'t']||0),from,to)).reduce((a,e)=>a+Number(e.amount||0),0);
// Cash taken OUT of the counter in a shift that is not a sale (add-back):
// counter payments, old transfers, and (unified shifts only) temp pay
// given out + temp loans repaid in the window. Old web loan-funded
// expenses (source:'petty', loanUnified) keep their full add-back so
// their stored totals do not move; native loan expenses are already
// source:'counter' at full amount. An old web type:'shift2' transfer
// was a give-back, not a payment, so it stays out of the add-back.
// Shift attribution: new entries are tagged {shift,shiftStartT,by} with the
// active shift, so a paused shift keeps its own payments even while the
// other shift runs and closes in between. Untagged (legacy) entries fall
// back to the time window. Repay/return splits carry repaidShiftStartT /
// returnedShiftStartT for the shift the cash moved in, while shiftStartT
// stays the shift the loan was taken/given in.
function entryTagT(e,kind){
  if(kind==='repay') return e.repaidShiftStartT!=null?e.repaidShiftStartT:null;
  if(kind==='return') return e.returnedShiftStartT!=null?e.returnedShiftStartT:null;
  return e.shiftStartT!=null?e.shiftStartT:null;
}
function inShiftCtx(e,tVal,ctx,kind){
  // Admin Shift (day) loan events are day attribution only: the
  // give/get itself, and a repay/give-back done in Admin Shift,
  // never count in Shift 1/2 tally (even for a loan taken/given in
  // a user shift, and even while a user shift is open).
  if(e&&kind==='repay'&&e.repaidAdminDayShift) return false;
  if(e&&kind==='return'&&e.returnedAdminDayShift) return false;
  if(e&&!kind&&e.adminDayShift) return false;
  const tag=entryTagT(e,kind);
  if(tag!=null) return ctx.startT!=null&&Number(tag)===Number(ctx.startT);
  const t=Number(tVal||0);
  // No start tag but a shift number (native/legacy entries): that
  // shift only, never the other shift by time window. Return/repay
  // use the shift the cash moved in when recorded.
  const shiftField=kind==='return'?e.returnedShift:kind==='repay'?e.repaidShift:e.shift;
  if(shiftField!=null&&ctx.shift!=null)
    return Number(shiftField)===Number(ctx.shift)&&t>(CASH.dayStartT||0)&&(ctx.to==null||t<=ctx.to);
  if(ctx.startT==null) return inShiftWin(t,ctx.from,ctx.to);
  if(ctx.to!=null&&t>ctx.to) return false;
  if(t<=(CASH.dayStartT||0)) return false;
  // Untagged, unnumbered legacy entry: the shift running at its time.
  // It never belongs to a shift while a later-started other shift
  // was the running one, and a first-started shift stops at the
  // next shift start (its close bound ctx.to already applies).
  const others=todayShiftStarts().filter(r=>Number(r.t)!==Number(ctx.startT));
  if(ctx.firstStarted){
    const next=others.filter(r=>r.t>ctx.startT).sort((a,b)=>a.t-b.t)[0];
    return !next||t<next.t;
  }
  if(t<ctx.startT) return false;
  return !others.some(r=>{
    if(r.t<=ctx.startT||t<r.t) return false;
    const c=shiftCloseRec(r);
    return !c||t<=c.t;
  });
}
function sumCtx(list,ctx,tKey,kind){
  return (list||[]).filter(e=>inShiftCtx(e,e[tKey||'t'],ctx,kind)).reduce((a,e)=>a+Number(e.amount||0),0);
}
// Opening difference (Muhsin, 2026-12-26): forwarded opening
// petty (previous Day Close physical / openingPettyNext) vs
// cashier typed/received at first shift open. Cashier tally
// uses received only; difference is Admin Shift accountability
// display, never an extra tally amount.
function prevDayCloseRec(){
  const bd=businessDateStr();
  const days=(CASH.days||[]).filter(d=>!(d.businessDate&&d.businessDate===bd));
  return days.length?days.reduce((a,d)=>Number(d.t||0)>Number(a.t||0)?d:a,days[0]):null;
}
function openingDiffInfo(starts,live){
  const list=[...(starts||[])].sort((a,b)=>Number(a.t||0)-Number(b.t||0));
  if(!list.length) return null;
  const first=list[0];
  const received=first.cashierReceivedOpening!=null
    ?Number(first.cashierReceivedOpening):Number(first.givenCash||0);
  let forwarded,prevT=null;
  if(first.forwardedOpeningPetty!=null){
    forwarded=Number(first.forwardedOpeningPetty);
    if(live){ const prev=prevDayCloseRec(); if(prev) prevT=prev.t; }
  }else if(live){
    const prev=prevDayCloseRec();
    if(!prev||Number(first.t||0)<=Number(prev.t||0)) return null;
    forwarded=prev.openingPettyNext!=null
      ?Number(prev.openingPettyNext):Number(prev.physicalCash||0);
    prevT=prev.t;
  }else return null;
  const diff=round2(received-forwarded);
  if(Math.abs(diff)<0.005) return null;
  return {forwarded:round2(forwarded),received:round2(received),diff,prevT};
}
function openingDiffLinesHtml(od,live,isAdmin){
  if(!od) return '';
  return cdHead('OPENING DIFFERENCE - ADMIN SHIFT')
    +cdSub('Forwarded Opening Petty',od.forwarded)
    +cdSub('Cashier Received',od.received)
    +`<div class="flex justify-between gap-3 font-black text-[13px] ${od.diff<0?'text-red-400':'text-amber-400'} pl-4 pt-1"><span>Difference ${od.diff<0?'SHORT':'EXCESS'} - ADMIN SHIFT</span><span class="shrink-0">AED ${fmt(Math.abs(od.diff))}</span></div>`
    +(live&&isAdmin&&od.prevT
      ?`<button type="button" onclick="openDayCloseModal(${Number(od.prevT)},'edit')" class="w-full py-3 mt-2 rounded-full font-black text-xs" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">✏️ EDIT PREVIOUS DAY CLOSE</button>`:'');
}
// Close-counter decomposition (main-cash formula, see
// counter-change-main above): closing cash is MAIN cash only and
// counter change never enters the tally:
//   total = closingMain + card + payments + tempCredit
//           - cashToCounter - tempLoan   (diff = total - system)
// Old drawerChangeMinus closes keep their old term until edited.
// payments    = supplier/staff payments + Repay Cash Loan (+ old transfers)
// tempCredit  = Give Loan given this shift - Give Back Loan returned
// cashToCounter = opening (first shift started) + counterAdds + other
//               income + bank-to-shop (+ old shift2 give-back)
// tempLoan    = Get Cash Loan taken this shift (gross, incl. repaid part)
function shiftCalc(ctx){
  const payments=(CASH.expenses||[]).filter(e=>inShiftCtx(e,e.t,ctx))
      .reduce((a,e)=>a+(e.source==='counter'?expCounterAmt(e):(e.loanUnified?Number(e.amount||0):0)),0)
    +(CASH.transfers||[]).filter(e=>e.type!=='shift2'&&inShiftCtx(e,e.t,ctx)).reduce((a,e)=>a+Number(e.amount||0),0)
    +sumCtx((CASH.tempLoans||[]).filter(e=>e.repaid&&e.repaidT),ctx,'repaidT','repay');
  const tempCredit=sumCtx(CASH.tempPays,ctx,'t')-sumCtx((CASH.tempPays||[]).filter(e=>e.returned&&e.returnedT),ctx,'returnedT','return');
  // Opening cash to counter is this shift's own givenCash. The
  // opening counterAdd (t === shift start) is the same money and is
  // excluded; later counterAdds are extra cash to this shift.
  // Legacy ctx without a start rec keeps the day opening petty.
  const openingGiven=ctx.rec?Number(ctx.rec.givenCash||0):(ctx.firstStarted?Number(CASH.petty||0):0);
  const cashToCounter=openingGiven
    +(CASH.counterAdds||[]).filter(e=>inShiftCtx(e,e.t,ctx)
      &&!(ctx.rec&&Number(e.t)===Number(ctx.rec.t)&&e.shiftStartT!=null&&Number(e.shiftStartT)===Number(ctx.rec.t)))
      .reduce((a,e)=>a+Number(e.amount||0),0)
    +(CASH.transfers||[]).filter(e=>e.type==='shift2'&&inShiftCtx(e,e.t,ctx)).reduce((a,e)=>a+Number(e.amount||0),0)
     +(CASH.incomes||[]).filter(e=>incomeMethod(e)==='cash'
       &&(inShiftCtx(e,e.t,ctx)
         ||(e.adminDayShift&&e.shiftStartT!=null&&ctx.startT!=null
           &&Number(e.shiftStartT)===Number(ctx.startT))))
       .reduce((a,e)=>a+Number(e.amount||0),0)
     +(CASH.bankMainEntries||[]).filter(e=>isShiftBankEntry(e)&&(e.shiftStartT==null
       ?(Number(ctx.shift)===Number(e.shift)&&Number(e.t||0)>(CASH.dayStartT||0)&&(ctx.to==null||Number(e.t||0)<=ctx.to))
       :inShiftCtx(e,e.t,ctx))).reduce((a,e)=>a+Number(e.amount||0),0);
  const tempLoan=sumCtx(CASH.tempLoans,ctx,'t');
  return {payments,tempCredit,cashToCounter,tempLoan,
    addback:payments+tempCredit,given:cashToCounter+tempLoan};
}
function paymentDetailsForCtx(ctx){
  const rows=[];
  (CASH.expenses||[]).forEach(e=>{ if(!e.dayCloseExpense&&!e.noShiftAdminPayment&&e.source!=='invoice'&&e.source!=='bank'&&e.source!=='split'&&inShiftCtx(e,e.t,ctx))
    rows.push({label:expenseLabel(e),amount:e.source==='counter'?expCounterAmt(e):Number(e.amount||0),t:e.t}); });
  (CASH.tempLoans||[]).forEach(e=>{ if(e.repaid&&e.repaidT&&inShiftCtx(e,e.repaidT,ctx,'repay'))
    rows.push({label:'Repay Cash Loan'+(e.name?' - '+displayCounterName(e.name):'')+adminSuffix(e),amount:Number(e.amount||0),t:e.repaidT}); });
  (CASH.transfers||[]).forEach(e=>{ if(e.type!=='shift2'&&inShiftCtx(e,e.t,ctx))
    rows.push({label:'Counter (old transfer)',amount:Number(e.amount||0),t:e.t}); });
  return rows.sort((a,b)=>a.t-b.t);
}
function tempCreditDetailsForCtx(ctx){
  const rows=[];
  (CASH.tempPays||[]).forEach(e=>{ if(inShiftCtx(e,e.t,ctx))
    rows.push({label:'Give Loan'+(e.name?' - '+loanDisplayName(e):'')+adminSuffix(e),amount:Number(e.amount||0),t:e.t}); });
  (CASH.tempPays||[]).forEach(e=>{ if(e.returned&&e.returnedT&&inShiftCtx(e,e.returnedT,ctx,'return'))
    rows.push({label:'Give Back Loan'+(e.name?' - '+loanDisplayName(e):'')+returnedMethodSuffix(e)+adminSuffix(e),amount:-Number(e.amount||0),t:e.returnedT}); });
  return rows.sort((x,y)=>x.t-y.t);
}
function shiftTempDetails(d,i){
  if(d&&Array.isArray(d.tempCreditDetails)) return d.tempCreditDetails;
  if(!d||d.cashGiven==null) return [];
  const si=dayShifts().findIndex(x=>x.t===d.t);
  if(si>=0) return tempCreditDetailsForCtx(ctxForClose(d,si,CASH.dayStartT||0));
  if(d.shiftStartT) return tempCreditDetailsForCtx({shift:d.shift?Number(d.shift):null,startT:d.shiftStartT,from:0,to:d.t,firstStarted:false});
  return [];
}
function legacyCtx(from,to,firstShift){ return {shift:null,startT:null,from,to,firstStarted:!!firstShift}; }
function windowAddback(from,to,unified,ctx){
  if(unified===false){ // running-shift book convention: payments only
    const c=ctx||legacyCtx(from,to,false);
    return (CASH.expenses||[]).filter(e=>inShiftCtx(e,e.t,c))
      .reduce((a,e)=>a+(e.source==='counter'?expCounterAmt(e):(e.loanUnified?Number(e.amount||0):0)),0)
      +(CASH.transfers||[]).filter(e=>e.type!=='shift2'&&inShiftCtx(e,e.t,c)).reduce((a,e)=>a+Number(e.amount||0),0);
  }
  return shiftCalc(ctx||legacyCtx(from,to,false)).addback;
}
function windowGiven(from,to,firstShift,ctx){
  return shiftCalc(ctx||legacyCtx(from,to,firstShift)).given;
}
function shiftWindowCalc(from,to,isFirst,unified){
  const c=shiftCalc(legacyCtx(from,to,isFirst));
  return {payments:c.addback,given:c.given,net:c.addback-c.given,...c};
}
function currentShiftStart(){ const s=dayShifts(); return s.length?s[s.length-1].t:(CASH.dayStartT||0); }
function isFirstStartedRec(rec){
  const starts=todayShiftStarts();
  const normal=starts.filter(r=>!r.adminWork);
  const first=normal.length?normal[0]:(starts.length?starts[0]:null);
  return !!first&&!!rec&&first.t===rec.t;
}
function ctxForRec(rec,to){
  const starts=todayShiftStarts();
  const first=starts.length?starts[0]:null;
  const prevClose=[...dayShifts()].filter(d=>d.t<rec.t).pop();
  return {shift:Number(rec.shift),startT:rec.t,rec,from:prevClose?prevClose.t:(CASH.dayStartT||0),
    to:to==null?null:to,firstStarted:isFirstStartedRec(rec)};
}
function ctxForClose(d,i,prevT){
  const rec=d.shiftStartT?todayShiftStarts().find(r=>r.t===d.shiftStartT):null;
  if(rec) return ctxForRec(rec,d.t);
  const starts=todayShiftStarts();
  return {shift:d.shift?Number(d.shift):i+1,startT:d.shiftStartT||null,rec:null,from:prevT,to:d.t,
    firstStarted:starts.length?false:i===0};
}
function currentShiftCtx(){
  const rec=adminWorkRec()||activeShiftRec()||pausedShiftRecs()[0]||null;
  if(rec) return ctxForRec(rec,null);
  return legacyCtx(currentShiftStart(),null,dayShifts().length===0);
}
function currentShiftCalc(){ return shiftCalc(currentShiftCtx()); }
function currentAddback(){ return currentShiftCalc().addback; }
function currentGiven(){ return currentShiftCalc().given; }
function counterToPetty(){ return currentAddback()-currentGiven(); }
function counterChangeDefault(){ const s=dayShifts();
  if(s.length&&s[s.length-1].counterChange!=null) return Number(s[s.length-1].counterChange);
  return CASH.openingChange>0?Number(CASH.openingChange):300; }
function finalChange(){ const s=dayShifts();
  if(s.length&&s[s.length-1].counterChange!=null) return Number(s[s.length-1].counterChange);
  return Number(CASH.openingChange||0); }
// Shift starts (temporary rules): Shift 1 and Shift 2 can each be
// started from CLOSE COUNTER, in any order - Shift 2 may open even if
// Shift 1 was never opened. Starting asks name, counter change and
// given cash, and records the start time. The first start of the day
// opens the day with the given cash as opening balance; a later start
// after a counter close records the given cash as cash to counter for
// that shift (minus column), so nothing is counted twice.
function shiftStartRec(n){ return (CASH.shiftStarts||[]).filter(e=>Number(e.shift)===n&&e.t>(CASH.dayStartT||0)).sort((a,b)=>a.t-b.t)[0]||null; }
function todayShiftStarts(){ return [...(CASH.shiftStarts||[])].filter(e=>e.t>(CASH.dayStartT||0)).sort((a,b)=>a.t-b.t); }
// Start difference: closing main cash and counter change carry
// forward separately. Next shift petty = closing main cash, next
// counter change = closing change, so Given + Change tallies to
// prevCloseTotal (= main + change = Total Cash).
// Only a non-zero difference is shown to admin / in summaries.
function shiftStartDiffs(){ return todayShiftStarts().filter(r=>r.startDiff!=null&&Math.round(Number(r.startDiff)*100)!==0); }
function shiftStartDiffLine(r){ const d=Number(r.startDiff||0);
  return 'Shift '+Number(r.shift)+' start difference AED '+fmt(Math.abs(d))+' ('+(d<0?'SHORT':'EXCESS')+') - '+(r.name||''); }
function shiftCloseRec(rec){
  const closes=dayShifts();
  for(const d of closes){
    if(d.shiftStartT){ if(Number(d.shiftStartT)===Number(rec.t)) return d; continue; }
    if(d.shift){ if(Number(d.shift)===Number(rec.shift)&&d.t>rec.t) return d; continue; }
    // Legacy close with no shift field closes the earliest open start before it.
    const earliest=todayShiftStarts().find(r=>r.t<d.t&&!closes.some(x=>x!==d&&x.t<d.t&&x.t>r.t&&!x.shift&&!x.shiftStartT));
    if(d.t>rec.t&&earliest&&earliest.t===rec.t) return d;
  }
  return null;
}
function isShiftClosed(rec){ return !!shiftCloseRec(rec); }
function normalShiftStarts(){ return todayShiftStarts().filter(r=>!r.adminWork); }
function openShiftRecs(){ return normalShiftStarts().filter(r=>!isShiftClosed(r)); }
function adminWorkRec(){
  if(!ADMIN_WORK||!isAdminLike()) return null;
  return todayShiftStarts().find(r=>Number(r.shift)===Number(ADMIN_WORK.shift)
    &&Number(r.t)===Number(ADMIN_WORK.startT))||null;
}
function anyAdminWorkRec(n){ const r=shiftStartRec(n); return (r&&r.adminWork&&!isShiftClosed(r))?r:null; }
function adminSuffix(e){ return e&&e.adminEntry?' (admin)':''; }
// Last-editor flag: admin create/edit sets adminEntry:true and by to the
// actual actor; a shift user editing the same entry clears the flag.
function markAdminEntry(e){
  if(!e) return e;
  if(isAdminLike()) e.adminEntry=true; else delete e.adminEntry;
  e.by=CURRENT_STAFF||e.by||'';
  return e;
}
function carryMismatchPending(){
  const m=CASH.carryMismatch;
  return (m&&Number(m.fromShift)===1&&Number(m.toShift)===2)?m:null;
}
function activeShiftRec(){ return openShiftRecs().find(r=>!r.paused)||null; }
function pausedShiftRecs(){ return openShiftRecs().filter(r=>r.paused); }
function shiftOwnerIsMe(rec){ return !!rec&&!!CURRENT_STAFF&&String(rec.name||'').trim().toLowerCase()===String(CURRENT_STAFF).trim().toLowerCase(); }
function canFullCloseShift(rec){ return !!rec&&(shiftOwnerIsMe(rec)||isAdminLike()); }
function activeShiftTag(){
  const flag=isAdminLike()?{adminEntry:true}:{};
  const aw=adminWorkRec();
  if(aw) return {shift:Number(aw.shift),shiftStartT:aw.t,by:CURRENT_STAFF||aw.name,...flag};
  const r=activeShiftRec();
  if(r) return {shift:Number(r.shift),shiftStartT:r.t,by:CURRENT_STAFF||r.name,...flag};
  return isAdminLike()?{by:CURRENT_STAFF||'',adminEntry:true}:{};
}
// Loan attribution tag: in ADMIN SHIFT (admin day shift, not
// VIEW/EDIT/OPEN of a user shift) a loan event belongs to the
// admin day shift - no shift/shiftStartT tag, so Shift 1/2 tally,
// tempCredit/tempLoan and payments never see it; Day Close counts
// it once through the pending-loan totals (tempCR/tempDB). In a
// user shift (staff, or admin EDIT/OPEN of that shift) it tags
// that shift exactly as before.
function loanShiftTag(){
  if(adminDayShiftMode()) return {by:CURRENT_STAFF||'',adminEntry:true,adminDayShift:true};
  return activeShiftTag();
}
// z167 attribution (Muhsin 2026-12-26): an entry made inside a user
// shift (staff, or admin EDIT/OPEN of that shift, actor shown
// "(admin)") belongs to THAT shift section / Transaction Details /
// tally. Only ADMIN DAY SHIFT entries belong to ADMIN SHIFT.
// Derived from the stored shift/shiftStartT fields, never from the
// actor: adminEntry alone does not move an entry to Admin Shift.
// Other Income made in ADMIN SHIFT keeps the live shift tag (cash
// physically in that counter still tallies as cash-to-counter in
// shiftCalc) plus adminDayShift:true, which is what puts it in the
// ADMIN SHIFT section and out of the selected shift's list.
function incomeShiftTag(){
  const tag=activeShiftTag();
  return adminDayShiftMode()?{...tag,adminEntry:true,adminDayShift:true}:tag;
}
function entryShiftNo(e,starts){
  if(!e||e.adminDayShift) return null;
  if(e.shift!=null&&Number(e.shift)>0) return Number(e.shift);
  if(e.shiftStartT!=null){
    const r=(starts||todayShiftStarts()).find(x=>Number(x.t)===Number(e.shiftStartT));
    return r?Number(r.shift):null;
  }
  return null;
}
// Admin Shift section entry: flagged adminDayShift, or no stored
// shift attribution at all (legacy untagged = day/admin basis; a
// wrongly-stored entry needs a data migration, it is not guessed
// into a shift by time here).
function isAdminShiftEntry(e,starts){ return !!e&&(!!e.adminDayShift||entryShiftNo(e,starts)==null); }
function adminShiftIncomes(list,starts){ return (list||CASH.incomes||[]).filter(e=>isAdminShiftEntry(e,starts)); }
// z175 user-wise scope (non-admin): my shift is my own active or
// paused shift, else my latest own closed shift today, else none.
// Every Daily Sale list/total for staff reads through this scope:
// another user's entries, Admin Day Shift entries and untagged
// entries are hidden. The one exception is a carried-forward
// pending loan (previous day, still pending): name/amount show in
// the loan boxes / loan history / Transaction Details and it can
// be settled, but its original record cannot be edited/deleted.
// Once paid/returned it no longer carries: the original row is
// gone next day and only today's own-scope Give Back / Repay
// event row shows. Admin day = all; admin VIEW/EDIT/OPEN of a
// user shift = that selected shift only (unchanged).
function myShiftRec(){
  if(isAdminLike()||!CURRENT_STAFF) return null;
  const open=openShiftRecs().filter(r=>shiftOwnerIsMe(r));
  const act=open.find(r=>!r.paused);
  if(act) return act;
  if(open.length) return open.slice().sort((a,b)=>b.t-a.t)[0]; // own paused
  const closed=todayShiftStarts().filter(r=>shiftOwnerIsMe(r)&&isShiftClosed(r));
  return closed.length?closed.slice().sort((a,b)=>b.t-a.t)[0]:null;
}
function myScopeCtx(){
  const rec=myShiftRec(); if(!rec) return null;
  const close=shiftCloseRec(rec);
  return {...ctxForRec(rec,close?close.t:null),rec,
    mode:close?'closed':(rec.paused?'paused':'active')};
}
function isCarriedPendingLoan(e){
  return !!e&&(e.returned===false||e.repaid===false)
    &&Number(e.t||0)<=(CASH.dayStartT||0);
}
function visibleCashEntry(e,kind){
  if(isAdminLike()) return true;
  if(!e) return false;
  // Carried pending loan original: visible for settle (see above).
  if(!kind&&isCarriedPendingLoan(e)) return true;
  const ctx=myScopeCtx(); if(!ctx) return false;
  if(kind==='return'||kind==='repay'){
    // Settle event: only when the cash moved in my shift. Untagged
    // / Admin Day Shift settle events never enter my scope.
    const tag=entryTagT(e,kind);
    const shiftField=kind==='return'?e.returnedShift:e.repaidShift;
    if(tag==null&&shiftField==null) return false;
    return inShiftCtx(e,kind==='return'?e.returnedT:e.repaidT,ctx,kind);
  }
  if(e.adminDayShift) return false;
  if(e.shiftStartT==null&&e.shift==null) return false; // untagged
  return inShiftCtx(e,e.t,ctx);
}
// Pending loan in the current scope: admin selected shift +
// carried pending; admin day all; staff own shift + carried.
function loanPendingInScope(e){
  const adminCtx=adminShiftContext();
  if(adminCtx) return inAdminShiftContext(e)||isCarriedPendingLoan(e);
  if(isAdminLike()) return true;
  return visibleCashEntry(e);
}
function scopedPendingLoans(list,settledKey){
  return (list||[]).map((e,idx)=>({...e,idx}))
    .filter(e=>!e[settledKey]&&loanPendingInScope(e));
}
function scopedPendingLoanTotal(list,settledKey){
  return round2(scopedPendingLoans(list,settledKey)
    .reduce((a,e)=>a+Number(e.amount||0),0));
}
// Edit/delete guard (non-admin): own-scope today entries only.
// mode 'loanOrig' = delete/edit of the loan original itself
// (previous-day originals blocked even when settled today);
// 'loanEdit' also allows editing today's own settle portion;
// 'settleReturn'/'settleRepay' = deleting only the settle record.
function cashEditBlocked(e,mode){
  if(isAdminLike()) return false;
  const since=Number(CASH.dayStartT||0);
  let ok=false;
  if(e){
    if(mode==='settleReturn')
      ok=!!e.returned&&Number(e.returnedT||0)>since&&visibleCashEntry(e,'return');
    else if(mode==='settleRepay')
      ok=!!e.repaid&&Number(e.repaidT||0)>since&&visibleCashEntry(e,'repay');
    else if(mode==='loanEdit')
      ok=(Number(e.t||0)>since&&visibleCashEntry(e))
        ||(!!e.returned&&Number(e.returnedT||0)>since&&visibleCashEntry(e,'return'))
        ||(!!e.repaid&&Number(e.repaidT||0)>since&&visibleCashEntry(e,'repay'));
    else ok=Number(e.t||0)>since&&visibleCashEntry(e);
  }
  if(!ok) showToast(isCarriedPendingLoan(e)
    ?'Carried pending loan - settle only, original cannot be edited/deleted'
    :'This entry is not in your shift');
  return !ok;
}
// Settling a pending loan: own-scope or carried pending for
// staff; selected shift or carried pending for admin in a user
// shift; all pending in Admin Day Shift.
function loanSettleBlocked(e,quiet){
  if(!e) return true;
  if(loanPendingInScope(e)) return false;
  if(!quiet) showToast(adminShiftContext()
    ?'This loan is not in the selected shift'
    :'This loan is not in your shift');
  return true;
}
function shiftCloseOwnerName(d){
  if(!d) return '';
  const rec=d.shiftStartT
    ?todayShiftStarts().find(x=>Number(x.t)===Number(d.shiftStartT))
    :openingRecForClose(d);
  return rec?rec.name:(d.cashier||d.shiftName||'');
}
function shiftCloseEditBlocked(d){
  if(isAdminLike()) return false;
  const ok=!!d&&Number(d.t||0)>(CASH.dayStartT||0)&&!!CURRENT_STAFF
    &&String(shiftCloseOwnerName(d)||'').trim().toLowerCase()
      ===String(CURRENT_STAFF).trim().toLowerCase();
  if(!ok) showToast('This closed shift is not yours');
  return !ok;
}
function startShift(n){
  if(ADMIN_VIEW){ showToast('Exit VIEW ONLY first'); return; }
  if(ADMIN_WORK&&isAdminLike()){ showToast('Exit ADMIN WORK first - Shift '+ADMIN_WORK.shift+' ('+ADMIN_WORK.userName+')'); return; }
  if(!CASH.dayOpen){ openDayPopup(); return; }
  if(shiftStartRec(n)){ showToast(shiftStatusLine(n,shiftStartRec(n))); return; }
  const active=activeShiftRec();
  if(active){ showToast('Shift '+active.shift+' is open - close or temporary close it first'); return; }
  const closes=dayShifts(), paused=pausedShiftRecs()[0]||null;
  // Second start: Given Cash is main cash only (closing main cash);
  // Counter Change carries forward separately, and Given + Change
  // tallies to Total Cash (main + change).
  const prevClose=closes.length?closes[closes.length-1]:null;
  const usePaused=paused&&paused.tempClose&&(!prevClose||Number(paused.tempClose.t||0)>=Number(prevClose.t||0));
  // First Shift 1 start: opening petty = previous day-close physical
  // carryover (CASH.petty) when a day close exists - admin preset must
  // not override it. No Admin preset. Shift 2
  // after Shift 1 close: closing main cash is the petty/main cash
  // handed over, counter change carries forward separately.
  const givenDefault=usePaused?Math.max(0,tempMainCash(paused.tempClose))
    :(prevClose?Math.max(0,closeMainCash(prevClose,CASH.openingChange))
    :(todayShiftStarts().length===0?(n===1?Number(CASH.petty||0):''):Number(CASH.petty||0)));
  const openLocked=shiftOpenLocked();
  openEdit('START LIVE SHIFT '+n,[
    {key:'name',label:'Name',value:CURRENT_STAFF||'',type:'text',readonly:!!CURRENT_STAFF},
    {key:'change',label:'Counter Change Carry Forward IN (mandatory)'+(openLocked?' (locked by Admin)':''),value:usePaused?Number(paused.tempClose.change||0):counterChangeDefault(),type:'text',readonly:openLocked},
    {key:'given',label:'Given Cash (Opening Petty / Main Cash to Counter, excl. Counter Change) (mandatory)'+(openLocked?' (locked by Admin)':''),value:givenDefault,type:'text',readonly:openLocked}],async v=>{
    const name=String(v.name||'').trim();
    if(!name){ showToast('Enter name'); return; }
    if(String(v.change).trim()===''||!(Number(v.change)>=0)){ showToast('Enter counter change'); return; }
    if(String(v.given).trim()===''||!(Number(v.given)>=0)){ showToast('Enter given cash'); return; }
    const attempt=async(confirmed)=>{
      await loadCash();
      if(shiftStartRec(n)){ showToast(shiftStatusLine(n,shiftStartRec(n))); return; }
      if(activeShiftRec()){ showToast('Another shift is open'); return; }
      // Tally: entered main cash + entered counter change must equal
      // previous Total Cash (main + change). Warn, allow Continue.
      const closes=CASH.dayOpen?dayShifts():[];
      const lastClose=closes.length?closes[closes.length-1]:null;
      const pausedNow=pausedShiftRecs().find(r=>r.tempClose)||null;
      const useTemp=pausedNow&&(!lastClose||Number(pausedNow.tempClose.t||0)>=Number(lastClose.t||0));
      const prev=useTemp?{cash:tempMainCash(pausedNow.tempClose),counterChange:pausedNow.tempClose.change,mainCashOnly:true,drawerChangeMinus:false}:lastClose;
      const prevChange=prev?(prev.counterChange!=null?Number(prev.counterChange):Number(CASH.openingChange||0)):0;
      const prevMainCash=prev?closeMainCash(prev,CASH.openingChange):null;
      const prevCloseTotal=prev?round2(prevMainCash+prevChange):null;
      const startDiff=prev?Math.round((Number(v.given)+Number(v.change)-prevCloseTotal)*100)/100:null;
      if(prev&&startDiff!==0&&!confirmed){
        openEdit('⚠️ LIVE SHIFT '+n+' START DIFFERENCE',[],async()=>{ await attempt(true); },'CONTINUE');
        const fields=document.getElementById('editModalFields');
        if(fields) fields.innerHTML='<div class="text-sm text-slate-200 space-y-2">'
          +'<div>Previous Main Cash for Next Shift: <b>AED '+fmt(prevMainCash)+'</b></div>'
          +'<div>Counter Change Carry Forward OUT (previous) = Carry Forward IN (this shift): <b>AED '+fmt(prevChange)+'</b> • Total Cash: <b>AED '+fmt(prevCloseTotal)+'</b></div>'
          +'<div>Entered: Main Cash AED '+fmt(v.given)+' + Counter Change AED '+fmt(v.change)+' = <b>AED '+fmt(Number(v.given)+Number(v.change))+'</b></div>'
          +'<div class="font-black '+(startDiff<0?'text-red-400':'text-amber-400')+'">Difference: AED '+fmt(Math.abs(startDiff))+' '+(startDiff<0?'SHORT':'EXCESS')+'</div>'
          +'<div>Continue starting Shift '+n+'?</div></div>';
        return;
      }
      const now=Date.now();
      const firstStart=!CASH.dayOpen;
      const firstStarted=todayShiftStarts().length===0;
      const forwardedOpening=Number(CASH.petty||0);
      if(firstStart){ CASH.petty=Number(v.given); CASH.businessDate=defaultBusinessDate(now); CASH.dayStartT=now-1; CASH.lastCounterCloseT=now-1; }
      CASH.dayOpen=true;
      CASH.openingChange=Number(v.change);
      CASH.shiftStarts=[...(CASH.shiftStarts||[]),{shift:n,name,counterChange:Number(v.change),givenCash:Number(v.given),t:now,
        ...(firstStarted?{forwardedOpeningPetty:forwardedOpening,
          cashierReceivedOpening:Number(v.given)}:{}),
        ...(prev?{prevCloseTotal,prevMainCash,startDiff}:{})}];
      // Given cash after a close, or handed over from a paused shift, is the
      // cash-to-counter for this shift (minus column), tagged to this shift.
      if(!firstStart&&(dayShifts().length||pausedShiftRecs().length||todayShiftStarts().length>1)&&Number(v.given)>0)
        CASH.counterAdds=[...(CASH.counterAdds||[]),{amount:Number(v.given),shift:n,shiftStartT:now,by:name,t:now,...(isAdminLike()?{adminEntry:true}:{})}];
      // A temporary adminWork shift opened before any normal shift was
      // counted through opening petty; now a normal first shift exists,
      // its given cash moves to a counterAdd so nothing counts twice.
      todayShiftStarts().filter(r=>r.adminWork&&Number(r.givenCash||0)>0
        &&!(CASH.counterAdds||[]).some(e=>e.shiftStartT!=null&&Number(e.shiftStartT)===Number(r.t)))
        .forEach(r=>{ CASH.counterAdds=[...(CASH.counterAdds||[]),
          {amount:Number(r.givenCash),shift:Number(r.shift),shiftStartT:r.t,by:r.adminBy||'',adminEntry:true,t:r.t}]; });
      ['ccCash','ccCardMag','ccCardNet','ccSystem'].forEach(id=>{const el=document.getElementById(id); if(el)el.value='';});
      const cc=document.getElementById('closeCounterCard'); if(cc) delete cc.dataset.prefilledFor;
      clearCcDraft(); // new shift: previous Close Counter draft is gone
      await saveCash(); showToast('🟢 LIVE SHIFT '+n+' started - '+name);
    };
    await attempt(false);
  },'START LIVE SHIFT '+n);
}
function temporaryCloseShift(){
  if(ADMIN_VIEW){ showToast('VIEW ONLY - temporary close is disabled'); return; }
  const rec=activeShiftRec();
  if(!rec){ showToast('No shift open'); return; }
  const mine=canFullCloseShift(rec);
  const val=id=>{const el=document.getElementById(id); return el&&el.value.trim()!==''?el.value:'';};
  // SYSTEM SALE (z175, all users): prefill from Close Counter when
  // this is my shift (or admin); another user temporary-closing
  // someone else's shift only sees that shift's earlier saved
  // tempClose.system, never the viewer's Close Counter value.
  const oldSystem=rec.tempClose&&rec.tempClose.system!=null?rec.tempClose.system:'';
  openEdit('TEMPORARY CLOSE - SHIFT '+rec.shift+(mine?'':' (Shift '+rec.shift+' not closed)'),[
    {key:'change',label:'Counter Change Carry Forward OUT (mandatory)',value:mine?val('ccChange'):counterChangeDefault(),type:'text'},
    {key:'cash',label:'Shift Closing Cash (Main Cash) (mandatory)',value:mine?val('ccCash'):'',type:'text'},
    {key:'mag',label:'Card Sale - Magnetic (RAK Bank) (mandatory)',value:mine?val('ccCardMag'):'',type:'text'},
    {key:'net',label:'Card Sale - Network (Mashreq) (mandatory)',value:mine?val('ccCardNet'):'',type:'text'},
    {key:'system',label:'SYSTEM SALE (mandatory)',value:mine?(val('ccSystem')!==''?val('ccSystem'):oldSystem):oldSystem,type:'text'}],async v=>{
    if([v.change,v.cash,v.mag,v.net,v.system].some(x=>x==null||String(x).trim()===''||!(Number(x)>=0))){
      showToast('Counter change carry forward, closing main cash, magnetic, network and SYSTEM SALE are mandatory'); return; }
    await loadCash();
    const r=todayShiftStarts().find(x=>x.t===rec.t);
    if(!r||isShiftClosed(r)||r.paused){ showToast('Shift is not open'); return; }
    const now=Date.now(), by=CURRENT_STAFF||'';
    r.paused=true; r.pausedT=now; r.pausedBy=by;
    r.tempClose={change:Number(v.change),cash:Number(v.cash),mag:Number(v.mag),net:Number(v.net),system:Number(v.system),t:now,by,
      ...mainCashFields(Number(v.cash),Number(v.change),null)};
    const cc=document.getElementById('closeCounterCard'); if(cc) delete cc.dataset.prefilledFor;
    clearCcDraft(); // saved as tempClose; Close Counter prefills from it
    await saveCash(); showToast('⏸ Shift '+r.shift+' temporary closed');
  },'TEMPORARY CLOSE');
}
async function resumeShift(){
  if(adminViewBlocked()) return;
  const rec=pausedShiftRecs().find(r=>canFullCloseShift(r));
  if(!rec){ showToast('No paused shift to resume'); return; }
  const active=activeShiftRec();
  if(active){ showToast('Shift '+active.shift+' is open - close or temporary close it first'); return; }
  await loadCash();
  const r=todayShiftStarts().find(x=>x.t===rec.t);
  if(!r||!r.paused||isShiftClosed(r)){ showToast('Shift is not paused'); return; }
  if(activeShiftRec()){ showToast('Another shift is open'); return; }
  delete r.paused; delete r.pausedT; delete r.pausedBy; // tempClose kept as history
  clearCcDraft();
  // Resume keeps the temporary-close SYSTEM SALE in Close Counter
  // (editable); it belongs to this shift only, never the next user
  // (startShift blanks ccSystem for a new shift).
  if(r.tempClose&&r.tempClose.system!=null){
    const sysEl=document.getElementById('ccSystem');
    if(sysEl) sysEl.value=fmt(r.tempClose.system);
  }
  await saveCash(); showToast('▶ Shift '+r.shift+' resumed - '+r.name);
}
// ===== ADMIN SHIFT WORK (z154) =====
// Admin works inside a shift as its user: entries tag that shift and
// carry adminEntry:true. Closed shift: shared data stays closed.
// Not-open shift: a shiftStart rec with adminWork:true is created for
// the selected user; normal-user logic ignores it (openShiftRecs /
// status / bank options for non-admin), staff cannot
// see it, and no notification is created for the temporary open.
// Closing it writes a normal counterClose and removes adminWork, so it
// becomes a genuinely closed shift. Test Mode snapshots the whole
// cash-ledger JSON, so adminWork starts, carryMismatch and adminEntry
// flags are all covered by snapshot/restore.
function validateAdminWork(){
  if(!ADMIN_WORK) return null;
  if(!isAdminLike()){ ADMIN_WORK=null; return null; }
  const rec=adminWorkRec();
  if(!rec){ ADMIN_WORK=null; if(EDIT_SHIFT_T) EDIT_SHIFT_T=null; return null; }
  return rec;
}
function goAdminWorkCounter(){
  showScreen('pettyScreen');
  applyCashTabPermissions();
  setCashTab('counter');
  const card=document.getElementById('closeCounterCard');
  if(card) setTimeout(()=>card.scrollIntoView({behavior:'smooth',block:'start'}),60);
}
function adminWorkPrefill(n){
  const closes=dayShifts();
  if(Number(n)===2){
    const c1=closes.find(d=>Number(d.shift)===1)||null;
    if(c1){
      const change=c1.counterChange!=null?Number(c1.counterChange):Number(CASH.openingChange||0);
      const given=Math.max(0,closeMainCash(c1,CASH.openingChange));
      return {change,given,prevClose:c1};
    }
    // Shift 1 not closed yet: no carryover figure exists yet.
    return {change:counterChangeDefault(),given:'',prevClose:null};
  }
  return {change:Number(CASH.openingChange||0)>0?Number(CASH.openingChange):300,
    given:Number(CASH.petty||0),prevClose:null};
}
async function openAdminWorkShift(n){
  n=Number(n);
  if(!isAdminLike()){ showToast('Admin only'); return; }
  if(ADMIN_WORK&&Number(ADMIN_WORK.shift)!==n){
    showToast('Exit ADMIN WORK first - Shift '+ADMIN_WORK.shift+' ('+ADMIN_WORK.userName+')'); return;
  }
  exitAdminView(false); ADMIN_OPEN_FORM=null; // EDIT: ADMIN WORKING immediately, editable
  if(CASH_EDIT) cancelCashEdit();
  await loadStaffConfig().catch(()=>{});
  await loadCash();
  if(!CASH.dayOpen){ showToast('Open the day first, then OPEN the shift for admin work'); return; }
  const rec=shiftStartRec(n);
  if(rec&&isShiftClosed(rec)){
    const close=shiftCloseRec(rec);
    ADMIN_WORK={shift:n,userName:rec.name||'',startT:rec.t,wasClosed:true,wasNotOpen:false};
    EDIT_SHIFT_T=close?close.t:null;
    const cc=document.getElementById('closeCounterCard');
    if(cc){ delete cc.dataset.editFor; delete cc.dataset.prefilledFor; delete cc.dataset.adminWorkFor; }
    goAdminWorkCounter();
    showToast('🛠️ ADMIN WORKING - Shift '+n+' ('+(rec.name||'')+') - shift stays CLOSED for staff');
    return;
  }
  if(rec){
    // Normally open/paused, or a temporary adminWork start to resume.
    ADMIN_WORK={shift:n,userName:rec.name||'',startT:rec.t,wasClosed:false,wasNotOpen:!!rec.adminWork};
    EDIT_SHIFT_T=null;
    const cc=document.getElementById('closeCounterCard');
    if(cc){ delete cc.dataset.editFor; delete cc.dataset.prefilledFor; delete cc.dataset.adminWorkFor; }
    goAdminWorkCounter();
    showToast('🛠️ ADMIN WORKING - Shift '+n+' ('+(rec.name||'')+')');
    return;
  }
  // Not-open shift: fields stay hidden until OPEN reveals them in
  // the Admin Shift Work row (revealAdminOpenForm below).
  return revealAdminOpenForm(n);
}
// OPEN on a NOT OPEN shift: reveal Select user + Carry Forward Petty
// + Carry Forward Change (prefilled separate, editable) in the admin
// row only. Nothing is created/saved until OPEN SHIFT is pressed.
async function revealAdminOpenForm(n){
  n=Number(n);
  if(!isAdminLike()){ showToast('Admin only'); return; }
  if(ADMIN_WORK&&Number(ADMIN_WORK.shift)!==n){
    showToast('Exit ADMIN WORK first - Shift '+ADMIN_WORK.shift+' ('+ADMIN_WORK.userName+')'); return;
  }
  await loadCash();
  if(!CASH.dayOpen){ showToast('Open the day first, then OPEN the shift for admin work'); return; }
  if(shiftStartRec(n)) return openAdminWorkShift(n); // existing/temp-open user shift: EDIT it
  await loadStaffConfig().catch(()=>{});
  const names=allStaffNames();
  const pre=adminWorkPrefill(n);
  ADMIN_OPEN_FORM={shift:n,
    user:ADMIN_WORK_USER[n]&&names.includes(ADMIN_WORK_USER[n])?ADMIN_WORK_USER[n]:(names[0]||''),
    petty:pre.given,change:pre.change};
  CASH_TAB='counter'; CASH_TAB_FORCE=true;
  showScreen('pettyScreen');
  renderCash();
  const el=['ccAdminOpenUser'+n,'adminOpenUser'+n]
    .map(id=>document.getElementById(id)).find(e=>e&&e.offsetParent!==null);
  if(el) el.scrollIntoView({behavior:'smooth',block:'center'});
}
function cancelAdminOpenForm(){ ADMIN_OPEN_FORM=null; ADMIN_ENTRY=null; CASH_TAB_FORCE=false; renderCash(); showToast('Select SHIFT 1 / SHIFT 2 / ADMIN SHIFT'); }
async function confirmAdminOpenShift(n,prefix){
  n=Number(n);
  if(!isAdminLike()){ showToast('Admin only'); return; }
  const form=ADMIN_OPEN_FORM&&Number(ADMIN_OPEN_FORM.shift)===n?ADMIN_OPEN_FORM:null;
  if(!form){ showToast('Press OPEN first'); return; }
  prefix=prefix||'admin';
  const userEl=document.getElementById(prefix+'OpenUser'+n);
  const pettyEl=document.getElementById(prefix+'OpenPetty'+n);
  const changeEl=document.getElementById(prefix+'OpenChange'+n);
  const user=String(userEl?userEl.value:form.user||'').trim();
  const pettyVal=pettyEl?pettyEl.value:form.petty;
  const changeVal=changeEl?changeEl.value:form.change;
  if(!user){ showToast('Select user'); return; }
  if(String(changeVal).trim()===''||!(Number(changeVal)>=0)){ showToast('Enter carry forward change'); return; }
  if(String(pettyVal).trim()===''||!(Number(pettyVal)>=0)){ showToast('Enter carry forward petty'); return; }
  await loadCash();
  if(!CASH.dayOpen){ showToast('Open the day first'); return; }
  if(shiftStartRec(n)){ ADMIN_OPEN_FORM=null; showToast(shiftStatusLine(n,shiftStartRec(n))); renderCash(); return; }
  const change=round2(Number(changeVal)), given=round2(Number(pettyVal));
  const now=Date.now();
  const firstStart=todayShiftStarts().length===0;
  const pre=adminWorkPrefill(n);
  const prev=pre.prevClose?dayShifts().find(d=>d.t===pre.prevClose.t)||null:null;
  const prevChange=prev?(prev.counterChange!=null?Number(prev.counterChange):Number(CASH.openingChange||0)):0;
  const prevMainCash=prev?closeMainCash(prev,CASH.openingChange):null;
  const prevCloseTotal=prev?round2(prevMainCash+prevChange):null;
  const rec2={shift:n,name:user,counterChange:change,givenCash:given,t:now,
    ...(firstStart?{forwardedOpeningPetty:Number(CASH.petty||0),
      cashierReceivedOpening:given}:{}),
    adminWork:true,adminBy:CURRENT_STAFF||'',
    ...(prev?{prevCloseTotal,prevMainCash,
      startDiff:round2(given+change-prevCloseTotal)}:{})};
  CASH.shiftStarts=[...(CASH.shiftStarts||[]),rec2];
  if(firstStart){ CASH.petty=given; CASH.openingChange=change; }
  else if(given>0) CASH.counterAdds=[...(CASH.counterAdds||[]),
    {amount:given,shift:n,shiftStartT:now,by:CURRENT_STAFF||'',adminEntry:true,t:now}];
  if(CASH_EDIT) cancelCashEdit();
  ADMIN_WORK={shift:n,userName:user,startT:now,wasClosed:false,wasNotOpen:true};
  EDIT_SHIFT_T=null; ADMIN_OPEN_FORM=null; exitAdminView(false);
  clearCcDraft(true); // new shift context: old draft never carries over
  const cc=document.getElementById('closeCounterCard');
  if(cc){ delete cc.dataset.editFor; delete cc.dataset.prefilledFor; delete cc.dataset.adminWorkFor; }
  try{ await saveCash(); }catch(e){ ADMIN_WORK=null; throw e; }
  goAdminWorkCounter();
  showToast('🛠️ ADMIN WORKING - Shift '+n+' ('+user+') - staff cannot see this temporary open');
}
// Admin row EDIT: ADMIN WORKING mode turns ON immediately for that
// shift (live = direct, closed = temporary closed edit) - banner
// shows and entries carry (admin). No extra work button/step.
function editAdminShift(n){ return openAdminWorkShift(n); }
// Admin row VIEW: same Close Counter layout below LIVE SHIFT, fully
// read-only with a VIEW ONLY banner. Never enters ADMIN WORKING,
// never saves; Close Temporary / close button / pencil are hidden or
// disabled in renderCash while ADMIN_VIEW is set. Unsaved draft
// values for that shift/user show read-only (overlay in renderCash).
async function viewAdminShift(n){
  n=Number(n);
  if(!isAdminLike()){ showToast('Admin only'); return; }
  const rec=shiftStartRec(n);
  if(!rec){ showToast(shiftStatusLine(n,null)); return; }
  captureCcDraft(); // keep any typed draft before the read-only overlay
  if(CASH_EDIT) cancelCashEdit();
  ADMIN_OPEN_FORM=null;
  ADMIN_WORK=null; EDIT_SHIFT_T=null; // VIEW / EDIT / OPEN are exclusive; EXIT VIEW returns to ADMIN DAY SHIFT
  ADMIN_VIEW={shift:n,startT:rec.t};
  await loadStaffConfig().catch(()=>{});
  goAdminWorkCounter();
  showToast('👁 VIEW ONLY - Shift '+n+' ('+(rec.name||'')+')');
}
// Opening counter change / petty edit inside ADMIN WORKING mode
// (same window): UPDATE OPENING saves immediately and stays in
// work mode; closed Shift 1 correction confirms Shift 2 effect and
// cascades, exactly like the old Admin opening edit.
let ADMIN_OPENING_BUSY=false;
async function saveAdminWorkOpening(confirmed){
  if(ADMIN_VIEW){ showToast('VIEW ONLY - opening cannot be updated'); return; }
  if(ADMIN_OPENING_BUSY||!ADMIN_WORK||!isAdminLike()) return;
  const aw=ADMIN_WORK;
  const name=(document.getElementById('ccOpenName')?.value||'').trim();
  const changeEl=document.getElementById('ccOpenChange'), givenEl=document.getElementById('ccOpenGiven');
  if(!name){ showToast('Enter opening name'); return; }
  if(!changeEl||changeEl.value.trim()===''||!(Number(changeEl.value)>=0)){ showToast('Enter opening counter change'); return; }
  if(!givenEl||givenEl.value.trim()===''||!(Number(givenEl.value)>=0)){ showToast('Enter opening given cash'); return; }
  const newChange=round2(Number(changeEl.value)), newGiven=round2(Number(givenEl.value));
  ADMIN_OPENING_BUSY=true;
  try{
    await loadCash();
    const rec=todayShiftStarts().find(r=>Number(r.t)===Number(aw.startT))||null;
    if(!rec){ showToast('Shift '+aw.shift+' not found'); return; }
    const oldGiven=Number(rec.givenCash||0);
    const oldChange=rec.counterChange!=null?Number(rec.counterChange):Number(CASH.openingChange||0);
    const deltaGiven=round2(newGiven-oldGiven), deltaChange=round2(newChange-oldChange);
    const deltaTotal=round2(deltaGiven+deltaChange);
    const closed=isShiftClosed(rec);
    if(carryMismatchPending()&&Number(rec.shift)===1&&closed&&!confirmed){
      // Pending mismatch: opening edit alone must not move Shift 2;
      // closing Shift 1 again re-asks YES/NO. Save opening only.
    }else if(!confirmed&&Number(rec.shift)===1&&closed&&shift2OpenRec()&&Math.abs(deltaTotal)>=0.005){
      confirmClosedShift1Correction([
        'Shift 1 opening old: Given <b>AED '+fmt(oldGiven)+'</b> + Change <b>AED '+fmt(oldChange)+'</b> = <b>AED '+fmt(oldGiven+oldChange)+'</b>',
        'New: Given <b>AED '+fmt(newGiven)+'</b> + Change <b>AED '+fmt(newChange)+'</b> = <b>AED '+fmt(newGiven+newChange)+'</b>'
      ],deltaGiven,async()=>{ await saveAdminWorkOpening(true); },deltaChange);
      return;
    }
    applyShiftOpening(rec,name,newChange,newGiven);
    ADMIN_WORK.userName=name;
    if(closed) cascadeLaterShift(rec.shift,deltaGiven,deltaChange);
    captureCcDraft(); // opening now saved; close figures stay draft-only
    await saveCash();
    showToast('✅ Shift '+rec.shift+' opening updated - Petty Main Cash AED '+fmt(newGiven)+' • Counter Change Carry Forward IN AED '+fmt(newChange));
  }finally{ ADMIN_OPENING_BUSY=false; }
}
function exitAdminWork(){
  if(!ADMIN_WORK) return;
  const aw=ADMIN_WORK;
  const note=aw.wasClosed
    ?'Entries you saved stay in Shift '+aw.shift+'. The shift stays CLOSED. Exit admin work?'
    :aw.wasNotOpen
    ?'Shift '+aw.shift+' ('+aw.userName+') is NOT closed yet. It stays ADMIN WORK open (staff cannot see it) and you can resume it from ADMIN > DAILY SALE AND PAYMENTS. Entries you saved stay. Exit admin work?'
    :'Shift '+aw.shift+' ('+aw.userName+') stays OPEN as a normal shift. Entries you saved stay. Exit admin work?';
  openEdit('EXIT ADMIN WORK - SHIFT '+aw.shift+' ('+aw.userName+')',
    [{key:'note',label:note,value:'',type:'text',readonly:true}],async()=>{
    ADMIN_WORK=null; ADMIN_ENTRY=null;
    if(CASH_EDIT) cancelCashEdit();
    if(aw.wasClosed) EDIT_SHIFT_T=null;
    clearCcDraft(true); // shift context ends: admin draft never carries on
    const cc=document.getElementById('closeCounterCard');
    if(cc){ delete cc.dataset.editFor; delete cc.dataset.prefilledFor; delete cc.dataset.adminWorkFor; }
    renderCash();
    showToast('Admin work exited - select SHIFT 1 / SHIFT 2 / ADMIN SHIFT');
  },'EXIT ADMIN WORK');
}
function paintAdminWorkBanners(){
  const awEl=document.getElementById('adminWorkBanner');
  if(awEl){
    validateAdminWork();
    const ctx=adminShiftContext();
    if(ctx){
      awEl.classList.remove('hidden');
      awEl.style.cssText=ctx.mode==='view'
        ?'background:#e2e8f0;color:#334155;border:1px solid #94a3b8'
        :'background:#fef3c7;color:#92400e;border:1px solid #f59e0b';
      const exitFn=ctx.mode==='view'?'exitAdminView()':ctx.mode==='openForm'?'cancelAdminOpenForm()':'exitAdminWork()';
      const exitLabel=ctx.mode==='view'?'EXIT VIEW':'EXIT ADMIN WORK';
      awEl.innerHTML='<div class="flex items-center gap-2 flex-wrap"><div class="flex-1 min-w-0 font-black text-[14px]">'
        +escHtml(adminShiftHeading(ctx))
        +(ctx.mode==='view'?' <span class="text-[10px] font-black align-middle">VIEW ONLY</span>':'')
        +'</div>'
        +(ctx.mode==='view'?'':'<button type="button" onclick="editShiftOpening()" class="shrink-0 px-3 py-2 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT SHIFT OPENING</button>')
        +'<button type="button" onclick="'+exitFn+'" class="shrink-0 px-3 py-2 rounded-full font-black text-[11px]" style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5">'+exitLabel+'</button></div>';
    } else if(adminDayShiftMode()&&ADMIN_ENTRY==='admin'){
      awEl.classList.remove('hidden');
      awEl.style.cssText='background:#e2e8f0;color:#334155;border:1px solid #94a3b8';
      awEl.innerHTML='<div class="flex items-center gap-2 flex-wrap"><div class="flex-1 min-w-0 font-black text-[14px]">ADMIN SHIFT</div>'
        +'<button type="button" onclick="exitToShiftPicker()" class="shrink-0 px-3 py-2 rounded-full font-black text-[11px]" style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5">EXIT ADMIN SHIFT</button></div>';
    } else { awEl.classList.add('hidden'); awEl.innerHTML=''; }
  }
  const cmEl=document.getElementById('carryMismatchBanner');
  if(cmEl){
    const m=(isAdminLike()&&!adminPickerMode())?carryMismatchPending():null;
    if(m){
      cmEl.classList.remove('hidden');
      cmEl.innerHTML='<div class="flex items-center gap-2"><div class="flex-1 min-w-0 font-black text-[12px]">⚠️ CARRYFORWARD MISMATCH PENDING - Shift 1 closing Total Cash AED '
        +fmt(Number(m.newChange||0)+Number(m.newGiven||0))+' vs Shift 2 opening Total Cash AED '
        +fmt(Number(m.oldChange||0)+Number(m.oldGiven||0))+' • Difference AED '+fmt(Math.abs(Number(m.diff||0)))
        +' '+(Number(m.diff||0)<0?'SHORT':'EXCESS')+' - Shift 2 opening not updated</div>'
        +'<button type="button" onclick="openAdminWorkShift(1)" class="shrink-0 px-4 py-2 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button></div>';
    } else { cmEl.classList.add('hidden'); cmEl.innerHTML=''; }
  }
}

function tempOut(){ return (CASH.tempPays||[]).filter(e=>!e.returned).reduce((a,e)=>a+Number(e.amount||0),0); }
function tempIn(){ return (CASH.tempLoans||[]).filter(e=>!e.repaid).reduce((a,e)=>a+Number(e.amount||0),0); }
// Give Loan party: Tea/Mobile Counter keep their name as-is; a named
// person is a Customer and displays as "Name (Customer)" everywhere.
// Stored name stays the raw entered name; party:'customer'|'tea'|'mobile'
// is stored on new entries, old entries without party infer from the name.
function loanPartyOf(e){
  // Stored party wins over the name: a Customer actually named
  // "Tea Counter" stays a Customer. Legacy party 'person'/'Person'
  // is a Customer. Tea/Mobile match case-insensitively.
  const p=String((e&&e.party)||'').trim().toLowerCase();
  if(p==='customer'||p==='person') return 'customer';
  if(p==='tea'||p==='tea counter') return 'tea';
  if(p==='mobile'||p==='mobile counter') return 'mobile';
  const n=String((e&&e.name)||'').trim().replace(/\s+/g,' ').toLowerCase();
  if(n==='tea counter') return 'tea';
  if(n==='mobile counter') return 'mobile';
  return n?'customer':'';
}
function loanPartyForName(name){ return loanPartyOf({name}); }
function displayCounterName(name){
  const n=String(name||'').trim().replace(/\s+/g,' ');
  if(/^tea counter$/i.test(n)) return 'Tea Counter';
  if(/^mobile counter$/i.test(n)) return 'Mobile Counter';
  return n;
}
function loanDisplayName(e){
  const n=String((e&&e.name)||'').trim().replace(/\s+/g,' ');
  const party=loanPartyOf(e);
  if(party==='tea') return 'Tea Counter';
  if(party==='mobile') return 'Mobile Counter';
  if(!n) return '';
  if(party==='customer'&&!/\(customer\)$/i.test(n)) return n+' (Customer)';
  return n;
}
// Give Back Loan return method: cash, or card on Magnetic/Network. A card
// return is already inside that machine's Z report card total entered at
// shift close - it is never added again as a bank entry or card sale.
function returnedMethodOf(e){ return e&&e.returnedMethod==='magnetic'?'magnetic':e&&e.returnedMethod==='network'?'network':'cash'; }
function returnedMethodLabel(m){
  const v=typeof m==='string'?m:returnedMethodOf(m);
  return v==='magnetic'?'Card - Magnetic (RAK Bank) (in Z report)':v==='network'?'Card - Network (Mashreq) (in Z report)':'Cash';
}
function returnedMethodSuffix(e){ return e&&e.returned?' \u2022 '+returnedMethodLabel(e):''; }
function cardLoanReturnsToday(){
  return (CASH.tempPays||[]).filter(e=>e.returned&&returnedMethodOf(e)!=='cash'&&Number(e.returnedT||0)>(CASH.dayStartT||0))
    .reduce((a,e)=>a+Number(e.amount||0),0);
}
// Give Back Loan by card done in ADMIN SHIFT: the card amount is
// already inside that machine's Z-report card total, and no user
// shift's Temp Credit subtracted this return, so Day Close must
// subtract it once from book main cash (drawer never received
// it) - Final Match then counts it once via Bank Received.
// A card return inside a user shift is already subtracted in
// that shift's Temp Credit and is never subtracted again here.
function adminCardLoanReturnsToday(){
  return (CASH.tempPays||[]).filter(e=>e.returned&&e.returnedAdminDayShift
    &&returnedMethodOf(e)!=='cash'&&Number(e.returnedT||0)>(CASH.dayStartT||0))
    .reduce((a,e)=>a+Number(e.amount||0),0);
}
// Part of the above NOT inside any entered Z-report card total:
// returned after the last shift close (or before any close is
// entered). That bank money is counted once in Final Match /
// bank received here; a return before a shift close is inside
// that close's Z total and is never added again.
function adminCardLoanReturnsNotInZ(channel){
  const closes=dayShifts();
  return (CASH.tempPays||[]).filter(e=>e.returned&&e.returnedAdminDayShift
    &&returnedMethodOf(e)!=='cash'&&(!channel||returnedMethodOf(e)===channel)
    &&Number(e.returnedT||0)>(CASH.dayStartT||0)
    &&!closes.some(d=>Number(d.t||0)>=Number(e.returnedT||0)))
    .reduce((a,e)=>a+Number(e.amount||0),0);
}
// Today's Admin Shift loan events, detailed (records + report +
// Close Day ADMIN SHIFT section). Partial repay/give-back show
// their own portion line; pending remainder stays in carry-forward.
function adminLoanEventLines(since,until,closes){
  since=since==null?(CASH.dayStartT||0):since;
  until=until==null?Infinity:until;
  closes=closes||dayShifts();
  const rows=[];
  (CASH.tempLoans||[]).forEach(e=>{
    if(e.adminDayShift&&Number(e.t||0)>since&&Number(e.t||0)<=until)
      rows.push({label:'Get Cash Loan - '+(displayCounterName(e.name)||'Get Cash Loan')+' (ADMIN DAY SHIFT)'+adminSuffix(e),amount:Number(e.amount||0),t:e.t});
    if(e.repaid&&e.repaidAdminDayShift&&Number(e.repaidT||0)>since&&Number(e.repaidT||0)<=until)
      rows.push({label:'Repay Cash Loan - '+(displayCounterName(e.name)||'Repay Cash Loan')+' (ADMIN DAY SHIFT)'+adminSuffix(e),amount:-Number(e.amount||0),t:e.repaidT});
  });
  (CASH.tempPays||[]).forEach(e=>{
    if(e.adminDayShift&&Number(e.t||0)>since&&Number(e.t||0)<=until)
      rows.push({label:'Give Loan - '+(loanDisplayName(e)||'Give Loan')+' (ADMIN DAY SHIFT)'+adminSuffix(e),amount:-Number(e.amount||0),t:e.t});
    if(e.returned&&e.returnedAdminDayShift&&Number(e.returnedT||0)>since&&Number(e.returnedT||0)<=until){
      const inZ=returnedMethodOf(e)==='cash'||closes.some(d=>Number(d.t||0)>=Number(e.returnedT||0));
      const methodSuffix=returnedMethodOf(e)==='cash'?' • Cash'
        :' • '+loanMethodLabel(returnedMethodOf(e))+(inZ?' (in Z report)':' (not in Z)');
      rows.push({label:'Give Back Loan - '+(loanDisplayName(e)||'Give Back Loan')+methodSuffix+' (ADMIN DAY SHIFT)'+adminSuffix(e),amount:Number(e.amount||0),t:e.returnedT});
    }
  });
  return rows.sort((a,b)=>a.t-b.t);
}
function cashMain(){ return dayOpeningInfo().main+incomeCashTotal()+incomeInvoiceTotal()+(CASH.counter||0)+(CASH.bankToMain||0)+tempIn()-tempOut()-cardLoanReturnsToday()-(CASH.expenses||[]).reduce((a,e)=>a+expCashEffectAmt(e),0); }

const SHOP_CAT='SHOP EXPENSE & PAYMENTS', MESS_CAT='MESS EXPENSE & PAYMENTS', STAFF_CAT='STAFF EXPENSE & PAYMENTS';
const CATEGORY_SUPPLIERS=[SHOP_CAT,MESS_CAT,STAFF_CAT];
// z169: supplier Display Rent / Promotion Support By Invoice is its
// own SUPPLIER PAYMENTS group - never CREDIT BILL PAYMENTS (that
// group is only an actual Credit Bill Payment selection). Old linked
// entries stored group:'CREDIT BILL PAYMENTS' are remapped on read
// in expenseGroup(), so no stored data rewrite is needed and the
// amount stays in Expense Total exactly once, offset by the paired
// Other Income (Invoice) in Final Match (net zero, no double count).
const SUPPLIER_PAYMENTS_GROUP='SUPPLIER PAYMENTS';
const EXP_GROUPS=['CASH PURCHASES','CREDIT BILL PAYMENTS',SUPPLIER_PAYMENTS_GROUP,SHOP_CAT,MESS_CAT,STAFF_CAT];
// Direct expenses buy stock (Cash/Credit); Shop/Mess/Staff are indirect.
// Labelling only: group totals, expense total and final match are unchanged.
function expenseGroupLabel(name){
  if(name===SUPPLIER_PAYMENTS_GROUP) return 'SUPPLIER PAYMENT (INVOICE)';
  return name+' ('+((name==='CASH PURCHASES'||name==='CREDIT BILL PAYMENTS')?'DIRECT EXPENSE':'INDIRECT EXPENSE')+')';
}
function supplierPaymentsTotal(R){
  const g=(R&&R.groups||[]).find(x=>x.name===SUPPLIER_PAYMENTS_GROUP);
  return g?Number(g.total||0):0;
}
// Supplier Master group (groupsJson NAME->DIRECT / INDIRECT:RENT|SALARY|
// UTILITY|MESS|MAINTENANCE): an INDIRECT supplier counts in the report
// INDIRECT total even when the entry sits in a direct group (Cash/Credit
// Purchases); Shop/Mess/Staff category entries (incl. TEAM ENVIRO via
// expenseAutoGroup) stay indirect as before. Grouping/list placement and
// every other total are unchanged; DIRECT+INDIRECT still = expense total.
function expenseIsIndirect(e){
  // Supplier Payment (Invoice) keeps its DIRECT classification
  // internally (direct+indirect = expense total), whatever the
  // supplier's Supplier Master group says; only its display group
  // changed (not Credit Bill, no DIRECT EXPENSE TOTAL line).
  if(e&&e.supplierSupportInvoice) return false;
  // Entry expenseClass (day-close ADD EXPENSES) wins over group/supplier rules.
  if(e&&e.expenseClass) return /^INDIRECT\b/.test(String(e.expenseClass).trim().toUpperCase());
  const g=expenseGroup(e);
  if(g===SHOP_CAT||g===MESS_CAT||g===STAFF_CAT) return true;
  return /^INDIRECT\b/.test(supplierExpenseGroup(e&&e.supplier));
}
function expenseDirectTotal(R){ return (R.groups||[]).reduce((a,g)=>a+((g.list&&g.list.length)?g.list.filter(e=>!expenseIsIndirect(e)).reduce((x,e)=>x+Number(e.amount||0),0):((g.name==='CASH PURCHASES'||g.name==='CREDIT BILL PAYMENTS'||g.name===SUPPLIER_PAYMENTS_GROUP)?Number(g.total||0):0)),0); }
function expenseIndirectTotal(R){ return (R.groups||[]).reduce((a,g)=>a+((g.list&&g.list.length)?g.list.filter(e=>expenseIsIndirect(e)).reduce((x,e)=>x+Number(e.amount||0),0):((g.name===SHOP_CAT||g.name===MESS_CAT||g.name===STAFF_CAT)?Number(g.total||0):0)),0); }
// Staff payments were previously entered as "ADVANCE SALARY" under the group
// "SALARY ADVANCES". Old entries keep their stored supplier/group untouched and
// are mapped to STAFF EXPENSE & PAYMENTS here, so they stay in the same group/report.
function isStaffPaymentName(name){
  const n=String(name||'').toUpperCase();
  return n.includes('STAFF PAYMENT')||n.includes('STAFF EXPENSE')||n.includes('ADVANCE SALARY')||n.includes('SALARY ADVANCE');
}
const FIXED_PAYMENT_SUPPLIERS=['Get Cash Loan','Repay Cash Loan','Give Loan','Give Back Loan'];
function normalizeSupplierName(name){
  const n=String(name||'').trim().replace(/\s+/g,' ');
  if(/^(STAFF (PAYMENTS?|EXPENSES?( & PAYMENTS?)?)|ADVANCE SALARY|SALARY ADVANCES?)$/i.test(n)) return STAFF_CAT;
  if(/^SHOP EXPEN[CS]ES?( & PAYMENTS?)?$/i.test(n)) return SHOP_CAT;
  if(/^MESS EXPEN[CS]ES?( & PAYMENTS?)?$/i.test(n)) return MESS_CAT;
  if(/^(TEMPORARY PAYMENTS?|GIVE LOAN)$/i.test(n)) return 'Give Loan';
  if(/^(TEMP(ORARY)? LOAN REPAY(MENT)?|TEMP LOAN REPAID|REPAY CASH LOAN)$/i.test(n)) return 'Repay Cash Loan';
  if(/^GET CASH LOAN$/i.test(n)) return 'Get Cash Loan';
  if(/^(GIVE BACK LOAN|RECEIVE PAYMENT)$/i.test(n)) return 'Give Back Loan';
  if(/^OTHER INCOME$/i.test(n)) return 'OTHER INCOME';
  if(/^FINE FAIR( \(AL SEER TRADING AGENCIES\))?$/i.test(n)) return 'FINE FAIR (AL SEER TRADING AGENCIES)';
  if(/^(NADA|AL UTHMAN AGRI\.PROD\.&PROC CO|AL OTHMAN AGRI\. PROD\. & PROC\. CO( \(NADA\))?)$/i.test(n)) return 'AL OTHMAN AGRI. PROD. & PROC. CO (NADA)';
  if(/^(HAYATHNA|HAYATNA|NATIONAL DAIRY LLC( \(HAYATNA\))?)$/i.test(n)) return 'NATIONAL DAIRY LLC (HAYATNA)';
  return n;
}
function isCategorySupplier(name){ return CATEGORY_SUPPLIERS.includes(normalizeSupplierName(name)); }
// Supplier suggestions/auto-add must never carry loan/customer names:
// APPAM CIRNER / APPAM CORNER (polluted custom supplier), any name
// matching a Give Loan Customer entry, and (for auto-add) the fixed
// loan names in any case. Canonical fixed loan names themselves stay
// searchable in Payments (searching "Loan" shows the four).
function supplierNameKey(name){
  return normalizeSupplierName(name).replace(/\s+/g,' ').trim().toUpperCase().replace(/\s*\(CUSTOMER\)$/,'');
}
function giveLoanCustomerNameKeys(){
  return new Set((CASH.tempPays||[]).filter(e=>loanPartyOf(e)==='customer'&&String(e.name||'').trim())
    .map(e=>supplierNameKey(e.name)));
}
function supplierSuggestionExcluded(name){
  if(FIXED_PAYMENT_SUPPLIERS.includes(normalizeSupplierName(name))) return false;
  const key=supplierNameKey(name);
  return key==='APPAM CIRNER'||key==='APPAM CORNER'||key==='WELLMART'||key==='SUPPLIER PAYMENT'||giveLoanCustomerNameKeys().has(key); // OTHER INCOME fixed entry stays searchable
}
function supplierAutoAddExcluded(name){
  if(FIXED_PAYMENT_SUPPLIERS.includes(normalizeSupplierName(name))) return true;
  const key=supplierNameKey(name);
  if(key==='WELLMART'||key==='SUPPLIER PAYMENT') return true;
  return supplierSuggestionExcluded(name);
}
function expenseGroup(e){
  if(e&&e.supplierSupportInvoice) return SUPPLIER_PAYMENTS_GROUP;
  // Alias on read: Shop Purchase is a Staff sub category (Salary /
  // Advance Salary / Shop Purchase). An older entry stored under
  // Shop counts once, in the Staff group; stored fields untouched.
  if(e&&(e.adminPayment||e.dayCloseExpense)&&(e.subcategory||e.subCategory)==='Shop Purchase') return STAFF_CAT;
  const auto=expenseAutoGroup(e.supplier);
  if(auto) return auto;
  if(e.group==='SALARY ADVANCES'||e.group==='STAFF PAYMENTS') return STAFF_CAT;
  if(e.group==='SHOP EXPENSES') return SHOP_CAT;
  if(e.group==='MESS EXPENSES') return MESS_CAT;
  if(e.group&&EXP_GROUPS.includes(e.group)) return e.group;
  if(e.staffName) return STAFF_CAT;
  return 'CASH PURCHASES';
}
function expenseAutoGroup(supplier){
  const n=String(supplier||'').toUpperCase();
  if(normalizeSupplierName(supplier)===MESS_CAT||n.includes('MESS')) return MESS_CAT;
  if(isStaffPaymentName(n)) return STAFF_CAT;
  if(n.includes('TEAM ENVIRO')) return SHOP_CAT;
  if(normalizeSupplierName(supplier)===SHOP_CAT||n.includes('SHOP EXP')) return SHOP_CAT;
  return '';
}
function expenseTitle(e){
  const sup=String(e.supplier||'').trim();
  if(!sup) return 'Expense';
  return normalizeSupplierName(sup);
}
function expenseLabel(e,incomes){
  if(e&&e.supplierSupportInvoice) return supplierPaymentLabel(e,incomes)+adminSuffix(e);
  if(e&&e.adminPayment) return adminPaymentTitle(e)+' (ADMIN DAY SHIFT, '+adminPaymentSourceLabel(e)+')'+(e.expenseClass?' ('+e.expenseClass+')':'')+adminSuffix(e);
  let t=expenseTitle(e);
  if(e.staffName) t+=' - '+e.staffName;
  if(e.payType) t+=' ('+e.payType+')';
  if(e.dayCloseExpense) t+=' (ADMIN DAY SHIFT)';
  if(e.remark) t+=' - '+e.remark;
  return t+adminSuffix(e);
}
// Staff members selectable for a staff payment: the staff added as users
// (DEFAULT_STAFF + STAFF_CONFIG from the staff-config doc, see allStaffNames).
// A name already saved on an entry is kept in the list even if that user was
// later removed, so editing an old entry never loses it.
function staffPaymentNames(current){
  const names=allStaffNames();
  const cur=String(current||'').trim();
  if(cur&&!names.some(n=>n.toLowerCase()===cur.toLowerCase())) names.push(cur);
  return names;
}
function refreshExpStaffOptions(){
  const sel=document.getElementById('expStaff'); if(!sel) return;
  const cur=sel.value;
  sel.innerHTML='<option value="">Select staff member</option>'+staffPaymentNames(cur).map(n=>`<option value="${escHtml(n)}">${escHtml(n)}</option>`).join('');
  sel.value=cur;
}
function updateExpStaffField(){
  const box=document.getElementById('expStaffBox'); if(!box) return;
  const supplier=document.getElementById('expSupplier')?.value||'';
  const show=normalizeSupplierName(supplier)===STAFF_CAT
    ||!!(CASH_EDIT&&CASH_EDIT.kind==='expense'&&CASH_EDIT.staffPay); // entered staff stays visible while editing
  const wasHidden=box.classList.contains('hidden');
  box.classList.toggle('hidden',!show);
  if(show){ refreshExpStaffOptions(); if(wasHidden) loadStaffConfig().then(refreshExpStaffOptions).catch(()=>{}); }
  else { const sel=document.getElementById('expStaff'); if(sel) sel.value=''; }
}
// Only Magnetic/Network exist. bankKey's fallback is the stored
// bankBalance field, used only to reverse historical legacy entries
// exactly; it is never shown and never part of the total.
function bankKey(a){ return a==='magnetic'?'bankMagBalance':a==='network'?'bankNetBalance':'bankBalance'; }
function bankLabel(a){ return a==='magnetic'?'Magnetic (RAK Bank)':a==='network'?'Network (Mashreq)':'Total Bank Balance'; }
function bankBal(a){ return a==='total'?bankTotal():Number(CASH[bankKey(a)]||0); }
function bankTotal(){ return bankBal('magnetic')+bankBal('network'); }
function updateBankBalanceTotal(){
  const mag=Number(document.getElementById('bankBalMagInput')?.value||0);
  const net=Number(document.getElementById('bankBalNetInput')?.value||0);
  const el=document.getElementById('otherBankTotal');
  if(el) el.textContent='Total Bank Balance AED '+fmt(mag+net);
}
// ===== OTHER INCOME / ADMIN PAYMENTS (z152, additive ledger fields) =====
// Bank field mapping (no balance loss, existing fields kept):
//   CASH.bankMagBalance = Magnetic (RAK Bank)
//   CASH.bankNetBalance = Network (Mashreq)
//   CASH.bankBalance    = legacy only, never shown / never in total.
// Other Income stays in CASH.incomes[] with additive fields
// {category,subcategory,supplier,supplierType,extra,remark,
//  method:'cash'|'bank'|'invoice',account:'magnetic'|'network'}.
// Old incomes have no method = cash. CASH.income = cash-method total
// only (counter). Bank income adds to the selected bank balance at
// entry; By Invoice income is paired with a linked supplier invoice
// payment in CASH.expenses[] {source:'invoice',counterAmount:0,
// supplierSupportInvoice:true,linkedIncomeT} so counter is unchanged
// and Final Match counts the pair once (net zero).
// Admin Payments (z155, ADMIN DAY SHIFT z160): ONE record in CASH.expenses[]
// {adminPayment:true,noShiftAdminPayment:true,dayCloseExpense:true,adminDayShift:true,
// source:'cash'|'bank'|'split',cashAmount,bankAmount,bankChannel,
// account (mirror),method:source,category,subcategory,supplier,
// staffName,payType,remark,expenseClass} - see adminCashAmt helpers.
// Old records stay readable: cash/dayclose in expenses[], bank in
// bankPayments[]; editing an old record rewrites it in the new shape.
const OTHER_INCOME_RENT_SUBS=['Etisalat Counter','Bed Space','Mobile Counter','Tea Shop'];
const ADMIN_RENT_SUBS=['Shop','Room'];
const ADMIN_STAFF_SUBS=['Salary','Advance Salary','Shop Purchase'];
function incomeMethod(e){ return e&&['bank','invoice'].includes(e.method)?e.method:'cash'; }
function incomeCashTotal(list){ return round2((list||CASH.incomes||[]).filter(e=>incomeMethod(e)==='cash').reduce((a,e)=>a+Number(e.amount||0),0)); }
function incomeInvoiceTotal(list){ return round2((list||CASH.incomes||[]).filter(e=>incomeMethod(e)==='invoice').reduce((a,e)=>a+Number(e.amount||0),0)); }
function incomeBankTotal(account,list){ return round2((list||CASH.incomes||[]).filter(e=>incomeMethod(e)==='bank'&&(!account||e.account===account)).reduce((a,e)=>a+Number(e.amount||0),0)); }
function incomeGrossTotal(list){ return round2((list||CASH.incomes||[]).reduce((a,e)=>a+Number(e.amount||0),0)); }
function incomeCategoryOf(e){
  if(e&&e.category) return e.category;
  return 'Other';
}
function incomeTitle(e){
  if(!e) return 'Other Income';
  if(e.category==='Supplier') return (e.supplier||'Supplier')+' - '+(e.supplierType==='Extra'?(e.extra||'Extra'):(e.supplierType||'Support'));
  if(e.category==='Rent') return 'Rent - '+(e.subcategory||'');
  if(e.category==='Mess Food') return 'Mess Food'+(e.remark?' - '+e.remark:'');
  if(e.category==='Other') return e.remark||e.from||'Other Income';
  return e.from||'Other Income';
}
function incomeCategoryLabel(e){
  const c=incomeCategoryOf(e);
  if(c==='Supplier') return 'Supplier - '+(e.supplierType==='Extra'?(e.extra||'Extra'):(e.supplierType||'Support'));
  if(c==='Rent') return 'Rent - '+(e.subcategory||'Other');
  return c;
}
function incomeMethodLabel(e){
  const m=incomeMethod(e);
  return m==='bank'?('Bank - '+bankLabel(e.account)):m==='invoice'?'By Invoice':'Cash (Counter)';
}
// z168 (Muhsin 2026-12-26): supplier Other Income detail line is
// "Other Income - Supplier - <Promotion Support|Display Rent|Extra>
// - <supplier> (Invoice|Cash|Bank - <account>)" - supplier and
// support type are dynamic, never hard-coded. The linked payment
// line is "Supplier Payment - <support type> - <supplier>
// (Invoice)" (not Other/Supplier Invoice Payment). Summary shows
// OTHER INCOME TOTAL only: no category (Supplier) or method
// (By Invoice/Cash/Bank) breakdown totals, which looked double.
function incomeDetailLabel(e){
  if(e&&e.category==='Supplier'){
    const type=e.supplierType==='Extra'?(e.extra||'Extra'):(e.supplierType||'Support');
    const m=incomeMethod(e);
    const method=m==='invoice'?'Invoice':m==='bank'?('Bank - '+bankLabel(e.account)):'Cash';
    return 'Other Income - Supplier - '+type+' - '+(e.supplier||'Supplier')+' ('+method+')';
  }
  return 'Other Income - '+incomeTitle(e)+' ('+incomeMethodLabel(e)+')';
}
// z170: the invoice-offset supplier payment is neither a Credit
// Bill nor a Cash Bill/purchase - its tag is exactly "Supplier
// Payment - Display Rent (Invoice)" / "Supplier Payment -
// Promotion Support (Invoice)", matching the linked Other Income
// category, in Transaction Details / Close Day / report / print /
// share. The detail line keeps the supplier name (z168 naming).
// Older linked entries without supportType/subcategory resolve the
// type (and supplier) from their linked income, so the label still
// matches the income category; stored data is not rewritten.
function supplierPaymentType(e,incomes){
  let type=(e&&(e.supportType||e.subcategory||e.supplierType))||'';
  if(!type&&e&&e.linkedIncomeT!=null){
    const inc=(incomes||CASH.incomes||[]).find(x=>Number(x.t)===Number(e.linkedIncomeT));
    if(inc) type=inc.supplierType||'';
  }
  const key=String(type).trim().toLowerCase();
  if(key==='display rent') return 'Display Rent';
  if(key==='promotion support') return 'Promotion Support';
  return String(type).trim()||'Support';
}
function supplierPaymentTag(e,incomes){
  return 'Supplier Payment - '+supplierPaymentType(e,incomes)+' (Invoice)';
}
function supplierPaymentLabel(e,incomes){
  let supplier=(e&&e.supplier)||'';
  if(!supplier&&e&&e.linkedIncomeT!=null){
    const inc=(incomes||CASH.incomes||[]).find(x=>Number(x.t)===Number(e.linkedIncomeT));
    if(inc) supplier=inc.supplier||'';
  }
  return 'Supplier Payment - '+supplierPaymentType(e,incomes)+' - '+(supplier||'Supplier')+' (Invoice)';
}
function isAdminPaymentExpense(e){ return !!(e&&(e.adminPayment||e.dayCloseExpense)); }
function isAdminPaymentBank(e){ return !!(e&&e.adminPayment); }
function adminCategoryOf(e){
  // Alias on read: older Shop Purchase entries stored under Shop
  // display/count as Staff - Shop Purchase, exactly once.
  if(e&&(e.subcategory||e.subCategory)==='Shop Purchase') return 'Staff';
  if(e&&e.category) return e.category;
  const sup=normalizeSupplierName(e&&e.supplier||'');
  if(sup===MESS_CAT) return 'Mess';
  if(sup===STAFF_CAT||(e&&e.staffName)) return 'Staff';
  if(sup===SHOP_CAT) return 'Shop';
  return 'Supplier';
}
function adminSubcategoryOf(e){
  if(e&&(e.subcategory||e.subCategory)) return e.subcategory||e.subCategory;
  const c=adminCategoryOf(e);
  if(c==='Staff') return 'Advance Salary';
  return '';
}
function adminPaymentTitle(e){
  if(!e) return 'Admin Payment';
  const c=adminCategoryOf(e), sub=adminSubcategoryOf(e);
  if(c==='Supplier') return e.supplier||e.name||'Supplier';
  if(c==='Rent') return 'Rent - '+(sub||'');
  if(c==='Staff') return 'Staff - '+(sub||'Salary')+(e.staffName?' - '+e.staffName:'');
  if(c==='Shop') return sub?'Shop - '+sub:'Shop'+(e.remark?' - '+e.remark:'');
  if(c==='Mess') return 'Mess'+(e.remark?' - '+e.remark:'');
  return e.name||e.supplier||'Admin Payment';
}
function adminCategoryLabel(e){
  const c=adminCategoryOf(e), sub=adminSubcategoryOf(e);
  return sub?c+' - '+sub:c;
}
function adminPaymentMethod(e){ return e&&['bank','split'].includes(e.method)?e.method:'cash'; }
// ADMIN DAY SHIFT ADMIN PAYMENT (z155/z160) - one record in expenses[]:
// {adminPayment:true, noShiftAdminPayment:true, dayCloseExpense:true, adminDayShift:true,
//  source:'cash'|'bank'|'split', cashAmount, bankAmount,
//  bankChannel:'magnetic'|'network' (bankAmount>0; account mirrors it),
//  method:source, amount:cashAmount+bankAmount, counterAmount:0,
//  category, subcategory, supplier, staffName, payType, remark,
//  expenseClass, group, t, by, adminEntry:true} - NO shift/shiftStartT.
// Same record for PAYMENTS tab form + Day Close shortcut; user shift tally is
// unaffected (dayCloseExpense excludes it from shiftCalc payments).
// Cash part deducts Day Close expected cash; bank part deducts the
// selected bank. Old records: cash/dayclose in expenses[] (cashAmount
// absent = full amount cash), bank in bankPayments[] (full bank).
function adminCashAmt(e){
  if(!e) return 0;
  if(e.cashAmount!=null) return round2(Number(e.cashAmount||0));
  return e.method==='bank'?0:round2(Number(e.amount||0));
}
function adminBankAmt(e){
  if(!e) return 0;
  if(e.bankAmount!=null) return round2(Number(e.bankAmount||0));
  return e.method==='bank'?round2(Number(e.amount||0)):0;
}
function adminBankChannel(e){ const c=e&&(e.bankChannel||e.account); return ['magnetic','network'].includes(c)?c:''; }
function adminSourceOf(e){
  if(e&&['cash','bank','split'].includes(e.source)) return e.source;
  const c=adminCashAmt(e), b=adminBankAmt(e);
  return c>0&&b>0?'split':b>0?'bank':'cash';
}
function adminPaymentSourceLabel(e){
  const c=adminCashAmt(e), b=adminBankAmt(e), total=round2(Number(e&&e.amount||0));
  const bankTxt='Bank '+bankLabel(adminBankChannel(e))+' AED '+fmt(b);
  if(c>0&&b>0) return 'Cash AED '+fmt(c)+' + '+bankTxt+' = AED '+fmt(total);
  if(b>0) return bankTxt;
  return 'Cash AED '+fmt(c||total);
}
// Cash-effect of an expense record: bank part of a split/bank admin
// payment never leaves drawer cash, so Final Match / expected cash
// count cashAmount only (full amount stays in expense classification).
function expCashEffectAmt(e){
  if(e&&e.cashAmount!=null) return round2(Number(e.cashAmount||0));
  return round2(Number(e&&e.amount||0));
}
// [admin-split-validate] pure validation (code-tested in node)
function validateAdminPaymentSplit(o){
  const amount=Math.round(Number(o.amount||0)*100)/100;
  const source=o.source;
  if(!['cash','bank','split'].includes(source)) return {ok:false,error:'Select Cash / Bank / Cash + Bank Split'};
  if(!(amount>0)) return {ok:false,error:'Enter amount'};
  let cashAmount=source==='cash'?amount:source==='bank'?0:Math.round(Number(o.cashAmount||0)*100)/100;
  let bankAmount=source==='bank'?amount:source==='cash'?0:Math.round(Number(o.bankAmount||0)*100)/100;
  if(source==='split'){
    if(!(cashAmount>0)||!(bankAmount>0)) return {ok:false,error:'Split: enter both Cash amount and Bank amount (both above 0)'};
    if(Math.abs(cashAmount+bankAmount-amount)>=0.005)
      return {ok:false,error:'Split total must equal payment amount: Cash AED '+cashAmount.toFixed(2)+' + Bank AED '+bankAmount.toFixed(2)+' = AED '+(cashAmount+bankAmount).toFixed(2)+', payment is AED '+amount.toFixed(2)};
  }
  const bankChannel=bankAmount>0?o.bankChannel:'';
  if(bankAmount>0&&!['magnetic','network'].includes(bankChannel))
    return {ok:false,error:'Select bank account - Magnetic (RAK Bank) / Network (Mashreq)'};
  const availableCash=o.availableCash==null?null:Math.round(Number(o.availableCash)*100)/100;
  if(availableCash!=null&&cashAmount>availableCash+0.005)
    return {ok:false,error:'Cash part AED '+cashAmount.toFixed(2)+' is above available main cash (excl. counter change) AED '+availableCash.toFixed(2)+'. Counter change is separate and cannot be used. Change source to Bank, or reduce Cash part and increase Bank part (split).'};
  const bankBalance=o.bankBalance==null?null:Math.round(Number(o.bankBalance)*100)/100;
  if(bankBalance!=null&&bankAmount>bankBalance+0.005)
    return {ok:false,error:'Not enough bank balance for bank part AED '+bankAmount.toFixed(2)};
  return {ok:true,source,amount,cashAmount,bankAmount,bankChannel};
}
// [/admin-split-validate]
// Available MAIN cash for an Admin Day Shift payment: book expected
// main cash now (cashOffice excludes counter change), plus the cash
// part of the entry being edited (restored). Change never counts.
function availableClosingCash(oldEntry){
  return round2(pettyReport().cashOffice+(oldEntry?adminCashAmt(oldEntry):0));
}
function adminPaymentEntries(){
  const cash=(CASH.expenses||[]).map((e,i)=>({...e,_idx:i,_kind:adminSourceOf(e),_list:'expenses'})).filter(isAdminPaymentExpense);
  const lastCloseT=(!CASH.dayOpen&&(CASH.days||[]).length)?Number(CASH.days[CASH.days.length-1].t||0):0;
  const bank=(CASH.bankPayments||[]).map((e,i)=>({...e,_idx:i,_kind:'bank',_list:'bank'})).filter(e=>isAdminPaymentBank(e)&&Number(e.t||0)>Math.max(Number(CASH.dayStartT||0),lastCloseT));
  return [...cash,...bank].sort((a,b)=>Number(b.t||0)-Number(a.t||0));
}
function categoryTotals(list,labelFn){
  const map=new Map();
  (list||[]).forEach(e=>{ const k=labelFn(e); map.set(k,round2((map.get(k)||0)+Number(e.amount||0))); });
  return [...map.entries()].map(([label,total])=>({label,total}));
}
// Admin-only payment options: these belong to ADMIN SHIFT
// (Admin Payments categories Rent/Supplier/Shop/Mess/Staff, subs
// Salary/Advance Salary/Shop Purchase, and suppliers grouped
// INDIRECT:RENT/SALARY/UTILITY/MESS/MAINTENANCE in Supplier
// Master, e.g. Mess Maintenance). They must never appear in a
// user shift's Payments search - not for the cashier, and not
// when admin VIEW/EDIT/OPENs that user shift (exact user rights).
// Direct suppliers, the four loans and (only with Other-tab
// rights) OTHER INCOME stay in the user shift.
function adminOnlyPaymentName(name){
  const n=normalizeSupplierName(name||'');
  if(!n||FIXED_PAYMENT_SUPPLIERS.includes(n)) return false;
  if(isCategorySupplier(n)) return false; // SHOP/MESS/STAFF categories stay user-shift options (Android parity)
  if(/^INDIRECT\b/.test(supplierExpenseGroup(n))) return true;
  if(expenseAutoGroup(n)) return true; // Mess/Staff/Shop names, TEAM ENVIRO
  return /\b(MAINTENANCE|SALARY|RENT|UTILITY|UTILITIES)\b/i.test(n);
}
function supplierListForPicker(forAdmin){
  const seen=new Set();
  return [...SUPPLIERS,...(CASH.customSuppliers||[])].map(normalizeSupplierName).filter(n=>n)
    .filter(n=>{ const k=n.toUpperCase(); if(seen.has(k)) return false; seen.add(k); return true; })
    .filter(n=>!FIXED_PAYMENT_SUPPLIERS.includes(n)&&!isCategorySupplier(n)&&!supplierSuggestionExcluded(n)&&!/loan/i.test(n)&&n!=='OTHER INCOME'
      &&(forAdmin||!adminOnlyPaymentName(n)));
}
function supplierPickerHtml(inputId,ddId,pickFn,opts){
  opts=opts||{};
  const q=(document.getElementById(inputId)?.value||'').trim().toLowerCase();
  const dd=document.getElementById(ddId); if(!dd) return;
  if(!q){ dd.classList.add('hidden'); return; }
  const words=q.split(/\s+/);
  const pool=[...(opts.includeLoans?FIXED_PAYMENT_SUPPLIERS:[]),...supplierListForPicker(opts.forAdmin)];
  const hits=pool.filter(n=>words.every(w=>n.toLowerCase().includes(w))).slice(0,30);
  dd.innerHTML=hits.length?hits.map(n=>`<button type="button" onmousedown="${pickFn}(this.dataset.n)" data-n="${escHtml(n)}" class="w-full text-left px-3 py-2.5 text-sm font-bold border-b border-slate-700 last:border-0">${escHtml(n)}</button>`).join('')
    :'<div class="px-3 py-2.5 text-sm text-slate-400">No supplier found</div>';
  dd.classList.remove('hidden');
}
function openOtherShortcut(panel){
  if(panel==='adminpay'){ openAdminDayPayments(); return; } // same Payments-tab form, no duplicate path
  if(panel==='income'&&!cashTabAllowed('income')){ showToast('OTHER INCOME is not available for this shift/user'); return; }
  if(panel==='income'&&CASH_TAB==='close') captureCloseDayReturn('income');
  if(panel==='income'&&CASH_EDIT) cancelCashEdit();
  setCashTab('income');
  setOtherPanel(panel);
  paintCloseDayReturnUI();
  const el=document.getElementById('otherPanel-'+panel);
  if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
}

function shiftName(n){ return 'Shift '+n; }
function paymentsLabel(n){ return 'Payments ('+shiftName(n)+')'; }
function cashToCounterLabel(n){ return 'Less: Given Cash for Petty ('+shiftName(n)+')'; }

function businessDayT(){ return (CASH.dayOpen&&CASH.dayStartT)?Number(CASH.dayStartT):Date.now(); }
function fmtDayDate(t){ return new Date(t).toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}); }
function fmtDayTime(t){ return new Date(t).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}); }
// Business date: stored at DAY OPEN (CASH.businessDate, yyyy-mm-dd).
// Default: opened at/after 6:00 PM counts as the NEXT calendar day
// (e.g. opened 24 Dec 9:36 PM -> business date 25/12/2026), otherwise
// the same day. Editable in the DAY OPEN popup; stays until day close.
function isoDateLocal(d){ const z=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()); }
function defaultBusinessDate(t){ const d=new Date(t||Date.now()); if(d.getHours()>=18) d.setDate(d.getDate()+1); return isoDateLocal(d); }
function validBusinessDate(v){ if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v||''))) return false; const d=new Date(v+'T12:00:00'); return !isNaN(d)&&isoDateLocal(d)===v; }
function businessDateStr(){
  if(validBusinessDate(CASH.businessDate)) return CASH.businessDate;
  if(CASH.dayOpen){
    // Existing open day without the field: derive from the earliest
    // opening time (day open / first shift start / shift close start).
    const cand=[Number(CASH.dayStartT||0),
      ...(CASH.shiftStarts||[]).map(r=>Number(r.t||0)),
      ...(CASH.counterCloses||[]).map(r=>Number(r.shiftStartT||0))].filter(t=>t>0);
    if(cand.length) return defaultBusinessDate(Math.min(...cand));
  }
  return defaultBusinessDate(Date.now());
}
function fmtBusinessDate(v){
  const d=new Date((validBusinessDate(v)?v:businessDateStr())+'T12:00:00');
  const z=n=>String(n).padStart(2,'0');
  return z(d.getDate())+'/'+z(d.getMonth()+1)+'/'+d.getFullYear()+' '
    +d.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase();
}
function businessDateLineText(){ return 'BUSINESS DATE ('+fmtBusinessDate()+')'; }
function businessDayLine(){ return '📅 '+businessDateLineText(); }
function updateCashDateTime(){ const b=document.getElementById('businessDayLine'); if(b) b.textContent=businessDayLine(); const hd=document.getElementById('businessDateLine'); if(hd) hd.textContent=businessDateLineText(); const db=document.getElementById('dayOpenBtn'); const dw=document.getElementById('dayOpenTopWrap'); if(dw) dw.classList.toggle('hidden',!CASH.dayOpen); if(db){ db.textContent='✅ DAY OPENED • '+businessDateLineText(); db.style.background='#e0f2fe'; db.style.color='#155e86'; db.style.border='1px solid #7cc4ee'; } const cb=document.getElementById('counterDayOpenBtn'); if(cb) cb.textContent='▶ DAY OPEN • BUSINESS DATE ('+fmtBusinessDate(defaultBusinessDate(Date.now()))+')'; }
setInterval(updateCashDateTime,1000);
// Day opening (Muhsin, 2026-12-26): each shift's admin/day opening
// is its givenCash EXCLUDING carry-forward-in from Shift 1, so the
// carry is never counted twice. Starting day example: Faroon
// Shift 1 given 800, Sruthi Shift 2 given 3526 = admin opening
// 3300 + Faroon closing main 226 carry forward, counter change
// 300 separate -> opening main 4100, total 4400. Normal carryover
// day: Shift 1 given = yesterday physical, Shift 2 given = Shift 1
// closing main, so Shift 2 admin opening is 0 (plus any extra admin
// cash added at Shift 2 open) and opening main stays Shift 1 given.
function dayOpeningInfo(){
  const seen={}, starts=[];
  todayShiftStarts().slice().sort((a,b)=>Number(a.shift)-Number(b.shift)||a.t-b.t)
    .forEach(r=>{ const n=Number(r.shift); if(!seen[n]){seen[n]=1;starts.push(r);} });
  const change=Number(CASH.openingChange||0);
  if(!starts.length){
    const amt=Number(CASH.petty||0);
    return {lines:[{label:'Opening Petty / Main Cash',name:'',shift:0,given:amt,carry:0,amount:amt}],main:amt,change};
  }
  const close1=dayShifts().find(d=>Number(d.shift)===1);
  const carry1=close1?closeMainCash(close1,CASH.openingChange):0;
  const lines=starts.map(r=>{
    const given=Number(r.givenCash||0);
    const carry=(Number(r.shift)===2&&close1)?round2(carry1):0;
    return {label:String(r.name||('Shift '+r.shift)).toUpperCase(),name:r.name||'',
      shift:Number(r.shift),given,carry,amount:round2(given-carry)};
  });
  return {lines,main:round2(lines.reduce((a,x)=>a+x.amount,0)),change};
}
// Per-shift Close Day / report detail lines (z167 attribution):
// Other Income, supplier By-Invoice payment, bank payments and Get
// Cash Loan entered in that user shift show in that shift section
// (signed), never in ADMIN SHIFT. Admin Day Shift entries are
// excluded here by entryShiftNo/isAdminShiftEntry.
function shiftIncomeDetails(ctx){
  if(!ctx||ctx.shift==null) return [];
  return (CASH.incomes||[]).filter(e=>entryShiftNo(e)===Number(ctx.shift)&&inShiftCtx(e,e.t,ctx))
    .map(e=>({label:incomeDetailLabel(e)+adminSuffix(e),amount:Number(e.amount||0),t:e.t}))
    .sort((a,b)=>a.t-b.t);
}
function shiftInvoiceDetails(ctx){
  if(!ctx||ctx.shift==null) return [];
  return (CASH.expenses||[]).filter(e=>e.supplierSupportInvoice&&entryShiftNo(e)===Number(ctx.shift)&&inShiftCtx(e,e.t,ctx))
    .map(e=>({label:supplierPaymentLabel(e)+adminSuffix(e),amount:-Number(e.amount||0),t:e.t}))
    .sort((a,b)=>a.t-b.t);
}
function shiftBankPayDetails(ctx){
  if(!ctx||ctx.shift==null) return [];
  return (CASH.bankPayments||[]).filter(e=>!e.adminPayment&&entryShiftNo(e)===Number(ctx.shift)&&inShiftCtx(e,e.t,ctx))
    .map(e=>({label:(e.name||'Bank payment')+' - Bank Payment ('+bankLabel(e.account)+')'+adminSuffix(e),amount:-Number(e.amount||0),t:e.t}))
    .sort((a,b)=>a.t-b.t);
}
function shiftGetLoanDetails(ctx){
  if(!ctx||ctx.shift==null) return [];
  return (CASH.tempLoans||[]).filter(e=>!e.adminDayShift&&inShiftCtx(e,e.t,ctx))
    .map(e=>({label:'Get Cash Loan - '+(displayCounterName(e.name)||'Get Cash Loan')+adminSuffix(e),amount:Number(e.amount||0),t:e.t}))
    .sort((a,b)=>a.t-b.t);
}
// [prev-day-repay-adjustment] Repaying today a Get Cash Loan taken
// before today: the borrowed cash was inside opening physical
// cash, the repay cash has left the drawer, and pending Loan To
// Give no longer carries it - so expected Main Cash must come
// down by the repaid amount once (Final Match adds it back as
// its own line, net zero, never double-counted). Partial repay
// portions keep the original loan t, so they count here too;
// the unpaid remainder stays pending and carries forward again.
function prevDayRepayAdjustment(tempLoans,dayStartT){
  return Math.round((tempLoans||[]).filter(e=>e&&e.repaid
    &&Number(e.repaidT||0)>Number(dayStartT||0)
    &&Number(e.t||0)<=Number(dayStartT||0))
    .reduce((a,e)=>a+Number(e.amount||0),0)*100)/100;
}
// [/prev-day-repay-adjustment]
function pettyReport(){
  const shifts=dayShifts();
  let since=CASH.dayStartT||0; const shiftRows=[]; let shiftTotals=0;
  shifts.forEach((d,i)=>{
    const unified=d.cashGiven!=null; // presence of cashGiven = unified close
    const ctx=ctxForClose(d,i,since);
    const calc=unified?shiftCalc(ctx):null;
    // Old shifts keep their stored add-back/total exactly.
    const payments=calc?calc.payments:Number(d.toPetty||0);
    const tempCredit=calc?calc.tempCredit:0;
    const cashToCounter=calc?calc.cashToCounter:0;
    const tempLoan=calc?calc.tempLoan:0;
    const addback=calc?calc.addback:Number(d.toPetty||0);
    const given=calc?calc.given:0;
    // Main cash only: old drawer closes derive main = cash - change
    // (stored diff preserved); new closes cash is already main.
    const mainCash=closeMainCash(d,CASH.openingChange);
    const cashTotal=addback-given+mainCash;
    const total=legacyChangeTerm(d,closeChangeOf(d,CASH.openingChange))
      +Number(d.cash||0)+Number(d.card||0)+payments+tempCredit-cashToCounter-tempLoan;
    const openRecForClose=todayShiftStarts().find(r=>d.shiftStartT&&Number(r.t)===Number(d.shiftStartT))
      ||todayShiftStarts().find(r=>Number(r.shift)===Number(d.shift||i+1))||null;
    shiftRows.push({n:d.shift?Number(d.shift):i+1,running:false,unified,ctx,payments,tempCredit,cashToCounter,tempLoan,addback,given,cashTotal,
      openingCounterChange:openRecForClose&&openRecForClose.counterChange!=null?Number(openRecForClose.counterChange):closeChangeOf(d,CASH.openingChange),
      openingGiven:openRecForClose?Number(openRecForClose.givenCash||0):null,
      details:unified?paymentDetailsForCtx(ctx):(d.paymentDetails||[]),
      incomeDetails:shiftIncomeDetails(ctx),invoiceDetails:shiftInvoiceDetails(ctx),
      bankPayDetails:shiftBankPayDetails(ctx),getLoanDetails:shiftGetLoanDetails(ctx),
      tempDetails:unified?tempCreditDetailsForCtx(ctx):(d.tempCreditDetails||[]),
      cashier:d.cashier||d.shiftName||'',closedBy:d.closedBy||'',drawerChangeMinus:!!d.drawerChangeMinus,
      mainCashOnly:isMainCashOnlyClose(d),change:closeChangeOf(d,CASH.openingChange),
      closing:mainCash,closingMainCash:mainCash,mainCashForNextShift:mainCash,
      counterChangeCarryForward:closeChangeOf(d,CASH.openingChange),
      totalCash:closeTotalCash(d,CASH.openingChange),
      expectedMainCash:d.expectedMainCash!=null?Number(d.expectedMainCash):round2(mainCash-(total-Number(d.system||0))),
      total,cardMag:Number(d.cardMag||0),cardNet:Number(d.cardNet||0),card:Number(d.card||0),
      system:Number(d.system||0),status:d.status||''});
    shiftTotals+=cashTotal; since=d.t; });
  // Running/paused shifts, named by their real shift numbers (not
  // closes+1). EVERY open shift gets a row regardless of the
  // viewer's context (ADMIN SHIFT / picker / VIEW / EDIT / OPEN /
  // staff): the active counter, a paused (temporary closed) shift
  // beside it, and - for admin only - a temporary adminWork open
  // even when admin is not currently working in it. Staff never
  // see a temporary admin open. Previously only the first
  // active-or-paused shift plus the shift admin was working in
  // (ADMIN_WORK) got a row, so e.g. Shift 1 LIVE vanished from
  // Close Day in ADMIN SHIFT mode and its tally came and went
  // with the admin context.
  const runningRecs=[];
  if(CASH.dayOpen) todayShiftStarts().forEach(rec=>{
    const n=Number(rec.shift);
    if(n!==1&&n!==2) return;
    if(isShiftClosed(rec)) return;
    if(rec.adminWork&&!isAdminLike()) return; // temporary open: admin only
    if(runningRecs.some(r=>Number(r.shift)===n)) return; // one row per shift
    runningRecs.push(rec);
  });
  if(runningRecs.length){
    runningRecs.forEach(rec=>{
      const ctx=ctxForRec(rec,null), calc=shiftCalc(ctx);
      const live=windowAddback(null,null,false,ctx);
      // Open/LIVE (or paused/admin-work) shift always gets a
      // report row, even when its entries net to 0 (e.g. By
      // Invoice income +100 / supplier payment -100): section
      // visibility follows shift open/closed, not entry total.
      {
        shiftRows.push({n:Number(rec.shift),running:true,paused:!!rec.paused,unified:true,ctx,
          payments:calc.payments,tempCredit:calc.tempCredit,cashToCounter:calc.cashToCounter,tempLoan:calc.tempLoan,
          addback:calc.addback,given:calc.given,details:paymentDetailsForCtx(ctx),tempDetails:tempCreditDetailsForCtx(ctx),
          incomeDetails:shiftIncomeDetails(ctx),invoiceDetails:shiftInvoiceDetails(ctx),
          bankPayDetails:shiftBankPayDetails(ctx),getLoanDetails:shiftGetLoanDetails(ctx),cashier:rec.name||'',openingCounterChange:rec.counterChange!=null?Number(rec.counterChange):finalChange(),
          change:rec.counterChange!=null?Number(rec.counterChange):finalChange(),closing:0,closingMainCash:0,mainCashForNextShift:0,counterChangeCarryForward:rec.counterChange!=null?Number(rec.counterChange):finalChange(),totalCash:rec.counterChange!=null?Number(rec.counterChange):finalChange(),total:live,cashTotal:live,cardMag:0,cardNet:0,card:0,system:0,
          status:rec.adminWork?'ADMIN WORK':(rec.paused?'LIVE (TEMPORARY CLOSED)':'LIVE')});
        shiftTotals+=live;
      }
    });
  } else if(CASH.dayOpen){
    const liveAddback=windowAddback(since,null,false);
    if(liveAddback!==0){
      const freeN=[1,2].find(n=>!shifts.some(d=>Number(d.shift)===n))||shifts.length+1;
      shiftRows.push({n:freeN,running:true,unified:false,payments:liveAddback,tempCredit:0,cashToCounter:0,tempLoan:0,
        addback:liveAddback,given:0,details:[],tempDetails:[],cashier:'',change:finalChange(),closing:0,closingMainCash:0,mainCashForNextShift:0,counterChangeCarryForward:finalChange(),totalCash:finalChange(),total:liveAddback,cashTotal:liveAddback,
        cardMag:0,cardNet:0,card:0,system:0,status:'LIVE'});
      shiftTotals+=liveAddback;
    }
  }
  const sh=k=>shifts.reduce((a,d)=>a+Number(d[k]||0),0);
  const groups=EXP_GROUPS.map(g=>{ const list=(CASH.expenses||[]).filter(e=>expenseGroup(e)===g);
    return {name:g,list,total:list.reduce((a,e)=>a+Number(e.amount||0),0)}; });
  const totalExp=groups.reduce((a,g)=>a+g.total,0);
  // Cash-effect expenses: bank part of split/bank admin payments is
  // in classification totals above, never in drawer/Final Match cash.
  const totalExpCash=round2((CASH.expenses||[]).reduce((a,e)=>a+expCashEffectAmt(e),0));
  const opening=dayOpeningInfo();
  const grand=opening.main+shiftTotals;
  const incomeCash=incomeCashTotal(), incomeInvoice=incomeInvoiceTotal(), incomeBank=incomeBankTotal(), incomeGross=incomeGrossTotal();
  const admIncomes=adminShiftIncomes();
  const incomeAdminCash=incomeCashTotal(admIncomes), incomeAdminInvoice=incomeInvoiceTotal(admIncomes),
    incomeAdminBank=incomeBankTotal(null,admIncomes), incomeAdminGross=incomeGrossTotal(admIncomes);
  const income=round2(incomeCash+incomeInvoice); // cash + By Invoice only: Final Match / Cash in Hand once; bank income is in bank balance
  const bankToMain=CASH.bankToMain||0, tempCR=tempIn(), tempDB=tempOut();
  const bankToMainDayClose=bankMainDayCloseTotal(); // included in bankToMain once, shown separately
  const adminEntries=adminPaymentEntries();
  const adminCashTotal=round2(adminEntries.reduce((a,e)=>a+adminCashAmt(e),0));
  const adminBankTotal=round2(adminEntries.reduce((a,e)=>a+adminBankAmt(e),0));
  const change=finalChange();
  const cardLoanReturn=cardLoanReturnsToday();
  // Card Give Back Loan is NOT subtracted again here: closing cash does
  // not contain it and tempCredit already subtracts every return (cash
  // and card), so cashOffice is drawer cash only. Subtracting it again
  // would double-count (sample: give 100, card return 100, closing cash
  // 900, Z card 100, system 1000 -> cashOffice 900, Final Match 1000).
  // Cross-day Give Back: the return is subtracted in a closed shift's
  // Temp Credit, but its Give was not added in today's Temp Credit
  // (given before today), so drawer Cash in Hand / the physical-cash
  // gate understated by the return (cash: returned cash is in the
  // drawer; card: drawer cash never left today, the card amount sits
  // in the Z total). Add those returns back for Cash in Hand only:
  // shift totals, Final Match, bank and Z figures do not move (Final
  // Match / Cash Summary show the add-back as its own line so the
  // lines still net to the same totals).
  const unifiedCtxs=shiftRows.filter(x=>x.unified&&x.ctx).map(x=>x.ctx);
  const closedCtxs=shiftRows.filter(x=>!x.running&&x.unified&&x.ctx).map(x=>x.ctx);
  const runningCtxs=shiftRows.filter(x=>x.running&&x.unified&&x.ctx).map(x=>x.ctx);
  const crossDayReturns=(CASH.tempPays||[])
    .filter(e=>e.returned&&Number(e.returnedT||0)>(CASH.dayStartT||0)
      &&!unifiedCtxs.some(ctx=>inShiftCtx(e,e.t,ctx))
      &&(Number(e.t||0)<=(CASH.dayStartT||0)||unifiedCtxs.some(ctx=>inShiftCtx(e,e.returnedT,ctx,'return'))));
  // A card return in a still-running shift is not in the drawer and
  // not yet in any Z total, so it joins Cash in Hand only once that
  // shift closes; a cash return is in the drawer straight away.
  const crossDayCardReturnRunning=crossDayReturns
    .filter(e=>returnedMethodOf(e)!=='cash'
      &&runningCtxs.some(ctx=>inShiftCtx(e,e.returnedT,ctx,'return'))
      &&!closedCtxs.some(ctx=>inShiftCtx(e,e.returnedT,ctx,'return')))
    .reduce((a,e)=>a+Number(e.amount||0),0);
  const crossDayReturnAddback=crossDayReturns.reduce((a,e)=>a+Number(e.amount||0),0)-crossDayCardReturnRunning;
  const crossDayRepayAdjustment=prevDayRepayAdjustment(CASH.tempLoans,CASH.dayStartT||0);
  const adminCardReturn=adminCardLoanReturnsToday();
  const cashOfficeMatch=grand-totalExpCash+income+bankToMain+tempCR-tempDB-adminCardReturn;
  const cashOffice=cashOfficeMatch+crossDayReturnAddback-crossDayRepayAdjustment;
  const cardMag=sh('cardMag'),cardNet=sh('cardNet'),card=sh('card'),system=sh('system');
  const today=e=>e.t>(CASH.dayStartT||0);
  const banks=['magnetic','network'].map(a=>{
    const adminCardNotInZ=adminCardLoanReturnsNotInZ(a);
    const received=(a==='magnetic'?cardMag:cardNet)+adminCardNotInZ;
    const payments=(CASH.bankPayments||[]).filter(e=>today(e)&&e.account===a).reduce((x,e)=>x+Number(e.amount||0),0)
      +(CASH.expenses||[]).filter(e=>today(e)&&isAdminPaymentExpense(e)&&adminBankChannel(e)===a).reduce((x,e)=>x+adminBankAmt(e),0);
    const adminPayments=adminEntries.filter(e=>adminBankChannel(e)===a).reduce((x,e)=>x+adminBankAmt(e),0);
    const bankIncome=incomeBankTotal(a,(CASH.incomes||[]).filter(today));
    const toMain=(CASH.bankMainEntries||[]).filter(e=>today(e)).reduce((x,e)=>{
      if(e.account===a) return x+Number(e.amount||0);
      if(e.account==='total') return x+Number(a==='magnetic'?e.deductMag||0:e.deductNet||0);
      return x; },0);
    const current=bankBal(a);
    return {account:a,label:bankLabel(a),opening:current+payments+toMain-bankIncome-(CASH.dayOpen?0:received),received,adminCardNotInZ,bankIncome,payments,adminPayments,toMain,current,closing:current+(CASH.dayOpen?received:0)};
  });
  const adminCardNotInZ=adminCardLoanReturnsNotInZ();
  const reportTotal=cashOfficeMatch+card+adminCardNotInZ+totalExpCash-income-bankToMain-tempCR+tempDB; // Final Match unchanged by the Cash-in-Hand add-back; card give-back counted once (in Z, or here if after last close)
  const expected=opening.main+system;
  shiftRows.sort((a,b)=>a.n-b.n);
  return {shifts:shiftRows,openingMain:opening.main,openingLines:opening.lines,closedShifts:shifts.length,groups,totalExp,totalExpCash,grand,income,incomeCash,incomeInvoice,incomeBank,incomeGross,adminEntries,adminCashTotal,adminBankTotal,adminTotal:round2(adminCashTotal+adminBankTotal),bankTotalCurrent:bankTotal(),bankToMain,bankToMainDayClose,tempCR,tempDB,cardLoanReturn,cashOffice,cashOfficeMatch,crossDayReturnAddback,crossDayRepayAdjustment,incomeAdminCash,incomeAdminInvoice,incomeAdminBank,incomeAdminGross,tempCreditTotal:shiftRows.reduce((a,x)=>a+Number(x.tempCredit||0),0),adminCardReturn,adminCardNotInZ,loanDetails:[...shiftRows.flatMap(x=>x.tempDetails||[]),...adminLoanEventLines().filter(x=>/^(Give Loan|Give Back Loan)/.test(x.label)).map(x=>({label:x.label,amount:x.label.startsWith('Give Back')?-Math.abs(x.amount):Math.abs(x.amount)}))],change,floatIn:Number(CASH.openingChange||0),cashTotal:cashOffice+change,cardMag,cardNet,card,system,banks,reportTotal,expected,diff:reportTotal-expected};
}
// Display clamp only: before a shift closes, counter-sale cash used for
// payments can push the book summary balance below zero. Show 0 instead of
// a minus figure until that shift closes; after close show the true figure.
// Stored data and final-match maths are never changed by this.
function summaryClampActive(){
  if(!CASH.dayOpen) return false;
  if(openShiftRecs().length) return true;
  const closes=dayShifts();
  const since=closes.length?closes[closes.length-1].t:(CASH.dayStartT||0);
  // Payments made after the last close belong to the next, unclosed shift.
  return (CASH.expenses||[]).some(e=>!e.dayCloseExpense&&!e.noShiftAdminPayment&&e.source!=='invoice'&&e.t>since)
    ||(CASH.tempPays||[]).some(e=>e.t>since)
    ||(CASH.tempLoans||[]).some(e=>e.t>since||(e.repaidT&&e.repaidT>since));
}
function dispBal(v){ return summaryClampActive()?Math.max(0,Number(v||0)):Number(v||0); }
function liveSummaryBalance(R){
  R=R||pettyReport();
  if(!summaryClampActive()) return R.cashOffice;
  // cashOffice adds back running-shift payments; removing them gives the
  // live balance that falls as counter payments are made.
  const running=(R.shifts||[]).filter(x=>x.running).reduce((a,x)=>a+Number(x.total||0),0);
  return Math.max(0,R.cashOffice-running);
}
function dailyReportSections(dayT){
  // Print/Share report: same 6 sections, same order as the Close
  // Day page - OPENING / ADMIN SHIFT / SHIFT 1 / SHIFT 2 / BANK /
  // DAY CLOSE. No-entry / zero lines and empty sections are
  // hidden; detailed entries that exist remain; physical cash is
  // last in DAY CLOSE (last in the report). z171: with dayT this
  // same builder renders that DAY AND SHIFT HISTORY day from its stored
  // snapshot/report (historyReportContext) - same order, same
  // hide-no-entry rule, Supplier Payment labels, no DIRECT
  // EXPENSE TOTAL line, physical cash last. No dayT = live today.
  const H=dayT!=null?historyReportContext(dayT):null;
  if(dayT!=null&&!H) return null;
  const R=H?H.R:pettyReport(), S=[];
  const disp=H?(v=>Number(v||0)):dispBal; // closed day: no live clamp
  const nz=v=>Math.abs(Number(v||0))>=0.005;
  const head=t=>[t,'',1,'head'];
  const sec=(title,rows)=>{
    // Drop zero money lines; keep status lines and sub-heads that
    // still have a line under them.
    let out=(rows||[]).filter(r=>r[3]==='head'||r[3]==='status'||nz(r[1]));
    out=out.filter((r,i)=>r[3]!=='head'||(out[i+1]&&out[i+1][3]!=='head'));
    if(out.some(r=>r[3]!=='head')) S.push({title,rows:out});
  };
  const cr=H?H.loansGive:(CASH.tempLoans||[]).filter(e=>!e.repaid), db=H?H.loansGet:(CASH.tempPays||[]).filter(e=>!e.returned);
  sec('OPENING',[
    head('OPENING BALANCE'),
    ...(R.openingLines||[]).map(x=>[x.label+(x.shift?' (SHIFT '+x.shift+')':''),x.amount]),
    ['Counter Change',R.floatIn],
    ['OPENING MAIN CASH TOTAL',R.openingMain,1],
    ['TOTAL CASH (MAIN + COUNTER CHANGE)',R.openingMain+R.floatIn,1],
    head('🤲 LOAN TO GET - CARRY FORWARD'),
    ...db.map(e=>[(loanDisplayName(e)||'Give Loan')+adminSuffix(e),e.amount]),
    ['LOAN TO GET TOTAL',R.tempDB,1],
    head('🫴 LOAN TO GIVE - CARRY FORWARD'),
    ...cr.map(e=>[(displayCounterName(e.name)||'Get Cash Loan')+adminSuffix(e),e.amount]),
    ['LOAN TO GIVE TOTAL',R.tempCR,1],
  ]);
  const admIncomes=H?H.admIncomes:adminShiftIncomes();
  const admCats=isAdminLike()?categoryTotals(R.adminEntries||[],adminCategoryLabel):[];
  const bankMainMain=H?H.bankMainMain:cdBankMainMainEntries(CASH.bankMainEntries);
  const adminLoans=H?H.adminLoans:adminLoanEventLines();
  const odRep=H?openingDiffInfo((H.snapshot&&H.snapshot.shiftStarts)||[],false)
    :openingDiffInfo(todayShiftStarts(),true);
  sec('ADMIN SHIFT',[
    ...(odRep?[head('OPENING DIFFERENCE - ADMIN SHIFT'),
      ['Forwarded Opening Petty',odRep.forwarded],
      ['Cashier Received',odRep.received],
      ['Opening Difference '+(odRep.diff<0?'SHORT':'EXCESS')
        +' - ADMIN SHIFT',Math.abs(odRep.diff),1]]:[]),
    ...(H&&H.dayCloseDiff!=null&&Math.abs(H.dayCloseDiff)>=0.005
      ?[head('DAY CLOSE DIFFERENCE - ADMIN SHIFT'),
        ['Day Close '+(H.dayCloseDiff<0?'SHORT':'EXCESS')
          +' - ADMIN SHIFT',Math.abs(H.dayCloseDiff),1]]:[]),
    head('OTHER INCOME (ADMIN SHIFT)'),
    ...admIncomes.map(e=>[incomeDetailLabel(e)+adminSuffix(e),e.amount]),
    ['OTHER INCOME (ADMIN SHIFT) TOTAL',R.incomeAdminGross,1],
    ...(H?H.adminInvoice:(CASH.expenses||[]).filter(e=>e.supplierSupportInvoice&&isAdminShiftEntry(e)))
      .map(e=>[supplierPaymentLabel(e,H?H.incomes:undefined)+adminSuffix(e),-Number(e.amount||0)]),
    ...(isAdminLike()?[head('ADMIN PAYMENTS (ADMIN DAY SHIFT)'),
      ...(R.adminEntries||[]).map(e=>[adminPaymentTitle(e)+' ('+adminPaymentSourceLabel(e)+')'+adminSuffix(e),e.amount]),
      ...admCats.map(c=>['  '+c.label+' TOTAL',c.total,1]),
      ['ADMIN PAYMENTS (ADMIN DAY SHIFT) - CASH TOTAL',R.adminCashTotal,1],
      ['ADMIN PAYMENTS (ADMIN DAY SHIFT) - BANK TOTAL',R.adminBankTotal,1],
      ['ADMIN PAYMENTS (ADMIN DAY SHIFT) TOTAL',R.adminTotal,1]]:[]),
    head('ADMIN SHIFT LOANS'),
    ...adminLoans.map(x=>[x.label,x.amount]),
    head('BANK PAYMENTS (ADMIN SHIFT)'),
    ...(H?H.adminBankPays:(CASH.bankPayments||[]).filter(e=>!e.adminPayment&&isAdminShiftEntry(e)))
      .map(e=>[(e.name||'Bank payment')+' - Bank Payment ('+bankLabel(e.account)+')'+adminSuffix(e),-Number(e.amount||0)]),
    head('BANK TO SHOP - MAIN / DAY CLOSE CASH'),
    ...bankMainMain.map(e=>[bankLabel(e.account)+bankMainEntryDestLabel(e)+adminSuffix(e),e.amount]),
    ['BANK TO SHOP - MAIN / DAY CLOSE CASH TOTAL',R.bankToMainDayClose,1],
  ]);
  [1,2].forEach(n=>{
    const x=(R.shifts||[]).find(y=>Number(y.n)===n); if(!x) return;
    const ol=(R.openingLines||[]).find(o=>o.shift===x.n);
    const bankEntries=H?(x.bankEntries||[])
      :(CASH.bankMainEntries||[]).filter(e=>e&&!e.dayCloseBank&&entryShiftNo(e)===n)
        .map(e=>({label:bankLabel(e.account)+' - Bank to Shop (Cash)'+adminSuffix(e),amount:Number(e.amount||0)}));
    sec('SHIFT '+n,[
      [(x.cashier?String(x.cashier).toUpperCase()+' ':'')+(x.running?'SHIFT REPORT — LIVE':'SHIFT CLOSING REPORT'),x.status||'LIVE',1,'status'],
      ...(ol?[['Admin Opening',ol.amount],...(ol.carry?[['Carry Forward',ol.carry]]:[])]:[]),
      ['Counter Change',x.openingCounterChange!=null?x.openingCounterChange:x.change],
      ['Shift Closing Cash (Main Cash)',x.closing],
      ['Main Cash for Next Shift',x.mainCashForNextShift!=null?x.mainCashForNextShift:x.closing],
      ['Counter Change Carry Forward OUT',x.counterChangeCarryForward!=null?x.counterChangeCarryForward:x.change],
      ['Total Cash',x.totalCash!=null?x.totalCash:(x.closing+x.change),1],
      ['Card - Magnetic (RAK Bank)',x.cardMag],
      ['Card - Network (Mashreq)',x.cardNet],
      ['Total Card Sale',x.card],
      [paymentsLabel(x.n),x.payments],
      ...(x.details||[]).map(d=>['  '+d.label,d.amount]),
      ['Temp Credit (Give Loan)',x.tempCredit||0],
      ...(x.tempDetails||[]).map(d=>['  '+d.label,d.amount]),
      ...bankEntries.map(e=>[e.label,e.amount]),
      ...(x.incomeDetails||[]).map(d=>[d.label,d.amount]),
      ...(x.invoiceDetails||[]).map(d=>[d.label,d.amount]),
      ...(x.bankPayDetails||[]).map(d=>[d.label,d.amount]),
      ...(x.getLoanDetails||[]).map(d=>[d.label,d.amount]),
      ['System Sale',x.system],
      [cashToCounterLabel(x.n),-(x.cashToCounter||0)],
      ['Temp Loan (Get Cash Loan)',-(x.tempLoan||0)],
      ['SHIFT '+x.n+' CASH TOTAL',x.total,1],
      ['Difference',x.status||'LIVE',1,'status'],
      ...(x.cashier?[['Cashier: '+x.cashier,x.cashier,0,'status']]:[]),
      ...(x.closedBy?[['Closed By: '+x.closedBy,x.closedBy,0,'status']]:[]),
      ...(H?H.startDiffs:shiftStartDiffs()).filter(r=>Number(r.shift)===n)
        .map(r=>[shiftStartDiffLine(r),Number(r.startDiff)<0?'SHORT':'EXCESS',1,'status']),
    ]);
  });
  sec('BANK',[
    ...R.banks.flatMap(b=>[head(b.label),
      ['Opening Balance',b.opening],['Bank Received (Card)',b.received],
      ['  of which Give Back Loan by Card - Admin Shift (not in Z)',b.adminCardNotInZ||0],
      ['Other Income (Bank)',b.bankIncome||0],['Bank Payments',-b.payments],
      ...(isAdminLike()?[['  of which Admin Payments (Admin Day Shift, Bank)',-(b.adminPayments||0)]]:[]),
      ['Bank to Shop (Cash)',-b.toMain],[b.label+' BALANCE',b.closing,1]]),
    ['TOTAL BANK BALANCE',R.banks.reduce((a,b)=>a+b.closing,0),1],
  ]);
  const dc=H?H.dc:dayCloseReportInfo(R);
  const status=!R.shifts.some(x=>!x.running)?'NO COUNTER CLOSED':Math.abs(R.diff)<0.005?'MATCHED':R.diff<0?'SHORT AED '+fmt(-R.diff)+' - CHECK LOAN GIVEN (GIVE LOAN)':'EXCESS AED '+fmt(R.diff)+' - CHECK CASH LOAN TAKEN (GET CASH LOAN)';
  const groupRows=R.groups.flatMap(g=>{
    const list=(isAdminLike()?g.list:g.list.filter(e=>!isAdminPaymentExpense(e))).filter(e=>nz(e.amount));
    if(!list.length) return [];
    return [head(expenseGroupLabel(g.name)),...list.map(e=>[expenseLabel(e,H?H.incomes:undefined),e.amount]),[g.name+' TOTAL',g.total,1]];
  });
  sec('DAY CLOSE',[
    head('DAY CLOSE TOTALS'),
    ['Opening Main Cash Total',R.openingMain],
    ...[1,2].map(n=>{ const x=(R.shifts||[]).find(y=>Number(y.n)===n);
      return x?['Shift '+n+' Total',x.total]:null; }).filter(Boolean),
    ['GRAND TOTAL (Opening Balance + Shift Totals)',disp(R.grand),1],
    ...groupRows,
    head('EXPENSE SUMMARY'),
    ['SUPPLIER PAYMENTS TOTAL',supplierPaymentsTotal(R),1],
    ['INDIRECT EXPENSE TOTAL',expenseIndirectTotal(R),1],
    ['EXPENSE TOTAL',R.totalExp,1],
    ...(isAdminLike()?[['Less: Admin Payments (Admin Day Shift) paid by Bank (not from cash)',-R.adminBankTotal]]:[]),
    ['CASH EXPENSES TOTAL',R.totalExpCash,1],
    ['TOTAL CASH - CASH EXPENSES',disp(R.grand-R.totalExpCash),1],
    head('SALE SUMMARY'),
    ['Cash Sale (Shift Totals)',R.shifts.reduce((a,x)=>a+(x.cashTotal!=null?x.cashTotal:x.total),0)],
    ['Card Sale - Magnetic (RAK Bank)',R.cardMag],
    ['Card Sale - Network (Mashreq)',R.cardNet],
    ['TOTAL CARD SALE',R.card,1],
    ['TOTAL SALE (CASH + CARD)',R.shifts.reduce((a,x)=>a+(x.cashTotal!=null?x.cashTotal:x.total),0)+R.card,1],
    ['TOTAL SYSTEM SALE',R.system,1],
    head('CASH SUMMARY'),
    ['Opening Balance (Main Cash)',R.openingMain],
    ['Grand Total Cash',disp(R.grand)],
    ['Less: Payments (Cash)',-R.totalExpCash],
    ['Add: Other Income (Cash + By Invoice)',R.income],
    ['Add: Bank to Shop (Cash)',R.bankToMain],
    ...(R.bankToMainDayClose?[['  of which MAIN / DAY CLOSE CASH (included in total once)',R.bankToMainDayClose,1]]:[]),
    ['Add: Loan To Give (Get Cash Loan)',R.tempCR],
    ['Less: Loan To Get (Give Loan)',-R.tempDB],
    ...(R.crossDayReturnAddback?[['Add: Give Back Loan (previous-day loan)',R.crossDayReturnAddback]]:[]),
    ...(R.crossDayRepayAdjustment?[['Less: Repay Cash Loan (previous-day loan)',-R.crossDayRepayAdjustment]]:[]),
    ...(R.adminCardReturn?[['Less: Give Back Loan by Card - Admin Shift (counted once)',-R.adminCardReturn]]:[]),
    ['Main Cash in Hand (excl. counter change)',disp(R.cashOffice)],
    ['Counter Change Carry Forward OUT (separate)',R.change],
    ['TOTAL CASH',disp(R.cashTotal),1],
    head('FINAL MATCH'),
    ['Main Cash in Hand (excl. counter change)',R.cashOffice],
    ['Add: Bank Received',R.card],
    ...(R.adminCardNotInZ?[['Add: Give Back Loan by Card - Admin Shift (not in Z, counted once)',R.adminCardNotInZ]]:[]),
    ['Add: Payments (Cash)',R.totalExpCash],
    ['Less: Other Income (Cash + By Invoice)',-R.income],
    ['Less: Bank to Shop (Cash)',-R.bankToMain],
    ['Less: Loan To Give (Get Cash Loan)',-R.tempCR],
    ['Add: Loan To Get (Give Loan)',R.tempDB],
    ...(R.crossDayReturnAddback?[['Less: Give Back Loan (previous-day loan)',-R.crossDayReturnAddback]]:[]),
    ...(R.crossDayRepayAdjustment?[['Add: Repay Cash Loan (previous-day loan)',R.crossDayRepayAdjustment]]:[]),
    ['TOTAL',R.reportTotal,1],
    ['Opening Balance (Main Cash)',R.openingMain],
    ['Add: Total System Sale',R.system],
    ['TOTAL',R.expected,1],
    ['STATUS',status,1,'status'],
    head('DAY CLOSE'),
    ...(isAdminLike()?[
      ['ADMIN PAYMENTS (ADMIN DAY SHIFT) - CASH TOTAL',dc.total,1],
      ['ADMIN PAYMENTS (ADMIN DAY SHIFT) - BANK TOTAL',dc.totalBank||0,1],
      ['ADMIN PAYMENTS (ADMIN DAY SHIFT) TOTAL',dc.totalAll!=null?dc.totalAll:dc.total,1]]:[]),
    ...(R.bankToMainDayClose?[['Add: Bank to Shop - MAIN / DAY CLOSE CASH (included once)',R.bankToMainDayClose,1]]:[]),
    // Expected Main Cash shows ONLY in the button below the
    // Physical Cash input on the Close Day page - never in
    // this summary / print / share report.
    ['Counter Change Carry Forward OUT (separate)',dc.change],
    // Physical cash LAST in DAY CLOSE / last in the report.
    ...(dc.phys!=null?[['Physical Main Cash (excl. counter change)',dc.phys],
      ['Total Cash (Physical Main + Counter Change)',dc.totalCash,1],
      ['Physical Difference ('+dc.status+')',dc.status+(dc.status==='MATCHED'?'':' AED '+fmt(Math.abs(dc.diff))),1,'status'],
      ['Opening Petty (Next Day) - Physical Main Cash',dc.phys,1]]:[]),
  ]);
  return {R,S,status,date:new Date(),dateLabel:H?H.dateLabel:businessDateLineText(),fileLabel:H?H.fileLabel:''};
}
function dayLoanDetails(d){
  if(d&&Array.isArray(d.loanDetails)) return d.loanDetails;
  // Older day closes (before loanDetails was stored): reconstruct the
  // Give/Give Back lines for that business day from the loan entries.
  const from=Number(d&&d.businessDayT||0), to=Number(d&&d.t||0)||Infinity, rows=[];
  (CASH.tempPays||[]).forEach(e=>{
    if(Number(e.t||0)>from&&Number(e.t||0)<=to)
      rows.push({label:'Give Loan'+(e.name?' - '+loanDisplayName(e):'')+adminSuffix(e),amount:Number(e.amount||0),t:e.t});
    if(e.returned&&Number(e.returnedT||0)>from&&Number(e.returnedT||0)<=to)
      rows.push({label:'Give Back Loan'+(e.name?' - '+loanDisplayName(e):'')+returnedMethodSuffix(e)+adminSuffix(e),amount:-Number(e.amount||0),t:e.returnedT});
  });
  return rows.sort((a,b)=>a.t-b.t);
}
// z171 DAY AND SHIFT HISTORY report context: that closed day's stored
// snapshot/report in the exact shape dailyReportSections() reads
// for the live day, so Print/Share A4 for a past day follows the
// same rules (section order, hide no-entry/zero, Supplier Payment
// labels, no DIRECT EXPENSE TOTAL, physical cash last) with that
// day's data only - never today's live entries. Read-only: nothing
// here writes to CASH or the day record. Bank payments are not in
// the day snapshot (same limit as the history view panels).
function historyReportContext(dayT){
  const d=(CASH.days||[]).find(x=>Number(x.t)===Number(dayT));
  if(!d) return null;
  const sn=d.snapshot||{}, rep=d.report||{};
  const snExp=Array.isArray(sn.expenses)?sn.expenses:[];
  const snInc=Array.isArray(sn.incomes)?sn.incomes:[];
  const snStarts=Array.isArray(sn.shiftStarts)?sn.shiftStarts:[];
  const M=closeDayModelDay(d);
  const from=Number(d.businessDayT||sn.dayStartT||0), to=Number(d.t||0)||Infinity;
  let closes=(CASH.counterCloses||[]).filter(c=>Number(c.t||0)>from&&Number(c.t||0)<=to);
  if(!closes.length&&Array.isArray(sn.counterCloses)) closes=sn.counterCloses;
  const closeByShift={}; closes.forEach(c=>{ const n=Number(c.shift||0);
    if(n===1||n===2) closeByShift[n]=c; });
  const shifts=[1,2].map(n=>{
    const x=M.shifts[n], c=closeByShift[n];
    if(!x) return null; // NOT OPEN that day: no section
    // Opened (stub, no counter close) or closed: section shows.
    const main=Number(x.closing||0);
    return {...x,n,running:false,
      payments:c?(c.paymentsRow!=null?Number(c.paymentsRow):Number(c.toPetty||0)):Number(x.payments||0),
      tempCredit:c?(c.tempCredit!=null?Number(c.tempCredit):Number(x.tempCredit||0)):Number(x.tempCredit||0),
      cashToCounter:c?(c.cashToCounterRow!=null?Number(c.cashToCounterRow):Number(c.cashGiven||0)):0,
      tempLoan:c?(c.tempLoanRow!=null?Number(c.tempLoanRow):0):0,
      cashTotal:c?round2(Number(c.toPetty||0)-Number(c.cashGiven||0)+main):0,
      getLoanDetails:(CASH.tempLoans||[])
        .filter(e=>!e.adminDayShift&&Number(e.t||0)>from&&Number(e.t||0)<=to
          &&entryShiftNo(e,snStarts)===n)
        .map(e=>({label:'Get Cash Loan - '+(displayCounterName(e.name)||'Get Cash Loan')+adminSuffix(e),
          amount:Number(e.amount||0),t:e.t})).sort((a,b)=>a.t-b.t)};
  }).filter(Boolean);
  const groups=EXP_GROUPS.map(g=>{ const list=snExp.filter(e=>expenseGroup(e)===g);
    return {name:g,list,total:round2(list.reduce((a,e)=>a+Number(e.amount||0),0))}; });
  const adminEntries=snExp.filter(isAdminPaymentExpense);
  const income=round2(Number(M.incomeCash||0)+Number(M.incomeInvoice||0));
  // Admin-shift card Give Back that day: stored not-in-Z split is
  // authoritative for Bank/Final Match; the counted-once total is
  // rebuilt from the loan entries in that day's window.
  const adminCardNotInZMag=d.adminCardReturnMag!=null?Number(d.adminCardReturnMag):0;
  const adminCardNotInZNet=d.adminCardReturnNet!=null?Number(d.adminCardReturnNet):0;
  const adminCardNotInZ=round2(adminCardNotInZMag+adminCardNotInZNet);
  const adminCardReturn=round2((CASH.tempPays||[])
    .filter(e=>e.returned&&e.returnedAdminDayShift&&returnedMethodOf(e)!=='cash'
      &&Number(e.returnedT||0)>from&&Number(e.returnedT||0)<=to)
    .reduce((a,e)=>a+Number(e.amount||0),0))||adminCardNotInZ;
  const banks=(M.banks||[]).map(b=>{
    const notInZ=b.account==='magnetic'?adminCardNotInZMag:adminCardNotInZNet;
    const received=round2(Number(b.received||0)+notInZ);
    return {...b,received,adminCardNotInZ:notInZ,
      opening:round2(Number(b.closing||0)+Number(b.payments||0)+Number(b.toMain||0)
        -Number(b.bankIncome||0)-received)};
  });
  const cashOffice=Number(M.expected||0);
  const grand=Math.abs(Number(M.grand||0))>=0.005?Number(M.grand)
    :round2(Number(M.openingMain||0)+shifts.reduce((a,x)=>a+Number(x.cashTotal||0),0));
  const reportTotal=rep.reportTotal!=null?Number(rep.reportTotal)
    :round2(cashOffice-Number(M.crossDayReturnAddback||0)+Number(M.crossDayRepayAdjustment||0)
      +Number(M.card||0)+adminCardNotInZ+Number(M.totalExpCash||0)-income
      -Number(M.bankToMain||0)-Number(M.loanGiveTotal||0)+Number(M.loanGetTotal||0));
  const expected=rep.expected!=null?Number(rep.expected)
    :round2(Number(M.openingMain||0)+Number(M.system||0));
  const phys=M.phys!=null?Number(M.phys):null;
  const physDiff=phys==null?null:round2(phys-cashOffice);
  // Loans still pending at that day close (carry forward lines);
  // totals stay the stored report totals.
  const loansGet=(CASH.tempPays||[]).filter(e=>Number(e.t||0)<=to
    &&(!e.returned||Number(e.returnedT||0)>to));
  const loansGive=(CASH.tempLoans||[]).filter(e=>Number(e.t||0)<=to
    &&(!e.repaid||Number(e.repaidT||0)>to));
  return {
    R:{shifts,
      openingLines:(d.openingLines&&d.openingLines.length?d.openingLines
        :[{label:'Opening Balance',amount:Number(d.petty||0),shift:0}]),
      floatIn:M.floatIn,openingMain:M.openingMain,
      tempDB:M.loanGetTotal,tempCR:M.loanGiveTotal,
      adminEntries,adminCashTotal:M.adminCash,adminBankTotal:M.adminBank,
      adminTotal:M.adminTotal,incomeAdminGross:M.incomeAdminGross,
      bankToMain:M.bankToMain,bankToMainDayClose:M.bankToMainDayClose,
      banks,grand,groups,
      totalExp:snExp.length?round2(groups.reduce((a,g)=>a+g.total,0)):Number(d.expense||0),
      totalExpCash:M.totalExpCash,income,
      crossDayReturnAddback:M.crossDayReturnAddback,
      crossDayRepayAdjustment:M.crossDayRepayAdjustment,
      adminCardReturn,adminCardNotInZ,
      cashOffice,cashTotal:round2(cashOffice+Number(M.change||0)),change:M.change,
      cardMag:M.cardMag,cardNet:M.cardNet,card:M.card,system:M.system,
      reportTotal,expected,diff:rep.diff!=null?Number(rep.diff):round2(reportTotal-expected)},
    dc:{total:snExp.length?dayCloseExpensesTotal(snExp):M.adminCash,
      totalBank:snExp.length?dayCloseExpensesBankTotal(snExp):M.adminBank,
      totalAll:snExp.length?dayCloseExpensesAllTotal(snExp):M.adminTotal,
      expectedCash:cashOffice,change:M.change,phys,
      totalCash:phys==null?null:round2(phys+Number(M.change||0)),
      diff:physDiff,status:physDiff==null?null:physicalStatusOf(physDiff)},
    loansGet,loansGive,incomes:snInc,snapshot:sn,
    dayCloseDiff:d.physicalDiff!=null?Number(d.physicalDiff):physDiff,
    admIncomes:adminShiftIncomes(snInc,snStarts),
    adminInvoice:snExp.filter(e=>e.supplierSupportInvoice&&isAdminShiftEntry(e,snStarts)),
    adminBankPays:[],
    bankMainMain:cdBankMainMainEntries(sn.bankMainEntries),
    adminLoans:adminLoanEventLines(from,to,closes),
    startDiffs:snStarts.filter(r=>r.startDiff!=null&&Math.round(Number(r.startDiff)*100)!==0),
    dateLabel:validBusinessDate(d.businessDate)
      ?'BUSINESS DATE ('+fmtBusinessDate(d.businessDate)+')':(d.date||'DAY AND SHIFT HISTORY'),
    fileLabel:validBusinessDate(d.businessDate)?d.businessDate
      :String(d.date||'history').replace(/[^0-9A-Za-z]+/g,'-')};
}

function dailyReportHtml(dayT){
  const rep=dailyReportSections(dayT);
  if(!rep) return '';
  const {R,S,status,dateLabel}=rep;
  const ds=dateLabel+'<br>Generated '+fmtDayDate(Date.now())+' '+fmtDayTime(Date.now());
  const cards=[['TOTAL CASH (MAIN + CHANGE)',dayT!=null?R.cashTotal:dispBal(R.cashTotal)],['SYSTEM SALE',R.system],['EXPENSES',R.totalExp],['BANK RECEIVED',R.card]]
    .filter(x=>Math.abs(Number(x[1]||0))>=0.005)
    .map(x=>`<div class="card"><small>${x[0]}</small><b>AED ${fmt(x[1])}</b></div>`).join('');
  const secs=S.map(s=>`<section><h2>${escHtml(s.title)}</h2><table>${s.rows.map(r=>r[3]==='head'?`<tr class="subhead"><td colspan="2">${escHtml(r[0])}</td></tr>`:`<tr class="${r[2]?'total':''}"><td>${escHtml(r[0])}</td><td>${r[3]==='status'?escHtml(r[1]):'AED '+fmt(r[1])}</td></tr>`).join('')}</table></section>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wellmart Daily Report</title><style>
  @page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{margin:0;background:#eef3f1;color:#17211c;font-family:Arial,Helvetica,sans-serif}
  .page{max-width:820px;margin:18px auto;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 12px 35px #0002}
  header{background:linear-gradient(135deg,#064e3b,#047857 55%,#b45309);color:#fff;padding:28px 32px;display:flex;justify-content:space-between;align-items:center}
  header h1{margin:0;font-size:34px;letter-spacing:2px}.logo{width:58px;height:58px;border-radius:50%;background:#f59e0b;color:#064e3b;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;border:3px solid #fff3}.brand{display:flex;gap:14px;align-items:center}.sign{display:grid;grid-template-columns:1fr 1fr 1fr;gap:28px;margin:8px 24px 24px;color:#52635a;font-size:11px;font-weight:bold}.sign div{border-top:1px solid #9db3a6;padding-top:7px}header p{margin:4px 0 0;color:#d1fae5;font-weight:bold}header .date{text-align:right;font-weight:bold}
  .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:18px 24px 4px}.card{background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:12px}.card small{display:block;color:#047857;font-size:10px;font-weight:bold;letter-spacing:.6px}.card b{display:block;margin-top:5px;font-size:17px}
  main{padding:14px 24px 24px;columns:2;column-gap:18px}section{break-inside:avoid;border:1px solid #dbe7df;border-radius:14px;overflow:hidden;margin:0 0 14px}
  h2{margin:0;background:#064e3b;color:#fff;font-size:12px;letter-spacing:1px;padding:9px 12px}table{width:100%;border-collapse:collapse;font-size:12.5px}
  td{padding:7px 12px;border-bottom:1px solid #edf2ef;vertical-align:top}td:last-child{text-align:right;white-space:nowrap;font-weight:bold}td span{color:#047857;font-size:10px;font-weight:bold}
  tr.subhead td{background:#ecfdf5;color:#065f46;font-weight:bold;letter-spacing:.6px;font-size:11px}tr.total td{background:#fef3c7;color:#92400e;font-weight:bold;border-top:1px solid #fcd34d}
  .status{margin:0 24px 24px;text-align:center;font-size:20px;font-weight:bold;padding:16px;border-radius:16px;background:${status==='MATCHED'?'#d1fae5;color:#065f46':status.startsWith('SHORT')?'#fee2e2;color:#991b1b':'#fef3c7;color:#92400e'}}
  footer{text-align:center;color:#6b7a70;font-size:11px;padding:0 20px 22px}
  @media(max-width:640px){.cards{grid-template-columns:1fr 1fr}main{columns:1}header{padding:22px}header h1{font-size:27px}}
  /* Print / Save-as-PDF (and the shared HTML printed later) is A4
     portrait via @page above; the 12mm page margin is the only
     margin, so the sheet itself takes the full printable width.
     Long sections must be allowed to break across pages (a whole
     DAY CLOSE section is taller than one A4 page) - only rows,
     cards, status and signatures stay unbroken, and a section
     heading stays with its first rows. */
  @media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff}.page{box-shadow:none;margin:0;max-width:none;border-radius:0;overflow:visible}main{columns:2}section{break-inside:auto;page-break-inside:auto}h2{break-after:avoid;page-break-after:avoid}tr,.card,.status,.sign,footer{break-inside:avoid;page-break-inside:avoid}}
  </style></head><body><div class="page"><header><div class="brand"><div class="logo">WM</div><div><h1>WELLMART</h1><p>SUPERMARKET • DAILY BUSINESS REPORT</p></div></div><div class="date">${ds}</div></header>
  <div class="cards">${cards}</div><main>${secs}</main><div class="status">${escHtml(status)}</div>
  <div class="sign"><div>Prepared By</div><div>Checked By</div><div>Approved By</div></div><footer>Wellmart Daily Report • Generated from Daily Sale and Payments • Cash, Card, Bank, Temporary and System Sale matched in one report</footer></div></body></html>`;
}
function printDailyReport(dayT){
  if(dayT!=null&&!isAdminLike()){ showToast('DAY AND SHIFT HISTORY is admin only'); return; }
  const html=dailyReportHtml(dayT);
  if(!html){showToast('Day report not found');return;}
  const w=window.open('','_blank');
  if(!w){showToast('Allow pop-ups to print report');return;}
  w.document.open();w.document.write(html);w.document.close();
  setTimeout(()=>{w.focus();w.print();},350);
}
async function shareDailyReport(dayT){
  if(dayT!=null&&!isAdminLike()){ showToast('DAY AND SHIFT HISTORY is admin only'); return; }
  const rep=dailyReportSections(dayT);
  if(!rep){showToast('Day report not found');return;}
  const {R,S,status,dateLabel,fileLabel}=rep;
  const lines=['WELLMART SUPERMARKET','DAILY REPORT - '+dateLabel+' • Generated '+fmtDayTime(Date.now()),''];
  S.forEach(s=>{lines.push(s.title);s.rows.forEach(r=>lines.push(r[3]==='head'?'  '+r[0]:'  '+r[0]+': '+(r[3]==='status'?r[1]:'AED '+fmt(r[1]))));lines.push('');});
  const text=lines.join('\n');
  try{
    const blob=new Blob([dailyReportHtml(dayT)],{type:'text/html'});
    const file=new File([blob],'Wellmart-Daily-Report'+(fileLabel?'-'+fileLabel:'')+'.html',{type:'text/html'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Wellmart Daily Report',text:'Wellmart Daily Report - '+status});return;}
  }catch(e){ if(e&&e.name==='AbortError')return; }
  if(navigator.share){try{await navigator.share({title:'Wellmart Daily Report',text});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(text);showToast('Report copied - paste to share');}catch(e){showToast('Use PRINT REPORT to save/share PDF');}
}
function bookCashHand(){ return pettyReport().cashOffice; } // expected MAIN cash only; counter change separate, never in physical main column
function physicalCashState(){
  const el=document.getElementById('physicalCash');
  const raw=el?el.value.trim():'';
  const phys=Number(raw||0), book=bookCashHand(), diff=round2(phys-book);
  const entered=raw!==''&&Number.isFinite(phys)&&phys>=0;
  const change=finalChange();
  return {entered,phys,book,expectedCash:book,expectedMainCash:book,physicalMainCash:phys,
    counterChangeCarryForward:change,totalCash:round2(phys+change),
    diff,physicalDiff:diff,
    status:physicalStatusOf(diff),matched:entered&&Math.abs(diff)<0.005};
}
// DAY CLOSE report lines: ADD EXPENSES (today's dayCloseExpense
// entries, or the last close's snapshot when the day is closed),
// Expected Cash (book cashOffice after add-expenses), Physical Cash
// (entered input, else last close), SHORT/EXCESS/MATCHED and Opening
// Petty (next day) when physical is present.
function dayCloseReportInfo(R){
  R=R||pettyReport();
  const last=(CASH.days||[]).length?(CASH.days||[])[(CASH.days||[]).length-1]:null;
  const st=physicalCashState();
  let entries=dayCloseExpenses(), total=dayCloseExpensesTotal();
  let expectedCash=R.cashOffice, phys=null;
  if(st.entered) phys=st.phys;
  else if(!CASH.dayOpen&&last&&last.physicalCash!=null){
    phys=Number(last.physicalCash);
    entries=dayCloseExpenses(last.snapshot&&last.snapshot.expenses);
    total=last.addExpensesTotal!=null?Number(last.addExpensesTotal):dayCloseExpensesTotal(last.snapshot&&last.snapshot.expenses);
    expectedCash=last.expectedCash!=null?Number(last.expectedCash)
      :(last.report&&last.report.cashOffice!=null?Number(last.report.cashOffice):phys);
  }
  const diff=phys==null?null:round2(phys-expectedCash);
  const change=(!CASH.dayOpen&&last&&last.counterChange!=null)?Number(last.counterChange):finalChange();
  const totalBank=round2(entries.reduce((a,e)=>a+adminBankAmt(e),0));
  const totalAll=round2(entries.reduce((a,e)=>a+Number(e.amount||0),0));
  return {entries,total:round2(total),totalBank,totalAll,expectedCash:round2(expectedCash),expectedMainCash:round2(expectedCash),
    phys,physicalMainCash:phys,change,counterChangeCarryForward:change,
    totalCash:phys==null?null:round2(phys+change),diff,
    status:diff==null?null:physicalStatusOf(diff)};
}
// ===== Close Day sections + DAY AND SHIFT HISTORY =====
// The Close Day PAGE is 6 vertical big VIEW/HIDE accordion
// sections downwards: OPENING, ADMIN SHIFT, SHIFT 1, SHIFT 2,
// BANK, DAY CLOSE (default open, one open at a time). Zero /
// no-entry lines and sections are hidden; EXPECTED MAIN CASH and
// the physical cash input (last in DAY CLOSE) always show. The
// same panel builder renders the live page, a past day from DAY
// SALE HISTORY (read-only, from snapshot/report) and EDIT DAY
// CLOSE (prefilled, UPDATE + CANCEL EDIT, physical cash last in
// DAY CLOSE). Calculations are unchanged: every figure comes
// from pettyReport() live, or the stored day record.
const CD_TABS=[['opening','OPENING'],['admin','ADMIN SHIFT'],['shift1','SHIFT 1'],
  ['shift2','SHIFT 2'],['bank','BANK'],['dayclose','DAY CLOSE']];
function cdNz(v){ return Math.abs(Number(v||0))>=0.005; }
function cdLine(k,v,bold,always){
  if(!always&&!cdNz(v)) return '';
  return `<div class="flex justify-between gap-3 ${bold?'font-black text-amber-400 border-t border-slate-700 pt-2':''}"><span>${k}</span><span class="shrink-0">AED ${fmt(v)}</span></div>`;
}
function cdSub(k,v){
  if(!cdNz(v)) return '';
  return `<div class="flex justify-between gap-3 text-[13px] text-slate-300 pl-4"><span>${k}</span><span class="shrink-0">AED ${fmt(v)}</span></div>`;
}
function cdHead(t){ return `<div class="font-black text-[11px] tracking-widest text-slate-400 pt-3">${t}</div>`; }
function cdText(t){ return `<div class="flex justify-between gap-3 text-[13px] text-slate-300 pl-4"><span>${t}</span><span></span></div>`; }
function cdAccordionHtml(M,active,fn,opts){
  return CD_TABS.map(([k,label0])=>{
    let label=label0;
    if(k==='shift1'||k==='shift2'){
      const x=M.shifts&&M.shifts[Number(k.slice(-1))];
      if(x) label=label0+' — '+(x.running?'🟢 LIVE':'🔴 CLOSED')
        +(x.cashier?' '+x.cashier:'');
    }
    const panel=closeDayPanelHtml(M,k,opts);
    if(!panel) return ''; // no-entry / zero section hidden
    const open=k===active;
    return `<button type="button" aria-expanded="${open}" onclick="${fn}('${k}')" class="cdPageTab w-full flex items-center justify-between gap-3 px-4 py-4 mt-2 rounded-2xl font-black text-[15px] leading-tight" style="min-height:56px;${open?'background:#fde68a;color:#92400e;border:2px solid #d97706':'background:#1e293b;color:#e2e8f0;border:1px solid #475569'}"><span>${label}</span><span class="shrink-0 text-[12px] px-3 py-1.5 rounded-full" style="${open?'background:#92400e;color:#fde68a':'background:#334155;color:#cbd5e1'}">${open?'🙈 HIDE':'👁 VIEW'}</span></button>`
      +(open?`<div class="px-1 pb-2">${panel}</div>`:'');
  }).join('');
}
function cdBankMainMainEntries(list){
  return (list||[]).filter(e=>e&&(e.dayCloseBank||e.adminDayShift)&&bankMainEntryIsAdminDay(e));
}
function cdEntryLines(list){
  return (list||[]).filter(e=>cdNz(e.amount)).map(e=>cdSub(escHtml(e.label),e.amount)).join('');
}
function closeDayModelLive(R){
  const dc=dayCloseReportInfo(R);
  const shifts={};
  (R.shifts||[]).forEach(x=>{ shifts[x.n]={...x,
    bankEntries:(CASH.bankMainEntries||[]).filter(e=>e&&!e.dayCloseBank&&entryShiftNo(e)===Number(x.n))
      .map(e=>({label:bankLabel(e.account)+' - Bank to Shop (Cash)'+adminSuffix(e),amount:Number(e.amount||0)}))}; });
  // Section visibility follows the shift record, never the admin
  // context or the entry total (z173): every OPEN (live/paused/
  // temporary admin open, admin only) or CLOSED Shift 1/2 shows
  // its button in Close Day - in ADMIN SHIFT mode too - even if
  // pettyReport produced no row for it (e.g. dayOpen flag off);
  // a NOT OPEN shift (no start record today) never shows, so a
  // legacy running row with no start record is dropped here
  // (its money stays in the DAY CLOSE totals from pettyReport).
  // A closed legacy close with no start record still shows.
  [1,2].forEach(n=>{
    const rec=shiftStartRec(n);
    if(!rec){
      if(shifts[n]&&shifts[n].running) delete shifts[n];
      return;
    }
    if(rec.adminWork&&!isShiftClosed(rec)&&!isAdminLike()){
      delete shifts[n]; return; // temporary admin open: staff never see it
    }
    if(shifts[n]) return;
    const close=shiftCloseRec(rec), ctx=ctxForRec(rec,close?close.t:null);
    const calc=shiftCalc(ctx);
    shifts[n]={n,running:!close,paused:!!rec.paused,unified:true,ctx,
      payments:calc.payments,tempCredit:calc.tempCredit,cashToCounter:calc.cashToCounter,
      tempLoan:calc.tempLoan,addback:calc.addback,given:calc.given,
      details:paymentDetailsForCtx(ctx),tempDetails:tempCreditDetailsForCtx(ctx),
      incomeDetails:shiftIncomeDetails(ctx),invoiceDetails:shiftInvoiceDetails(ctx),
      bankPayDetails:shiftBankPayDetails(ctx),getLoanDetails:shiftGetLoanDetails(ctx),
      bankEntries:(CASH.bankMainEntries||[]).filter(e=>e&&!e.dayCloseBank&&entryShiftNo(e)===n)
        .map(e=>({label:bankLabel(e.account)+' - Bank to Shop (Cash)'+adminSuffix(e),amount:Number(e.amount||0)})),
      cashier:rec.name||'',closedBy:close?(close.closedBy||''):'',
      openingCounterChange:rec.counterChange!=null?Number(rec.counterChange):finalChange(),
      change:rec.counterChange!=null?Number(rec.counterChange):finalChange(),
      closing:close?closeMainCash(close,CASH.openingChange):0,
      closingMainCash:close?closeMainCash(close,CASH.openingChange):0,
      mainCashForNextShift:close?closeMainCash(close,CASH.openingChange):0,
      counterChangeCarryForward:close?closeChangeOf(close,CASH.openingChange)
        :(rec.counterChange!=null?Number(rec.counterChange):finalChange()),
      totalCash:close?closeTotalCash(close,CASH.openingChange)
        :(rec.counterChange!=null?Number(rec.counterChange):finalChange()),
      cardMag:close?Number(close.cardMag||0):0,cardNet:close?Number(close.cardNet||0):0,
      card:close?Number(close.card||0):0,system:close?Number(close.system||0):0,
      total:close?Number(close.total||0):windowAddback(null,null,false,ctx),
      status:close?(close.status||'CLOSED')
        :(rec.adminWork?'ADMIN WORK':(rec.paused?'LIVE (TEMPORARY CLOSED)':'LIVE'))};
  });
  const status=!R.shifts.some(x=>!x.running)?'NO COUNTER CLOSED'
    :Math.abs(R.diff)<0.005?'✅ MATCHED':R.diff<0?'🔴 SHORT AED '+fmt(-R.diff)+' - CHECK LOAN GIVEN (GIVE LOAN)'
    :'🟡 EXCESS AED '+fmt(R.diff)+' - CHECK CASH LOAN TAKEN (GET CASH LOAN)';
  return {
    openingLines:(R.openingLines||[]).map(x=>({label:x.label+(x.shift?' (SHIFT '+x.shift+')':''),amount:x.amount,given:x.given,carry:x.carry})),
    floatIn:R.floatIn,openingMain:R.openingMain,
    loansGet:(CASH.tempPays||[]).filter(e=>!e.returned)
      .map(e=>({label:(loanDisplayName(e)||'Give Loan')+adminSuffix(e),amount:Number(e.amount||0)})),
    loansGive:(CASH.tempLoans||[]).filter(e=>!e.repaid)
      .map(e=>({label:(displayCounterName(e.name)||'Get Cash Loan')+adminSuffix(e),amount:Number(e.amount||0)})),
    loanGetTotal:R.tempDB,loanGiveTotal:R.tempCR,loanDetails:[],
    adminEntries:isAdminLike()?(R.adminEntries||[]).map(e=>({label:adminPaymentTitle(e)+' ('+adminPaymentSourceLabel(e)+')'+adminSuffix(e),amount:Number(e.amount||0)})):[],
    adminCash:R.adminCashTotal,adminBank:R.adminBankTotal,adminTotal:R.adminTotal,
    incomes:adminShiftIncomes().map(e=>({label:incomeDetailLabel(e)+adminSuffix(e),amount:Number(e.amount||0)})),
    adminInvoiceDetails:(CASH.expenses||[]).filter(e=>e.supplierSupportInvoice&&isAdminShiftEntry(e))
      .map(e=>({label:supplierPaymentLabel(e)+adminSuffix(e),amount:-Number(e.amount||0)})),
    incomeCash:R.incomeCash,incomeInvoice:R.incomeInvoice,incomeBank:R.incomeBank,incomeGross:R.incomeGross,
    incomeAdminCash:R.incomeAdminCash,incomeAdminInvoice:R.incomeAdminInvoice,
    incomeAdminBank:R.incomeAdminBank,incomeAdminGross:R.incomeAdminGross,
    adminBankPays:(CASH.bankPayments||[]).filter(e=>!e.adminPayment&&isAdminShiftEntry(e))
      .map(e=>({label:(e.name||'Bank payment')+' - Bank Payment ('+bankLabel(e.account)+')'+adminSuffix(e),amount:-Number(e.amount||0)})),
    bankMainMain:cdBankMainMainEntries(CASH.bankMainEntries)
      .map(e=>({label:bankLabel(e.account)+bankMainEntryDestLabel(e)+adminSuffix(e),amount:Number(e.amount||0)})),
    bankToMain:R.bankToMain,bankToMainDayClose:R.bankToMainDayClose,
    adminLoans:adminLoanEventLines(),adminCardReturn:R.adminCardReturn||0,
    shifts,startDiffs:shiftStartDiffs(),banks:R.banks,
    openingDiff:openingDiffInfo(todayShiftStarts(),true),
    grand:dispBal(R.grand),direct:expenseDirectTotal(R),supplierPayments:supplierPaymentsTotal(R),indirect:expenseIndirectTotal(R),
    totalExp:R.totalExp,totalExpCash:R.totalExpCash,cardMag:R.cardMag,cardNet:R.cardNet,card:R.card,
    system:R.system,totalSale:R.shifts.reduce((a,x)=>a+(x.cashTotal!=null?x.cashTotal:x.total),0)+R.card,
    bankBalance:R.banks.reduce((a,b)=>a+b.closing,0),crossDayReturnAddback:R.crossDayReturnAddback,crossDayRepayAdjustment:R.crossDayRepayAdjustment||0,
    finalStatus:status,expected:dc.expectedCash,change:dc.change,phys:dc.phys,
    isAdmin:isAdminLike()};
}
function closeDayModelDay(d,workingExpenses){
  const sn=d.snapshot||{}, rep=d.report||{};
  const snExp=Array.isArray(sn.expenses)?sn.expenses:[];
  let adminSrc=snExp.filter(isAdminPaymentExpense);
  if(workingExpenses)
    adminSrc=[...adminSrc.filter(e=>!e.dayCloseExpense),...workingExpenses];
  const hasSnExp=snExp.length>0||!!workingExpenses;
  const from=Number(d.businessDayT||sn.dayStartT||0), to=Number(d.t||0)||Infinity;
  const shifts={};
  let dayCloses=(CASH.counterCloses||[]).filter(c=>Number(c.t||0)>from&&Number(c.t||0)<=to);
  if(!dayCloses.length&&Array.isArray(sn.counterCloses)) dayCloses=sn.counterCloses;
  dayCloses.forEach(c=>{
    const n=Number(c.shift||0); if(n!==1&&n!==2) return;
    const main=closeMainCash(c,d.openingChange);
    const tempDetails=c.tempCreditDetails||[];
    const histStart=(sn.shiftStarts||[]).find(r=>c.shiftStartT&&Number(r.t)===Number(c.shiftStartT))
      ||(sn.shiftStarts||[]).find(r=>Number(r.shift)===n)||null;
    shifts[n]={n,running:false,cashier:c.cashier||c.shiftName||'',closedBy:c.closedBy||'',
      histOpeningGiven:histStart?Number(histStart.givenCash||0)
        :(c.openingGiven!=null?Number(c.openingGiven):null),
      histOpeningName:histStart?(histStart.name||''):'',
      openingCounterChange:histStart&&histStart.counterChange!=null?Number(histStart.counterChange)
        :(c.counterChangeIn!=null?Number(c.counterChangeIn):closeChangeOf(c,d.openingChange)),
      closing:main,mainCashForNextShift:main,
      counterChangeCarryForward:closeChangeOf(c,d.openingChange),
      totalCash:closeTotalCash(c,d.openingChange),
      cardMag:Number(c.cardMag||0),cardNet:Number(c.cardNet||0),card:Number(c.card||0),
      payments:Number(c.toPetty||0),details:c.paymentDetails||[],
      tempCredit:tempDetails.reduce((a,x)=>a+Number(x.amount||0),0),tempDetails,
      system:Number(c.system||0),cashToCounter:0,tempLoan:0,
      expectedMainCash:c.expectedMainCash!=null?Number(c.expectedMainCash):null,
      total:Number(c.total||0),status:c.status||'',
      bankEntries:(sn.bankMainEntries||[]).filter(e=>e&&!e.dayCloseBank&&entryShiftNo(e,sn.shiftStarts||[])===n)
        .map(e=>({label:bankLabel(e.account)+' - Bank to Shop (Cash)'+adminSuffix(e),amount:Number(e.amount||0)})),
      incomeDetails:(sn.incomes||[]).filter(e=>entryShiftNo(e,sn.shiftStarts||[])===n)
        .map(e=>({label:incomeDetailLabel(e)+adminSuffix(e),amount:Number(e.amount||0)})),
      invoiceDetails:snExp.filter(e=>e.supplierSupportInvoice&&entryShiftNo(e,sn.shiftStarts||[])===n)
        .map(e=>({label:supplierPaymentLabel(e,sn.incomes||[])+adminSuffix(e),amount:-Number(e.amount||0)})),
      bankPayDetails:[],getLoanDetails:[]};
  });
  (sn.shiftStarts||[]).forEach(r=>{
    const n=Number(r.shift||0);
    if((n===1||n===2)&&!shifts[n])
      shifts[n]={n,running:false,cashier:r.name||'',closedBy:'',stub:true,
        openingCounterChange:r.counterChange!=null?Number(r.counterChange):null,
        bankEntries:[]};
  });
  const groups=EXP_GROUPS.map(g=>{ const list=snExp.filter(e=>expenseGroup(e)===g);
    return {name:g,list,total:list.reduce((a,e)=>a+Number(e.amount||0),0)}; });
  const bankOf=(account,label,closing,received)=>{
    const toMain=(sn.bankMainEntries||[]).reduce((x,e)=>{
      if(e.account===account) return x+Number(e.amount||0);
      if(e.account==='total') return x+Number(account==='magnetic'?e.deductMag||0:e.deductNet||0);
      return x; },0);
    const adminPayments=adminSrc.filter(e=>adminBankChannel(e)===account)
      .reduce((x,e)=>x+adminBankAmt(e),0);
    const bankIncome=incomeBankTotal(account,sn.incomes||[]);
    const payments=adminPayments; // bankPayments are not in the snapshot
    return {account,label,received,bankIncome,payments,adminPayments,toMain,
      opening:closing+payments+toMain-bankIncome-received,closing};
  };
  const baseExpected=d.expectedCash!=null?Number(d.expectedCash)
    :(rep.cashOffice!=null?Number(rep.cashOffice):Number(d.physicalCash||0));
  let expected=baseExpected;
  if(workingExpenses){ // same adjustment UPDATE applies
    const oldAdd=dayCloseExpensesTotal(snExp);
    const newAdd=round2(workingExpenses.reduce((a,e)=>a+adminCashAmt(e),0));
    expected=round2(baseExpected-(newAdd-oldAdd));
  }
  const diff=rep.diff!=null?Number(rep.diff):null;
  return {
    openingLines:(d.openingLines&&d.openingLines.length?d.openingLines
      :[{label:'Opening Balance',amount:Number(d.petty||0)}])
      .map(x=>({label:x.label+(x.shift?' (SHIFT '+x.shift+')':''),amount:x.amount,given:x.given,carry:x.carry})),
    floatIn:d.openingChange!=null?Number(d.openingChange):Number(sn.openingChange||0),
    openingMain:Number(d.petty||0),
    loansGet:[],loansGive:[],
    loanGetTotal:Number(rep.tempDB||0),loanGiveTotal:Number(rep.tempCR||0),
    loanDetails:dayLoanDetails(d).map(x=>({label:x.label,amount:Number(x.amount||0)})),
    adminEntries:isAdminLike()?adminSrc.map(e=>({label:adminPaymentTitle(e)+' ('+adminPaymentSourceLabel(e)+')'+adminSuffix(e),amount:Number(e.amount||0)})):[],
    adminCash:hasSnExp?round2(adminSrc.reduce((a,e)=>a+adminCashAmt(e),0)):Number(d.adminCashTotal||0),
    adminBank:hasSnExp?round2(adminSrc.reduce((a,e)=>a+adminBankAmt(e),0)):Number(d.adminBankTotal||0),
    adminTotal:hasSnExp?round2(adminSrc.reduce((a,e)=>a+Number(e.amount||0),0)):Number(d.adminTotal||0),
    incomes:adminShiftIncomes(sn.incomes||[],sn.shiftStarts||[]).map(e=>({label:incomeDetailLabel(e)+adminSuffix(e),amount:Number(e.amount||0)})),
    adminInvoiceDetails:snExp.filter(e=>e.supplierSupportInvoice&&isAdminShiftEntry(e,sn.shiftStarts||[]))
      .map(e=>({label:supplierPaymentLabel(e,sn.incomes||[])+adminSuffix(e),amount:-Number(e.amount||0)})),
    incomeCash:Number(d.incomeCash!=null?d.incomeCash:(d.income||0)),
    incomeInvoice:Number(d.incomeInvoice||0),incomeBank:Number(d.incomeBank||0),
    incomeGross:Number(d.incomeGross||0),
    incomeAdminCash:incomeCashTotal(adminShiftIncomes(sn.incomes||[],sn.shiftStarts||[])),
    incomeAdminInvoice:incomeInvoiceTotal(adminShiftIncomes(sn.incomes||[],sn.shiftStarts||[])),
    incomeAdminBank:incomeBankTotal(null,adminShiftIncomes(sn.incomes||[],sn.shiftStarts||[])),
    incomeAdminGross:incomeGrossTotal(adminShiftIncomes(sn.incomes||[],sn.shiftStarts||[])),
    adminBankPays:[],
    bankMainMain:cdBankMainMainEntries(sn.bankMainEntries)
      .map(e=>({label:bankLabel(e.account)+bankMainEntryDestLabel(e)+adminSuffix(e),amount:Number(e.amount||0)})),
    bankToMain:Number(d.bankToMain||0),bankToMainDayClose:Number(d.bankToMainDayClose||0),
    adminLoans:[],adminCardReturn:0,
    shifts,startDiffs:[],
    openingDiff:openingDiffInfo(sn.shiftStarts||[],false),
    dayCloseDiff:d.physicalDiff!=null?Number(d.physicalDiff):null,
    banks:[bankOf('magnetic','Magnetic (RAK Bank)',Number(d.bankMagBalance||0),Number(d.cardMag||0)),
      bankOf('network','Network (Mashreq)',Number(d.bankNetBalance||0),Number(d.cardNet||0))],
    grand:Number(rep.grand||0),
    direct:snExp.length?expenseDirectTotal({groups}):0,
    supplierPayments:snExp.length?supplierPaymentsTotal({groups}):0,
    indirect:snExp.length?expenseIndirectTotal({groups}):0,
    totalExp:Number(d.expense||0),
    totalExpCash:Number(d.totalExpCash!=null?d.totalExpCash:(rep.totalExpCash||0)),
    cardMag:Number(d.cardMag||0),cardNet:Number(d.cardNet||0),card:Number(d.card||0),
    system:Number(rep.system||0),
    totalSale:0,bankBalance:Number(d.bankBalance||0),
    crossDayReturnAddback:Number(rep.crossDayReturnAddback||0),crossDayRepayAdjustment:Number(rep.crossDayRepayAdjustment||0),
    finalStatus:diff==null?'':Math.abs(diff)<0.005?'✅ MATCHED'
      :diff<0?'🔴 SHORT AED '+fmt(-diff)+' - CHECK LOAN GIVEN (GIVE LOAN)'
      :'🟡 EXCESS AED '+fmt(diff)+' - CHECK CASH LOAN TAKEN (GET CASH LOAN)',
    expected,change:d.counterChange!=null?Number(d.counterChange):0,
    phys:d.physicalCash!=null?Number(d.physicalCash):null,
    isAdmin:isAdminLike()};
}
function closeDayShiftPanel(M,n){
  const x=M.shifts[n]; if(!x) return '';
  // Entry-based only: opening/counter-change figures and a LIVE
  // status alone are not entries (they made the No entries branch
  // unreachable). A closed shift's closing figures / Closed By /
  // Difference are its report, so they count.
  // cashToCounter is excluded: it includes the opening givenCash,
  // so a live shift with only its opening would never say
  // No entries. Bank-to-shop / counter adds still surface via
  // bankEntries / their detail lines.
  const meaningful=[x.closing,x.mainCashForNextShift,x.cardMag,x.cardNet,x.card,
    x.payments,x.tempCredit,x.system,x.tempLoan,x.total]
    .some(v=>cdNz(v))
    ||[x.details,x.tempDetails,x.bankEntries,x.incomeDetails,x.invoiceDetails,
      x.bankPayDetails,x.getLoanDetails]
      .some(list=>(list||[]).some(d=>cdNz(d.amount)))
    ||(!x.running&&(x.closedBy||x.status))
    ||(M.startDiffs||[]).some(r=>Number(r.shift)===n);
  // Shift OPEN/LIVE or CLOSED: section always shows (button
  // included); expand with no entries says No entries. Only
  // NOT OPEN (no shift record at all) hides the section.
  if(!meaningful)
    return cdHead((x.cashier?escHtml(String(x.cashier).toUpperCase())+' - ':'')+'SHIFT '+n
      +(x.running?' SHIFT REPORT — LIVE':' SHIFT CLOSING REPORT'))
      +cdText('No entries');
  const ol=(M.openingLines||[]).find(o=>o.label.endsWith('(SHIFT '+n+')'));
  let h=cdHead((x.cashier?escHtml(String(x.cashier).toUpperCase())+' - ':'')+'SHIFT '+n
    +(x.stub?'':x.running?' SHIFT REPORT — LIVE':' SHIFT CLOSING REPORT'));
  if(ol){ h+=cdSub('Admin Opening',ol.amount);
    if(cdNz(ol.carry)) h+=cdSub('Carry Forward',ol.carry); }
  if(x.histOpeningGiven!=null) h+=cdSub('Opening Given Cash',x.histOpeningGiven)
    +cdSub('Opening Counter Change IN',x.openingCounterChange);
  if(x.stub){
    if(x.openingCounterChange!=null) h+=cdSub('Counter Change',x.openingCounterChange);
    return h;
  }
  h+=cdSub('Counter Change',x.openingCounterChange!=null?x.openingCounterChange:x.change)
    +cdSub('Shift Closing Cash (Main Cash)',x.closing)
    +cdSub('Main Cash for Next Shift',x.mainCashForNextShift!=null?x.mainCashForNextShift:x.closing)
    +cdSub('Counter Change Carry Forward OUT',x.counterChangeCarryForward!=null?x.counterChangeCarryForward:x.change)
    +cdSub('Total Cash',x.totalCash!=null?x.totalCash:(x.closing+x.change))
    +cdSub('Card - Magnetic (RAK Bank)',x.cardMag)
    +cdSub('Card - Network (Mashreq)',x.cardNet)
    +cdSub('Total Card Sale',x.card)
    +cdSub(paymentsLabel(n),x.payments)
    +(x.details||[]).filter(d=>cdNz(d.amount)).map(d=>
      `<div class="flex justify-between gap-3 text-[12px] text-slate-400 pl-8"><span>${escHtml(d.label)}</span><span class="shrink-0">AED ${fmt(d.amount)}</span></div>`).join('')
    +cdSub('Temp Credit (Give Loan)',x.tempCredit||0)
    +(x.tempDetails||[]).filter(d=>cdNz(d.amount)).map(d=>
      `<div class="flex justify-between gap-3 text-[12px] text-slate-400 pl-8"><span>${escHtml(d.label)}</span><span class="shrink-0">AED ${fmt(d.amount)}</span></div>`).join('')
    +cdEntryLines(x.bankEntries)
    +((x.incomeDetails||[]).length?cdHead('OTHER INCOME (SHIFT '+n+')')+cdEntryLines((x.incomeDetails||[]).map(d=>({label:d.label,amount:d.amount})))
      +cdLine('OTHER INCOME (SHIFT '+n+') TOTAL',(x.incomeDetails||[]).reduce((a,d)=>a+Number(d.amount||0),0),true):'')
    +cdEntryLines(x.invoiceDetails||[])
    +cdEntryLines(x.bankPayDetails||[])
    +cdEntryLines(x.getLoanDetails||[])
    +cdSub('System Sale',x.system)
    +cdSub(cashToCounterLabel(n),-(x.cashToCounter||0))
    +cdSub('Temp Loan (Get Cash Loan)',-(x.tempLoan||0))
    +cdLine('SHIFT '+n+' TOTAL',x.total,true);
  if(x.closedBy) h+=cdText('Closed By: '+escHtml(x.closedBy));
  if(x.status) h+=cdText('Difference: '+escHtml(x.status));
  (M.startDiffs||[]).filter(r=>Number(r.shift)===n).forEach(r=>{
    h+=`<div class="font-black text-[13px] ${Number(r.startDiff)<0?'text-red-400':'text-amber-400'} pt-2">⚠️ ${escHtml(shiftStartDiffLine(r))}</div>`; });
  return h;
}
function closeDayPanelHtml(M,tab,opts){
  opts=opts||{};
  if(tab==='opening'){
    let h='';
    const lines=(M.openingLines||[]).filter(x=>cdNz(x.amount)||cdNz(x.carry));
    if(lines.length||cdNz(M.floatIn)||cdNz(M.openingMain)){
      h+=cdHead('OPENING BALANCE')
        +lines.map(x=>cdLine(escHtml(x.label),x.amount)
          +(cdNz(x.carry)?cdSub('Given '+fmt(x.given)+' incl. Carry Forward',x.carry):'')).join('')
        +cdLine('Counter Change',M.floatIn)
        +cdLine('OPENING MAIN CASH TOTAL',M.openingMain,true)
        +cdLine('TOTAL CASH (MAIN + COUNTER CHANGE)',Number(M.openingMain||0)+Number(M.floatIn||0),true);
    }
    if(M.loansGet.length||cdNz(M.loanGetTotal))
      h+=cdHead('🤲 LOAN TO GET - CARRY FORWARD')+cdEntryLines(M.loansGet)
        +cdLine('LOAN TO GET TOTAL',M.loanGetTotal,true);
    if(M.loansGive.length||cdNz(M.loanGiveTotal))
      h+=cdHead('🫴 LOAN TO GIVE - CARRY FORWARD')+cdEntryLines(M.loansGive)
        +cdLine('LOAN TO GIVE TOTAL',M.loanGiveTotal,true);
    return h;
  }
  if(tab==='admin'){
    let h='';
    if(M.isAdmin) h+=openingDiffLinesHtml(M.openingDiff,
      !!opts.live,M.isAdmin);
    if(M.dayCloseDiff!=null&&cdNz(M.dayCloseDiff))
      h+=cdHead('DAY CLOSE DIFFERENCE - ADMIN SHIFT')
        +`<div class="flex justify-between gap-3 font-black text-[13px] ${M.dayCloseDiff<0?'text-red-400':'text-amber-400'} pl-4 pt-1"><span>Day Close ${M.dayCloseDiff<0?'SHORT':'EXCESS'} - ADMIN SHIFT</span><span class="shrink-0">AED ${fmt(Math.abs(M.dayCloseDiff))}</span></div>`;
    if(M.incomes.length||(M.adminInvoiceDetails||[]).length||cdNz(M.incomeAdminGross))
      h+=cdHead('OTHER INCOME (ADMIN SHIFT)')+cdEntryLines(M.incomes)
        +cdLine('OTHER INCOME (ADMIN SHIFT) TOTAL',M.incomeAdminGross,true)
        +cdEntryLines(M.adminInvoiceDetails||[]);
    if(M.isAdmin&&!opts.editAdmin&&(M.adminEntries.length||cdNz(M.adminTotal)))
      h+=cdHead('ADMIN PAYMENTS (ADMIN DAY SHIFT)')+cdEntryLines(M.adminEntries)
        +cdLine('ADMIN PAYMENTS (ADMIN DAY SHIFT) - CASH TOTAL',M.adminCash,true)
        +cdLine('ADMIN PAYMENTS (ADMIN DAY SHIFT) - BANK TOTAL',M.adminBank,true)
        +cdLine('ADMIN PAYMENTS (ADMIN DAY SHIFT) TOTAL',M.adminTotal,true);
    if(M.bankMainMain.length||cdNz(M.bankToMainDayClose))
      h+=cdHead('BANK TO SHOP - MAIN / DAY CLOSE CASH')+cdEntryLines(M.bankMainMain)
        +cdLine('BANK TO SHOP - MAIN / DAY CLOSE CASH TOTAL',M.bankToMainDayClose,true);
    if((M.adminLoans||[]).some(x=>cdNz(x.amount)))
      h+=cdHead('ADMIN SHIFT LOANS')+cdEntryLines(M.adminLoans);
    if((M.adminBankPays||[]).some(x=>cdNz(x.amount)))
      h+=cdHead('BANK PAYMENTS (ADMIN SHIFT)')+cdEntryLines(M.adminBankPays);
    if(opts.editAdmin) h+='<div id="dayEditExpenses"></div>';
    // ADMIN SHIFT section is details only (z167): the OTHER
    // INCOME / ADMIN PAYMENTS / BANK TO SHOP shortcut buttons
    // live only in the DAY CLOSE section, never here.
    return h;
  }
  if(tab==='shift1') return closeDayShiftPanel(M,1);
  if(tab==='shift2') return closeDayShiftPanel(M,2);
  if(tab==='bank'){
    const anyBank=(M.banks||[]).some(b=>[b.opening,b.received,b.bankIncome,b.payments,b.adminPayments,b.toMain,b.closing].some(v=>cdNz(v)))||cdNz(M.bankBalance);
    if(!anyBank) return '';
    let h=cdHead('BANK ACCOUNTS');
    (M.banks||[]).forEach(b=>{
      h+=`<div class="font-black text-[12px] tracking-widest text-slate-300 pt-2">${escHtml(b.label)}</div>`
        +cdSub('Opening Balance',b.opening)
        +cdSub('Bank Received (Card)',b.received)
        +cdSub('  of which Give Back Loan by Card - Admin Shift (not in Z)',b.adminCardNotInZ||0)
        +cdSub('Other Income (Bank)',b.bankIncome||0)
        +cdSub('Bank Payments',-Number(b.payments||0))
        +(M.isAdmin?cdSub('  of which Admin Payments (Admin Day Shift, Bank)',-Number(b.adminPayments||0)):'')
        +cdSub('Bank to Shop (Cash)',-Number(b.toMain||0))
        +cdLine(b.label+' BALANCE',b.closing,true,true);
    });
    h+=cdLine('TOTAL BANK BALANCE',M.bankBalance,true,true);
    return h;
  }
  // DAY CLOSE: totals only (non-zero), then expected / change / total.
  let h=cdHead('DAY CLOSE TOTALS')
    +cdLine('Opening Main Cash Total',M.openingMain)
    +(M.shifts[1]?cdLine('Shift 1 Total',M.shifts[1].total):'')
    +(M.shifts[2]?cdLine('Shift 2 Total',M.shifts[2].total):'')
    +cdLine('GRAND TOTAL',M.grand,true)
    +cdLine('SUPPLIER PAYMENTS TOTAL',M.supplierPayments,true)
    +cdLine('INDIRECT EXPENSE TOTAL',M.indirect,true)
    +cdLine('EXPENSE TOTAL',M.totalExp,true)
    +cdLine('CASH EXPENSES TOTAL',M.totalExpCash,true)
    +cdLine('OTHER INCOME TOTAL',M.incomeGross,true)
    +(M.isAdmin?cdLine('ADMIN PAYMENTS (ADMIN DAY SHIFT) - CASH TOTAL',M.adminCash,true)
      +cdLine('ADMIN PAYMENTS (ADMIN DAY SHIFT) - BANK TOTAL',M.adminBank,true)
      +cdLine('ADMIN PAYMENTS (ADMIN DAY SHIFT) TOTAL',M.adminTotal,true):'')
    +cdLine('BANK TO SHOP (CASH) TOTAL',M.bankToMain,true)
    +cdLine('  of which MAIN / DAY CLOSE CASH (included in total once)',M.bankToMainDayClose,true)
    +cdLine('LOAN TO GIVE TOTAL',M.loanGiveTotal,true)
    +cdLine('LOAN TO GET TOTAL',M.loanGetTotal,true)
    +cdLine('Add: Give Back Loan (previous-day loan)',M.crossDayReturnAddback)
    +cdLine('Less: Repay Cash Loan (previous-day loan)',-Number(M.crossDayRepayAdjustment||0))
    +cdLine('Less: Give Back Loan by Card - Admin Shift (counted once)',-Number(M.adminCardReturn||0))
    +cdLine('Card - Magnetic (RAK Bank)',M.cardMag)
    +cdLine('Card - Network (Mashreq)',M.cardNet)
    +cdLine('TOTAL CARD SALE',M.card,true)
    +cdLine('TOTAL SYSTEM SALE',M.system,true)
    +cdLine('TOTAL SALE (CASH + CARD)',M.totalSale,true)
    +cdLine('TOTAL BANK BALANCE',M.bankBalance,true);
  if((M.loanDetails||[]).some(x=>cdNz(x.amount)))
    h+=cdHead('GIVE LOAN / GIVE BACK LOAN')+cdEntryLines(M.loanDetails);
  if(M.finalStatus)
    h+=`<div class="text-center font-black rounded-xl py-3 mt-3 ${M.finalStatus.includes('MATCHED')?'bg-emerald-600':M.finalStatus.includes('SHORT')?'bg-red-700':M.finalStatus.includes('EXCESS')?'bg-amber-500 text-slate-900':'bg-slate-700'}">FINAL MATCH: ${escHtml(M.finalStatus)}</div>`;
  // Expected Main Cash ONLY in the button below Physical
  // Cash input; never in this summary.
  h+=cdLine('Counter Change Carry Forward OUT (separate)',M.change);
  if(opts.physicalMode==='view'&&M.phys!=null){
    const diff=round2(Number(M.phys)-Number(M.expected||0));
    const st=physicalStatusOf(diff);
    h+=cdLine('Physical Main Cash (excl. counter change)',M.phys,false,true)
      +cdLine('Total Cash (Physical Main + Counter Change)',Number(M.phys)+Number(M.change||0),true)
      +`<div class="text-center font-black rounded-xl py-2 mt-2 ${st==='MATCHED'?'bg-emerald-600':st==='SHORT'?'bg-red-700':'bg-amber-500 text-slate-900'}">${st}${st==='MATCHED'?'':' AED '+fmt(Math.abs(diff))}</div>`
      +cdLine('Opening Petty (Next Day) - Physical Main Cash',M.phys,true);
  }
  if(opts.physicalMode==='edit'){
    h+='<label class="text-[11px] text-slate-400 font-bold block mt-4">PHYSICAL MAIN CASH (EXCL. COUNTER CHANGE)</label>'
      +`<input id="dayEditPhysical" type="number" inputmode="decimal" placeholder="Physical main cash excl. counter change" value="${escHtml(opts.physicalValue!=null?String(opts.physicalValue):'')}" oninput="dayEditPhysicalInput()" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`
      +'<div id="dayEditPhysicalStatus" class="hidden"></div>'
      +'<div class="text-[11px] text-slate-400 mt-2">Tap UPDATE DAY CLOSE below to apply physical cash + Admin Payments.</div>';
  }
  if(opts.showEditButton)
    h+=`<button type="button" onclick="editDay(${Number(opts.dayT)})" class="w-full mt-4 py-3 rounded-2xl font-black" style="background:#e0f2fe;color:#155e86;border:1px solid #7dd3fc">✏️ EDIT DAY CLOSE</button>`;
  if(opts.physicalMode==='live') h+='<div id="cdShortcutsSlot"></div><div id="cdPhysicalSlot"></div>';
  return h;
}
function fmt(n){ return Number(n||0).toFixed(2); }
let CASH_LOAD_COUNT=0;
/* Refresh spin: rotate smoothly while loading, and when loading ends let
   the current turn finish at 360deg before stopping - removing the class
   mid-turn snapped the icon back (jump / partial turn). */
function startRefreshSpin(b){
  if(!b) return;
  if(b._wmSpinStopTimer){ clearTimeout(b._wmSpinStopTimer); b._wmSpinStopTimer=null; }
  b.classList.add('wmSpinning');
}
function stopRefreshSpin(b){
  if(!b||!b.classList.contains('wmSpinning')||b._wmSpinStopTimer) return;
  let remain=0;
  try{
    const anim=b.getAnimations&&b.getAnimations().find(a=>a.animationName==='wmRefreshSpin');
    if(anim&&anim.currentTime!=null) remain=700-(anim.currentTime%700);
  }catch(e){}
  if(remain<20){ b.classList.remove('wmSpinning'); return; }
  b._wmSpinStopTimer=setTimeout(()=>{ b._wmSpinStopTimer=null; b.classList.remove('wmSpinning'); },remain);
}
function setRefreshSpinning(on){
  document.querySelectorAll('.wmRefresh').forEach(b=>{ if(on) startRefreshSpin(b); else stopRefreshSpin(b); });
}
async function loadCash(){
  CASH_LOAD_COUNT++;
  setRefreshSpinning(true);
  try{
    if(!initFirebase()) return;
    try{
      const doc=await DB.collection('pettycash').doc('cash-ledger').get();
      if(doc.exists) CASH={petty:0,income:0,counter:0,expenses:[],incomes:[],days:[],dayOpen:false,counterCloses:[],counterAdds:[],shiftStarts:[],lastCounterCloseT:0,dayStartT:0,transfers:[],customSuppliers:[],tempPays:[],tempLoans:[],bankBalance:0,bankMagBalance:0,bankNetBalance:0,openingChange:0,bankPayments:[],bankToMain:0,bankMainEntries:[],adminShiftOpenings:[],businessDate:'',shiftOpenEditable:true,carryMismatch:null,...doc.data()};
      ['expenses','incomes','days','counterCloses','counterAdds','shiftStarts','transfers','customSuppliers','tempPays','tempLoans','bankPayments','bankMainEntries','adminShiftOpenings'].forEach(k=>{ if(!Array.isArray(CASH[k])) CASH[k]=[]; });
    }catch(e){ console.error(e); }
    await loadSupplierDatabase();
    await refreshTestMode();
    renderCash();
  } finally {
    CASH_LOAD_COUNT=Math.max(0,CASH_LOAD_COUNT-1);
    if(!CASH_LOAD_COUNT) setRefreshSpinning(false);
  }
}
function recomputeShifts(){
  if(!CASH.dayOpen) return;
  const shifts=dayShifts();
  let since=CASH.dayStartT||0;
  shifts.forEach((d,i)=>{
    // Preserve old (pre-unified, no cashGiven) shift closes exactly.
    if(d.cashGiven!=null){
      const ctx=ctxForClose(d,i,since), calc=shiftCalc(ctx);
      d.paymentsRow=calc.payments; d.tempCredit=calc.tempCredit;
      d.cashToCounterRow=calc.cashToCounter; d.tempLoanRow=calc.tempLoan;
      d.paymentDetails=paymentDetailsForCtx(ctx);
      d.tempCreditDetails=tempCreditDetailsForCtx(ctx);
      if(!d.cashier) d.cashier=d.shiftName||'';
      d.toPetty=calc.addback; d.cashGiven=calc.given;
      // Old closes keep their old change term (stored diff/main
      // preserved); main-cash-only closes never less change.
      d.total=round2(legacyChangeTerm(d,closeChangeOf(d,CASH.openingChange))+Number(d.cash||0)+Number(d.card||0)+calc.payments+calc.tempCredit-calc.cashToCounter-calc.tempLoan);
      d.diff=round2(d.total-Number(d.system||0));
      if(isMainCashOnlyClose(d)){
        const tally=shiftTally({cash:d.cash,counterChange:closeChangeOf(d,CASH.openingChange),card:d.card,
          payments:calc.payments,tempCredit:calc.tempCredit,cashToCounter:calc.cashToCounter,
          tempLoan:calc.tempLoan,system:d.system});
        Object.assign(d,mainCashFields(d.cash,closeChangeOf(d,CASH.openingChange),tally));
      }
      d.status=Math.abs(d.diff)<0.005?'✅ MATCHED':(d.diff<0?'🔴 SHORT '+fmt(-d.diff):'🟡 EXCESS '+fmt(d.diff));
    }
    since=d.t;
  });
}
// ===== TEST MODE (Admin/Muhsin only) =====
// pettycash/test-mode {on,startedBy,startedAt,snapshotJson,
// supplierSnapshotJson}. ON snapshots cash-ledger + supplier-database
// in one Firestore transaction; OFF restores both exactly in one
// transaction, so test entries never touch the real accounts.
// Non-admin cash entries are blocked while ON (fresh check in
// saveCash). Indicator banner shows on every page.
let TEST_MODE={on:false,startedBy:'',startedAt:0};
function testModeAdmin(){ return HOME_EMAIL==='muhsin@wellmartdip.com'; }
function paintTestMode(){
  let b=document.getElementById('testModeBanner');
  if(!b){
    b=document.createElement('div'); b.id='testModeBanner';
    b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:300;text-align:center;font-weight:900;font-size:13px;padding:8px 10px;background:#dc2626;color:#fff;display:none';
    document.body.appendChild(b);
  }
  b.style.display=TEST_MODE.on?'block':'none';
  b.textContent=testModeAdmin()?'⚠️ TEST MODE ON - test entries will be removed on TEST MODE OFF'
    :'⚠️ TEST MODE ON, CONTACT MUHSIN';
  const btn=document.getElementById('testModeBtn'), note=document.getElementById('testModeNote');
  if(btn){
    btn.textContent=TEST_MODE.on?'🧪 TEST MODE: ON - TAP TO TURN OFF (RESTORE)':'🧪 TEST MODE: OFF - TAP TO TURN ON';
    btn.style.cssText='width:100%;padding:13px;border-radius:999px;font-weight:900;font-size:13px;'
      +(TEST_MODE.on?'background:#fee2e2;color:#b91c1c;border:2px solid #dc2626'
                    :'background:#e2e8f0;color:#334155;border:1px solid #94a3b8');
  }
  if(note) note.textContent=TEST_MODE.on
    ?('ON since '+new Date(TEST_MODE.startedAt||Date.now()).toLocaleString()
      +' by '+(TEST_MODE.startedBy||'admin')
      +'. Daily Sale test entries are removed and the saved accounts restored when turned OFF. Staff entries are blocked.')
    :'Turn ON to test Daily Sale entries safely: current accounts are saved first and restored exactly when turned OFF. Staff entries stay blocked while ON.';
}
async function refreshTestMode(){
  try{
    if(!initFirebase()) return TEST_MODE;
    const doc=await DB.collection('pettycash').doc('test-mode').get();
    const d=doc.exists?(doc.data()||{}):{};
    TEST_MODE={on:!!d.on,startedBy:d.startedBy||'',startedAt:Number(d.startedAt||0)};
  }catch(e){ /* keep last known state */ }
  paintTestMode();
  return TEST_MODE;
}
setInterval(()=>{ if(HOME_EMAIL) refreshTestMode(); },15000);
// Fresh check before every cash write: a staff phone left open from
// before TEST MODE was turned ON must not save real entries into it.
async function guardTestModeEntry(){
  if(testModeAdmin()) return;
  if(!TEST_MODE.on) await refreshTestMode();
  if(TEST_MODE.on){
    paintTestMode();
    showToast('⚠️ TEST MODE ON, CONTACT MUHSIN');
    try{ await loadCash(); }catch(e){}
    throw new Error('TEST MODE ON');
  }
}
function toggleTestMode(){
  if(ownerViewOnly()) return;
  if(adminViewBlocked()) return;
  if(!testModeAdmin()){ showToast('TEST MODE is admin only'); return; }
  const turningOn=!TEST_MODE.on;
  openEdit(turningOn
    ?'Turn TEST MODE ON? Current Daily Sale accounts are saved first. Staff entries will be blocked until you turn it OFF.'
    :'Turn TEST MODE OFF? All test entries are removed and the saved accounts are restored exactly.',
    [],async()=>{
    try{
      if(!initFirebase()) throw new Error('No connection');
      const tmRef=DB.collection('pettycash').doc('test-mode');
      const cashRef=DB.collection('pettycash').doc('cash-ledger');
      const supRef=DB.collection('pettycash').doc('supplier-database');
      if(turningOn){
        await DB.runTransaction(async tx=>{
          const tm=await tx.get(tmRef);
          if(tm.exists&&tm.data().on) throw new Error('TEST MODE already ON');
          const cash=await tx.get(cashRef);
          const sup=await tx.get(supRef);
          tx.set(tmRef,{on:true,startedBy:HOME_EMAIL,startedAt:Date.now(),
            snapshotJson:JSON.stringify(cash.exists?cash.data():{}),
            supplierSnapshotJson:JSON.stringify(sup.exists?sup.data():null)});
        });
        showToast('🧪 TEST MODE ON');
      }else{
        await DB.runTransaction(async tx=>{
          const tm=await tx.get(tmRef);
          if(!tm.exists||!tm.data().on) throw new Error('TEST MODE is not ON');
          const d=tm.data();
          const snap=JSON.parse(d.snapshotJson||'{}');
          const supSnap=JSON.parse(d.supplierSnapshotJson||'null');
          tx.set(cashRef,snap);
          if(supSnap==null) tx.delete(supRef); else tx.set(supRef,supSnap);
          tx.set(tmRef,{on:false,startedBy:'',startedAt:0,endedAt:Date.now(),
            snapshotJson:'',supplierSnapshotJson:''});
        });
        showToast('✅ TEST MODE OFF - accounts restored');
      }
      await refreshTestMode();
      await loadCash();
    }catch(e){
      showToast('⚠️ '+(e&&e.message?e.message:'TEST MODE change failed - try again'));
      await refreshTestMode();
    }
  },turningOn?'TEST MODE ON':'TEST MODE OFF - RESTORE');
}

// z188: every Daily Sale save is read-back verified. A unique
// stamp is written with the ledger and read back from the
// server; success is reported only when the stamp matches.
// On failure the login token is refreshed and the save retried
// once; if it still fails a loud NOT SAVED ONLINE error shows
// and the form/data stay on screen (nothing is cleared).
function showNotSavedOnline(){
  let ov=document.getElementById('notSavedOnline');
  if(!ov){
    ov=document.createElement('div'); ov.id='notSavedOnline';
    ov.style.cssText='position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:20px';
    ov.innerHTML='<div style="background:#7f1d1d;color:#fff;border:3px solid #ef4444;border-radius:20px;padding:24px;max-width:420px;text-align:center">'
      +'<div style="font-size:26px;font-weight:900">⚠️ NOT SAVED ONLINE</div>'
      +'<div style="margin-top:10px;font-size:15px">This entry did NOT reach the server. Your typed details are still on screen - do not close the app. Check internet, then press SAVE again.</div>'
      +'<button id="notSavedOk" style="margin-top:18px;background:#fff;color:#7f1d1d;font-weight:900;border:0;border-radius:999px;padding:14px 34px;font-size:16px">OK</button></div>';
    document.body.appendChild(ov);
    ov.querySelector('#notSavedOk').onclick=()=>{ ov.style.display='none'; };
  }
  ov.style.display='flex';
}
async function saveCash(){
  if(ownerViewOnly()) throw new Error('VIEW ONLY');
  await guardTestModeEntry();
  if(Array.isArray(CASH.incomes)) CASH.income=incomeCashTotal();
  recomputeShifts();
  const ref=DB.collection('pettycash').doc('cash-ledger');
  const stamp=Date.now()+'-'+Math.random().toString(36).slice(2,10);
  CASH.saveStamp=stamp;
  let lastErr=null;
  for(let attempt=0;attempt<2;attempt++){
    try{
      await ref.set(CASH);
      const back=await ref.get({source:'server'});
      if(back.exists&&back.data()&&back.data().saveStamp===stamp){
        renderCash(); return;
      }
      throw new Error('read-back mismatch');
    }catch(e){
      lastErr=e;
      if(attempt===0){
        try{ if(AUTH&&AUTH.currentUser) await AUTH.currentUser.getIdToken(true); }catch(_){}
      }
    }
  }
  showNotSavedOnline();
  throw lastErr||new Error('NOT SAVED ONLINE');
}
// TRANSACTION DETAILS (z167, Muhsin 2026-12-26): ALL transactions
// for the selected user shift / ADMIN SHIFT / staff day, signed:
// expenses -, Other Income + (cash/bank/By Invoice), Admin
// Payments -, all 4 loans (Get +, Repay -, Give -, Give Back +),
// Bank to Shop +, Bank Payments -. A By-Invoice pair shows both
// rows (+100 income, -100 supplier invoice payment, net 0, each
// once - the linked expense is the only payment record and the
// income the only income record). Admin Payments are one record
// (cash/bank/split in expenses, old bank-only in bankPayments),
// so they also appear exactly once. Selected user shift: only
// that shift's entries (admin actor "(admin)" included, Admin Day
// Shift entries excluded); ADMIN SHIFT (admin, no user shift
// selected): the whole day incl. Admin Payments; staff (z175):
// only their own shift scope (myShiftRec), never Admin Payments /
// Admin Day Shift / untagged / another user's entries. Pending
// previous-day loans show as carry-forward rows (loanOrigOk:
// today or still pending); a paid/returned previous-day loan
// never carries - its original row is absent and only today's
// own-scope repay / give-back event row shows. In a selected
// admin shift carried originals stay in the loan boxes likewise.
// [transaction-net]
function transactionNetTotal(items){
  return Math.round((items||[]).reduce((a,x)=>a+Number(x.signed||0),0)*100)/100;
}
// [/transaction-net]
function transactionDetailItems(){
  const adminCtx=adminShiftContext();
  const adminAll=isAdminLike()&&!adminCtx;
  const since=Number(CASH.dayStartT||0);
  const items=[];
  const push=(kind,e,idx,t,signed)=>items.push({kind,e,idx,t:Number(t||0),signed:round2(signed)});
  (CASH.expenses||[]).forEach((e,i)=>{
    const ok=adminCtx?(!isAdminPaymentExpense(e)&&inAdminShiftContext(e))
      :adminAll?true
      :(visibleCashEntry(e)&&!isAdminPaymentExpense(e)&&!e.adminDayShift);
    if(ok) push('expense',e,i,e.t,-Number(e.amount||0));
  });
  (CASH.incomes||[]).forEach((e,i)=>{
    const ok=adminCtx?(entryShiftNo(e)===Number(adminCtx.shift)&&inAdminShiftContext(e))
      :adminAll?true
      :(visibleCashEntry(e)&&!e.adminDayShift&&!(incomeMethod(e)==='bank'&&entryShiftNo(e)==null));
    if(ok) push('income',e,i,e.t,Number(e.amount||0));
  });
  (CASH.bankPayments||[]).forEach((e,i)=>{
    const ok=adminCtx?(!e.adminPayment&&entryShiftNo(e)===Number(adminCtx.shift)&&inAdminShiftContext(e))
      :adminAll?true
      :(!e.adminPayment&&!e.adminDayShift&&entryShiftNo(e)!=null&&visibleCashEntry(e));
    if(ok) push('bankPay',e,i,e.t,-Number(e.amount||0));
  });
  (CASH.bankMainEntries||[]).forEach((e,i)=>{
    const ok=adminCtx?(isShiftBankEntry(e)&&entryShiftNo(e)===Number(adminCtx.shift)&&inAdminShiftContext(e))
      :adminAll?true
      :(isShiftBankEntry(e)&&visibleCashEntry(e));
    if(ok) push('bankMain',e,i,e.t,Number(e.amount||0));
  });
  const loanOrigOk=(e,pending)=>adminCtx?inAdminShiftContext(e)
    :(visibleCashEntry(e)&&(Number(e.t||0)>since||pending));
  const loanEventOk=(e,eventT,kind)=>adminCtx?inAdminShiftContext(e,eventT,kind)
    :(visibleCashEntry(e,kind)&&Number(eventT||0)>since);
  (CASH.tempPays||[]).forEach((e,i)=>{
    if(loanOrigOk(e,!e.returned)) push('give',e,i,e.t,-Number(e.amount||0));
    if(e.returned&&e.returnedT&&loanEventOk(e,e.returnedT,'return'))
      push('giveback',e,i,e.returnedT,Number(e.amount||0));
  });
  (CASH.tempLoans||[]).forEach((e,i)=>{
    if(loanOrigOk(e,!e.repaid)) push('get',e,i,e.t,Number(e.amount||0));
    if(e.repaid&&e.repaidT&&loanEventOk(e,e.repaidT,'repay'))
      push('repay',e,i,e.repaidT,-Number(e.amount||0));
  });
  return items.sort((a,b)=>b.t-a.t);
}
function toggleCashDetails(which){
  const box=document.getElementById(which==='balance'?'balanceDetails':'expenseDetails');
  const btn=document.getElementById(which==='balance'?'balanceDetailsBtn':'expenseDetailsBtn');
  if(!box||!btn) return;
  const show=box.classList.contains('hidden');
  box.classList.toggle('hidden',!show);
  btn.textContent=(show?'🙈 HIDE ':'👁 VIEW ')+(which==='balance'?'OPENING BALANCE DETAILS':'TRANSACTION DETAILS ('+transactionDetailItems().length+')');
}
function cashTabAllowed(t){
  const ctx=adminShiftContext();
  if(ctx) return dailySaleTabsForUser(ctx.name).includes(t);
  if(isAdminLike()) return true;
  return dailySaleTabsForUser(CURRENT_STAFF,CURRENT_DESIGNATIONS).includes(t);
}
function applyCashTabPermissions(){
  const tabs=document.getElementById('cashTabs'); if(!tabs) return;
  renderAdminShiftPicker();
  if(adminPickerMode()){
    tabs.style.display='none';
    ['main','income','bank','counter','close'].forEach(x=>{const el=document.getElementById('cashTab-'+x); if(el) el.classList.add('hidden');});
    return;
  }
  tabs.style.display='';
  let visible=0;
  tabs.querySelectorAll('button').forEach(b=>{ const ok=cashTabAllowed(b.dataset.t); b.style.display=ok?'':'none'; if(ok) visible++; });
  tabs.style.gridTemplateColumns='repeat('+Math.max(visible,1)+',minmax(0,1fr))';
  if(!cashTabAllowed(CASH_TAB)&&!CASH_TAB_FORCE) CASH_TAB='main';
  if(cashTabAllowed(CASH_TAB)) CASH_TAB_FORCE=false;
  tabs.querySelectorAll('button').forEach(b=>{
    b.className='h-11 px-1 rounded-full font-black text-[10px] leading-tight flex items-center justify-center text-center';
    b.style.cssText=(b.style.display==='none'?'display:none;':'')
      +(b.dataset.t===CASH_TAB?'background:#fde68a;color:#92400e;border:2px solid #d97706':'background:#fef3c7;color:#b45309;border:1px solid #fcd34d');
  });
  ['main','income','bank','counter','close'].forEach(x=>{const el=document.getElementById('cashTab-'+x); if(el) el.classList.toggle('hidden',x!==CASH_TAB);});
}
function setCashTab(t){
  if(CLOSE_DAY_RETURN&&t!==closeDayReturnTab(CLOSE_DAY_RETURN.kind)) clearCloseDayReturn();
  CASH_TAB_FORCE=false;
  if(!cashTabAllowed(t)) t='main';
  CASH_TAB=t;
  applyCashTabPermissions();
  renderCash();
}
function openLoanDetails(kind){
  // LOAN TO GIVE box = Get Cash Loans pending to repay; LOAN TO
  // GET box = Give Loans pending to get back. Pending only, in
  // scope (z175): staff = own shift + carried-forward pending;
  // admin selected shift = that shift + carried pending; Admin
  // Day Shift = all pending. Paid/returned loans never carry
  // (partial settle leaves only the pending remainder). Tap a
  // pending row to repay / give back (partial, cash or card);
  // the new-loan button opens the matching Get / Give form - all
  // 4 loan actions are reachable from the two boxes.
  const give=kind==='give';
  const list=scopedPendingLoans(give?CASH.tempLoans:CASH.tempPays,
    give?'repaid':'returned');
  const total=list.reduce((a,e)=>a+Number(e.amount||0),0);
  const carryTag=e=>Number(e.t||0)<=(CASH.dayStartT||0)
    ?'<div style="font-size:11px;color:#fbbf24;font-weight:900">CARRY FORWARD - PREVIOUS DAY</div>':'';
  const ov=paymentPopup(give?'🫴 LOAN TO GIVE':'🤲 LOAN TO GET',
    (give?'Cash loan taken - to repay':'Loan given - to get back')+' • AED '+fmt(total),
    (list.length?list.map(e=>`<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;background:#334155;border:1px solid #64748b;border-radius:16px;padding:12px;margin-bottom:8px;font-weight:800"><span>${escHtml((give?(displayCounterName(e.name)||'Get Cash Loan'):(loanDisplayName(e)||'Give Loan'))+adminSuffix(e))}<div style="font-size:11px;opacity:.75;font-weight:700">${new Date(e.t).toLocaleString()}${e.adminDayShift?' • ADMIN DAY SHIFT':(entryShiftNo(e)?' • SHIFT '+entryShiftNo(e):'')}</div>${carryTag(e)}</span><span style="text-align:right"><div>AED ${fmt(e.amount)}</div><button type="button" onclick="openLoanSettleFromBox('${kind}',${e.idx})" style="margin-top:6px;padding:8px 14px;border-radius:999px;font-weight:900;font-size:12px;background:#dcfce7;color:#15803d;border:1px solid #86efac">${give?'REPAY':'GIVE BACK'}</button></span></div>`).join('')
      :'<div style="text-align:center;color:#cbd5e1;padding:10px">No pending loans</div>')
    +`<button type="button" onclick="openNewLoanFromBox('${kind}')" style="width:100%;min-height:48px;border-radius:999px;font-weight:900;background:#dbeafe;color:#1d4ed8;border:1px solid #60a5fa;margin-top:4px">${give?'+ GET CASH LOAN (NEW)':'+ GIVE LOAN (NEW)'}</button>`);
  const save=document.getElementById('payPopupSave');
  if(save){ save.textContent='CLOSE'; save.onclick=()=>{ov.style.display='none';}; }
  const cancel=document.getElementById('payPopupCancel');
  if(cancel) cancel.style.display='none';
}
function loanBoxBlocked(){
  if(adminViewBlocked()) return true;
  if(adminOpenPendingBlocked()) return true;
  return false;
}
function openNewLoanFromBox(kind){
  if(loanBoxBlocked()) return;
  const give=kind==='give'; // LOAN TO GIVE box -> new Get Cash Loan
  const ov=paymentPopup(give?'Get Cash Loan':'Give Loan',
    give?'Cash taken into the counter':'Cash given out from the counter',
    `<input id="loanBoxAmt" type="number" inputmode="decimal" placeholder="Amount" style="width:100%;box-sizing:border-box;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">`);
  document.getElementById('payPopupSave').textContent='NEXT';
  document.getElementById('payPopupSave').onclick=()=>{
    const amt=round2(Number(document.getElementById('loanBoxAmt').value||0));
    if(!(amt>0)){document.getElementById('payPopupErr').textContent='Enter amount';return;}
    ov.style.display='none';
    if(give) openGetCashLoanPopup(amt); else openGiveLoanPopup(amt);
  };
  setTimeout(()=>document.getElementById('loanBoxAmt')?.focus(),60);
}
function openLoanSettleFromBox(kind,idx){
  if(loanBoxBlocked()) return;
  const give=kind==='give'; // LOAN TO GIVE box -> Repay; LOAN TO GET -> Give Back
  const e=(give?(CASH.tempLoans||[]):(CASH.tempPays||[]))[idx];
  if(!e||(give?e.repaid:e.returned)){ showToast('Loan not pending'); return; }
  if(loanSettleBlocked(e)) return;
  const name=give?(displayCounterName(e.name)||'Get Cash Loan'):(loanDisplayName(e)||'Give Loan');
  const carry=Number(e.t||0)<=(CASH.dayStartT||0)?' • CARRY FORWARD - PREVIOUS DAY':'';
  const methodHtml=give?'':`<div style="font-weight:900;font-size:12px;color:#cbd5e1;margin:10px 0 7px">RETURNED BY</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px">
      <button type="button" data-boxmethod="cash" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CASH</button>
      <button type="button" data-boxmethod="magnetic" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CARD - Magnetic (RAK Bank)</button>
      <button type="button" data-boxmethod="network" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CARD - Network (Mashreq)</button>
    </div>
    <div style="font-size:12px;color:#cbd5e1;margin-top:8px">Card amount is already in that machine's Z report card total at shift close. It is not added again.</div>`;
  const ov=paymentPopup(give?'Repay Cash Loan':'Give Back Loan',
    name+' • Pending AED '+fmt(e.amount)+carry,
    `<label style="font-size:12px;color:#cbd5e1;font-weight:900">${give?'REPAY':'GIVE BACK'} AMOUNT (partial allowed)</label>
     <input id="loanBoxAmt" type="number" inputmode="decimal" value="${fmt(e.amount)}" style="width:100%;box-sizing:border-box;margin-top:6px;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">${methodHtml}`);
  let method='cash';
  const paint=()=>ov.querySelectorAll('[data-boxmethod]').forEach(b=>{const on=b.dataset.boxmethod===method;b.style.background=on?'#dcfce7':'#e2e8f0';b.style.color=on?'#15803d':'#334155';b.style.border=on?'2px solid #22c55e':'1px solid #94a3b8';});
  ov.querySelectorAll('[data-boxmethod]').forEach(b=>b.onclick=()=>{method=b.dataset.boxmethod;paint();});
  paint();
  document.getElementById('payPopupSave').onclick=async()=>{
    const saveBtn=document.getElementById('payPopupSave');
    if(saveBtn.disabled) return;
    const amt=round2(Number(document.getElementById('loanBoxAmt').value||0));
    if(!(amt>0)){document.getElementById('payPopupErr').textContent='Enter amount';return;}
    saveBtn.disabled=true;
    PENDING_LOAN_NOTIF=null;
    const msg=give?applyRepayCashLoan(idx,amt):applyGiveBackLoan(idx,amt,method);
    if(msg){PENDING_LOAN_NOTIF=null;saveBtn.disabled=false;document.getElementById('payPopupErr').textContent=msg;return;}
    ov.style.display='none';
    try{ await saveCash(); }catch(err){ PENDING_LOAN_NOTIF=null; throw err; }
    await flushPendingLoanNotif();
  };
  setTimeout(()=>document.getElementById('loanBoxAmt')?.focus(),60);
}
function ensureCashLayout(){
  const bd=document.getElementById('balanceDetails'); if(!bd) return;
  const rpb=document.getElementById('receivePaymentBtn');
  if(rpb){
    const d=document.createElement('div');
    d.id='openShiftStatus';
    d.className='w-full mt-1 h-11 rounded-full font-black text-[11px] flex items-center justify-center text-center';
    d.style.cssText='background:#dcfce7;color:#15803d;border:1px solid #86efac';
    d.textContent='No shift open';
    rpb.replaceWith(d);
  }
  if(bd.dataset.loanLayout) return;
  const openingVal=document.getElementById('mainCashTotal2');
  const totalVal=document.getElementById('expTotal');
  if(!openingVal||!totalVal) return;
  const openingBox=openingVal.parentElement, totalBox=totalVal.parentElement;
  if(!document.getElementById('paymentBalanceLine')){
    const bl=document.createElement('div');
    bl.id='paymentBalanceLine';
    bl.className='text-[11px] font-black text-slate-300';
    bl.textContent='BALANCE AED 0.00';
    openingBox.appendChild(bl);
  }
  const totalLabel=totalBox.querySelector('div');
  if(totalLabel) totalLabel.textContent='TOTAL EXPENSE';
  openingBox.classList.remove('mb-1.5'); totalBox.classList.remove('mb-1.5');
  const row1=document.createElement('div');
  row1.className='grid grid-cols-2 gap-1.5 mb-1.5';
  bd.insertBefore(row1,openingBox);
  row1.appendChild(openingBox); row1.appendChild(totalBox);
  const loanRow=document.createElement('div');
  loanRow.className='grid grid-cols-2 gap-1.5 mt-3 mb-1.5 text-center';
  loanRow.innerHTML=
    `<button type="button" onclick="openLoanDetails('give')" class="bg-slate-800 border border-amber-500/50 rounded-xl py-1 px-1"><div class="text-[10px] tracking-widest text-slate-400">🫴 LOAN TO GIVE</div><div id="loanToGiveAmt" class="font-black text-amber-400">0.00</div></button>`
    +`<button type="button" onclick="openLoanDetails('get')" class="bg-slate-800 border border-emerald-500/50 rounded-xl py-1 px-1"><div class="text-[10px] tracking-widest text-slate-400">🤲 LOAN TO GET</div><div id="loanToGetAmt" class="font-black text-emerald-400">0.00</div></button>`;
  // Loan boxes stay visible on the Payments page for staff and
  // admin (incl. previous-day carry-forward pending), not hidden
  // inside Opening Balance details.
  bd.after(loanRow);
  // Duplicate opening cell in the small grid is now redundant; keep Other Income below.
  const colPetty=document.getElementById('colPetty2'), colIncome=document.getElementById('colIncome2');
  if(colPetty&&colPetty.parentElement) colPetty.parentElement.style.display='none';
  if(colIncome&&colIncome.parentElement) colIncome.parentElement.style.gridColumn='1 / -1';
  bd.dataset.loanLayout='1';
}
function ensureCloseLayout(rec){
  const card=document.getElementById('closeCounterCard'); if(!card) return null;
  let dyn=document.getElementById('ccShiftDynamic');
  if(!dyn){ dyn=document.createElement('div'); dyn.id='ccShiftDynamic'; dyn.className='mb-3'; card.prepend(dyn); }
  const mkRow=(id,label,valId,color)=>{
    let row=document.getElementById(id);
    if(!row){
      row=document.createElement('div');
      row.id=id; row.className='flex justify-between mt-2 bg-slate-700/60 rounded-xl px-3 py-3';
      row.innerHTML=`<span class="font-bold text-sm">${label}</span><span id="${valId}" class="font-black ${color}">0.00</span>`;
    }
    return row;
  };
  const tempCreditRow=mkRow('ccTempCreditRow','TEMP CREDIT (GIVEN THIS SHIFT)','ccTempCredit','text-amber-400');
  const tempLoanRow=mkRow('ccTempLoanRow','TEMP LOAN (TAKEN THIS SHIFT)','ccTempLoan','text-red-400');
  if(tempCreditRow.querySelector('span')) tempCreditRow.querySelector('span').textContent='TEMP CREDIT (GIVEN THIS SHIFT)';
  if(tempLoanRow.querySelector('span')) tempLoanRow.querySelector('span').textContent='TEMP LOAN (TAKEN THIS SHIFT)';
  const expectedMainRow=mkRow('ccExpectedMainRow','EXPECTED MAIN CASH','ccExpectedMain','text-sky-400');
  const nextMainRow=mkRow('ccNextMainRow','MAIN CASH FOR NEXT SHIFT','ccNextMain','text-emerald-400');
  const changeInRow=mkRow('ccChangeInRow','COUNTER CHANGE CARRY FORWARD IN (AT SHIFT START)','ccChangeIn','text-slate-300');
  const changeCarryRow=mkRow('ccChangeCarryRow','COUNTER CHANGE CARRY FORWARD OUT','ccChangeCarry','text-amber-400');
  const totalCashRow=mkRow('ccTotalCashRow','TOTAL CASH','ccTotalCash','text-emerald-400');
  // Refresh labels in case a row element survived from an older layout.
  [[changeInRow,'COUNTER CHANGE CARRY FORWARD IN (AT SHIFT START)'],
   [expectedMainRow,'EXPECTED MAIN CASH'],[nextMainRow,'MAIN CASH FOR NEXT SHIFT'],
   [changeCarryRow,'COUNTER CHANGE CARRY FORWARD OUT'],[totalCashRow,'TOTAL CASH']]
   .forEach(([r,t])=>{ const sp=r&&r.querySelector('span'); if(sp) sp.textContent=t; });
  const oldDrawerRow=document.getElementById('ccDrawerChangeRow'); if(oldDrawerRow) oldDrawerRow.remove();
  let details=document.getElementById('ccPaymentsDetails');
  if(!details){ details=document.createElement('div'); details.id='ccPaymentsDetails'; details.className='mt-1 space-y-1'; }
  let cashier=document.getElementById('ccCashierLine');
  if(!cashier){ cashier=document.createElement('div'); cashier.id='ccCashierLine'; cashier.className='mt-3 text-center font-black text-sm text-slate-300'; }
  const byId=id=>document.getElementById(id);
  const labelOf=el=>el&&el.previousElementSibling&&el.previousElementSibling.tagName==='LABEL'?el.previousElementSibling:null;
  const ccChange=byId('ccChange'), ccCash=byId('ccCash'), ccMag=byId('ccCardMag'), ccNet=byId('ccCardNet'), ccSystem=byId('ccSystem');
  if(ccCash){ ccCash.placeholder='Main cash only - excl. counter change';
    const l=ccCash.previousElementSibling; if(l&&l.tagName==='LABEL') l.textContent='SHIFT CLOSING CASH (MAIN CASH)'; }
  if(ccChange){ const f=ccChange.parentElement, l=f&&f.previousElementSibling;
    if(l&&l.tagName==='LABEL') l.textContent='COUNTER CHANGE CARRY FORWARD OUT (SEPARATE - NEVER LESS)'; }
  const changeFlex=ccChange?ccChange.parentElement:null;
  const totalCardRow=byId('ccCardTotal')?byId('ccCardTotal').parentElement:null;
  const paymentsRow=byId('ccPaymentsLabel')?byId('ccPaymentsLabel').parentElement:null;
  const givenRow=byId('ccGiven')?byId('ccGiven').closest('div.flex'):null;
  let closeBtn=byId('ccCloseBtn');
  if(!closeBtn){
    closeBtn=[...card.querySelectorAll('button')].find(b=>(b.getAttribute('onclick')||'').includes('closeCounter'));
    if(closeBtn) closeBtn.id='ccCloseBtn';
  }
  const title=byId('ccCloseHeading')||[...card.children].find(el=>el!==dyn&&/CLOSE COUNTER|EDIT CLOSED SHIFT/.test(el.textContent||'')&&el.children.length===0);
  const mkGroup=id=>{ let g=document.getElementById(id);
    if(!g){ g=document.createElement('div'); g.id=id;
      g.className='mt-3 bg-slate-700/40 border border-slate-600 rounded-2xl px-3 py-3'; }
    return g; };
  const strip=row=>{ if(row){ row.classList.remove('bg-slate-700/60','mt-2','mt-3','px-3','py-3','rounded-xl'); row.classList.add('py-1.5'); } return row; };
  let openingGroup=document.getElementById('ccOpeningGroup');
  if(!openingGroup){ openingGroup=document.createElement('div'); openingGroup.id='ccOpeningGroup';
    openingGroup.className='mt-3 bg-slate-700/40 border border-slate-600 rounded-2xl px-3 py-3';
    openingGroup.innerHTML='<div id="ccOpeningTitle" class="font-black text-sm mb-2">OPENING SHIFT</div>'
      +'<label class="text-[11px] text-slate-400 font-bold">NAME</label>'
      +'<input id="ccOpenName" type="text" oninput="captureCcDraft()" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1 mb-2">'
      +'<div id="ccOpenWhen" class="text-[12px] text-slate-400 mb-2"></div>'
      +'<label class="text-[11px] text-slate-400 font-bold">COUNTER CHANGE CARRY FORWARD IN (OPENING)</label>'
      +'<input id="ccOpenChange" type="number" inputmode="decimal" oninput="captureCcDraft();updateOpeningTotal()" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1 mb-2">'
      +'<label class="text-[11px] text-slate-400 font-bold">GIVEN CASH (MAIN CASH TO COUNTER)</label>'
      +'<input id="ccOpenGiven" type="number" inputmode="decimal" oninput="captureCcDraft();updateOpeningTotal()" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">'
      +'<div class="flex justify-between py-2 mt-1"><span class="font-bold text-sm">TOTAL (GIVEN + CHANGE)</span><span id="ccOpenTotal" class="font-black text-emerald-400">0.00</span></div>'
      +'<button type="button" id="ccOpenSaveBtn" onclick="saveAdminWorkOpening()" class="w-full mt-1 py-3 rounded-2xl font-black hidden" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">💾 UPDATE OPENING</button>';
  }
  const cardGroup=mkGroup('ccCardGroup'), payGroup=mkGroup('ccPayGroup'),
        tcGroup=mkGroup('ccTempCreditGroup'), lessGroup=mkGroup('ccLessGroup');
  let tcDetails=document.getElementById('ccTempCreditDetails');
  if(!tcDetails){ tcDetails=document.createElement('div'); tcDetails.id='ccTempCreditDetails'; tcDetails.className='mt-1 space-y-1'; }
  [labelOf(ccMag),ccMag,labelOf(ccNet),ccNet,strip(totalCardRow)]
    .forEach(el=>{ if(el) cardGroup.appendChild(el); });
  [strip(paymentsRow),details].forEach(el=>{ if(el) payGroup.appendChild(el); });
  [strip(tempCreditRow),tcDetails].forEach(el=>{ if(el) tcGroup.appendChild(el); });
  [strip(givenRow),strip(tempLoanRow),strip(changeInRow),strip(expectedMainRow),strip(nextMainRow),strip(changeCarryRow),strip(totalCashRow)]
    .forEach(el=>{ if(el) lessGroup.appendChild(el); });
  // Single merged card: start shift above, then close counter sections.
  [dyn,openingGroup,title,labelOf(changeFlex),changeFlex,labelOf(ccCash),ccCash,cardGroup,
   payGroup,tcGroup,labelOf(ccSystem),ccSystem,lessGroup,cashier,byId('ccStatus'),closeBtn]
    .forEach(el=>{ if(el) card.appendChild(el); });
  return {card,dyn,details,tcDetails,cashier,givenRow,closeBtn,openingGroup,title};
}
function updateOpeningTotal(){ const el=document.getElementById('ccOpenTotal');
  if(el) el.textContent=fmt((Number(document.getElementById('ccOpenGiven')?.value||0)||0)+(Number(document.getElementById('ccOpenChange')?.value||0)||0)); }
function openingRecForClose(d){ return todayShiftStarts().find(x=>d.shiftStartT&&Number(x.t)===Number(d.shiftStartT))
  ||todayShiftStarts().find(x=>Number(x.shift)===Number(d.shift||0))||null; }
function renderCash(){
  captureCcDraft(); // typed Close Counter values survive tab/back/re-render
  paintTestMode();
  paintAdminWorkBanners();
  applyCashTabPermissions();
  const adminCtx=adminShiftContext();
  // z175 scope: staff read only their own shift (myScopeCtx);
  // admin selected shift = that shift; Admin Day Shift = all.
  const myCtx=adminCtx?null:myScopeCtx();
  const myRec=myCtx?myCtx.rec:null;
  const scopeOk=e=>adminCtx?inAdminShiftContext(e)
    :isAdminLike()?true:visibleCashEntry(e);
  // Loan history: staff = own today + carried pending + today's
  // own settle event; returned/repaid yesterday never shows.
  const loanHistOk=(e,kind)=>adminCtx?inAdminShiftContext(e)
    :isAdminLike()?true
    :(visibleCashEntry(e)||visibleCashEntry(e,kind));
  const closedShiftList=(CASH.counterCloses||[]).filter(d=>{
    if(adminCtx) return Number(d.t||0)>(CASH.dayStartT||0)
      &&Number(d.shift||0)===Number(adminCtx.shift)
      &&(!d.shiftStartT||!adminCtx.rec
        ||Number(d.shiftStartT)===Number(adminCtx.rec.t));
    if(isAdminLike()) return Number(d.t||0)>(CASH.dayStartT||0); // z176: past closes only in DAY AND SHIFT HISTORY
    return Number(d.t||0)>(CASH.dayStartT||0)&&!!CURRENT_STAFF
      &&String(shiftCloseOwnerName(d)||'').trim().toLowerCase()
        ===String(CURRENT_STAFF).trim().toLowerCase();
  });
  updateCashDateTime();
  const set=(id,v)=>{const el=document.getElementById(id); if(el) el.textContent=v;};
  ensureCashLayout();
  // Selected user shift opening is that shift's own givenCash (carry
  // petty entered at OPEN / shift start), never the day CASH.petty
  // of another shift. OPEN form shows its carry petty field value.
  // Staff opening is likewise their own shift's givenCash (z175),
  // never the day petty; Admin Day Shift keeps CASH.petty.
  const shiftOpening=adminCtx?(adminCtx.rec?Number(adminCtx.rec.givenCash||0):Number(ADMIN_OPEN_FORM&&ADMIN_OPEN_FORM.petty||0))
    :isAdminLike()?Number(CASH.petty||0)
    :(myRec?Number(myRec.givenCash||0):0);
  const openTxt='AED '+fmt(shiftOpening); set('mainCashTotal',openTxt); set('mainCashTotal2',openTxt);
  // Balance loan terms: pending taken/given in the scope shift
  // only (carried pending lives in the boxes, not this balance).
  const loanGiveCtx=adminCtx?(CASH.tempLoans||[]).filter(e=>!e.repaid&&inAdminShiftContext(e)).reduce((a,e)=>a+Number(e.amount||0),0)
    :isAdminLike()?tempIn()
    :(CASH.tempLoans||[]).filter(e=>!e.repaid&&Number(e.t||0)>(CASH.dayStartT||0)&&visibleCashEntry(e)).reduce((a,e)=>a+Number(e.amount||0),0);
  const loanGetCtx=adminCtx?(CASH.tempPays||[]).filter(e=>!e.returned&&inAdminShiftContext(e)).reduce((a,e)=>a+Number(e.amount||0),0)
    :isAdminLike()?tempOut()
    :(CASH.tempPays||[]).filter(e=>!e.returned&&Number(e.t||0)>(CASH.dayStartT||0)&&visibleCashEntry(e)).reduce((a,e)=>a+Number(e.amount||0),0);
  set('loanToGiveAmt',fmt(scopedPendingLoanTotal(CASH.tempLoans,'repaid')));
  set('loanToGetAmt',fmt(scopedPendingLoanTotal(CASH.tempPays,'returned')));
  const oss=document.getElementById('openShiftStatus');
  if(oss){
    oss.textContent=adminCtx?adminShiftHeading(adminCtx)
      :isAdminLike()?[1,2].map(n=>{ const r=shiftStartRec(n);
        const vis=(r&&r.adminWork&&!isShiftClosed(r))?null:r;
        return shiftStatusLine(n,vis); }).join(' • ')
      :(myRec?shiftStatusLine(myRec.shift,myRec):'🟠 NO SHIFT OPEN');
  }
  const totalExpAll=(CASH.expenses||[]).filter(e=>adminCtx?(!isAdminPaymentExpense(e)&&inAdminShiftContext(e))
    :isAdminLike()?true
    :(visibleCashEntry(e)&&!isAdminPaymentExpense(e))).reduce((a,e)=>a+Number(e.amount||0),0);
  const incCashCtx=adminCtx?incomeCashTotal((CASH.incomes||[]).filter(e=>inAdminShiftContext(e)))
    :isAdminLike()?incomeCashTotal()
    :incomeCashTotal((CASH.incomes||[]).filter(e=>visibleCashEntry(e)));
  const incInvoiceCtx=adminCtx?incomeInvoiceTotal((CASH.incomes||[]).filter(e=>entryShiftNo(e)===Number(adminCtx.shift)&&inAdminShiftContext(e)))
    :isAdminLike()?0
    :incomeInvoiceTotal((CASH.incomes||[]).filter(e=>visibleCashEntry(e)));
  set('paymentBalanceLine','BALANCE AED '+fmt((adminCtx||!isAdminLike())
    ?round2(shiftOpening+incCashCtx+incInvoiceCtx-totalExpAll+loanGiveCtx-loanGetCtx)
    :liveSummaryBalance()));
  set('colPetty',fmt(shiftOpening)); set('colIncome',fmt(incCashCtx)); set('expTotal',fmt(totalExpAll)); set('colPetty2',fmt(shiftOpening)); set('colIncome2',fmt(incCashCtx));
  updateIncomeFields(); updateAdminPayFields(); paintAdminDayShiftUI();
  const inc=[...(CASH.incomes||[])].filter(e=>scopeOk(e)).reverse();
  const row=(title,sub,amt,color)=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2"><div class="min-w-0"><div class="font-bold text-sm truncate">${escHtml(title)}</div><div class="text-[11px] text-slate-400">${escHtml(sub)}</div></div><div class="font-black ${color} shrink-0">${amt}</div></div>`;
  // TRANSACTION DETAILS: unified signed list (see
  // transactionDetailItems) - edit/delete open the same forms as
  // each entry's own tab.
  const txnItems=transactionDetailItems();
  const edb=document.getElementById('expenseDetailsBtn');
  if(edb) edb.textContent=(document.getElementById('expenseDetails')?.classList.contains('hidden')?'👁 VIEW ':'🙈 HIDE ')+'TRANSACTION DETAILS ('+txnItems.length+')';
  const scopeTag=e=>e.adminDayShift?' • ADMIN DAY SHIFT':(entryShiftNo(e)?' • SHIFT '+entryShiftNo(e):'');
  const editBtns=(editFn,delFn)=>`<button onclick="${editFn}" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button><button onclick="${delFn}" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button>`;
  const txnRow=(title,sub,signed,color,editFn,delFn,extra)=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2 items-center"><div class="min-w-0 flex-1"><div class="font-bold text-sm truncate">${escHtml(title)}</div><div class="text-[11px] text-slate-400">${escHtml(sub)}</div></div><div class="flex items-center gap-2 shrink-0"><div class="font-black ${color}">${signed<0?'-':'+'}${fmt(Math.abs(signed))}</div>${extra||''}${editBtns(editFn,delFn)}</div></div>`;
  const eh=document.getElementById('expenseHistory');
  if(eh){
    const html=txnItems.map(it=>{
      const e=it.e;
      if(it.kind==='expense'){
        const grp=expenseGroup(e), credit=grp==='CREDIT BILL PAYMENTS', auto=!!expenseAutoGroup(e.supplier);
        const sw=(auto||e.dayCloseExpense||e.adminPayment||e.supplierSupportInvoice)?'':`<label class="flex flex-col items-center gap-0.5 shrink-0" title="OFF = Cash Purchase, ON = Credit Bill Payment"><span class="text-[9px] font-black ${credit?'text-sky-300':'text-slate-400'}">${credit?'CREDIT':'CASH'}</span><button type="button" role="switch" aria-checked="${credit}" aria-label="Credit Bill Payment" onclick="toggleExpenseCredit(${it.idx})" style="width:46px;height:27px;border-radius:999px;padding:2px;background:${credit?'#34c759':'#64748b'};border:1px solid ${credit?'#248a3d':'#94a3b8'};display:flex;justify-content:${credit?'flex-end':'flex-start'};align-items:center"><span style="width:21px;height:21px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35)"></span></button></label>`;
        const editFn=e.supplierSupportInvoice?`editIncome(${e.linkedIncomeT})`:(e.adminPayment||e.dayCloseExpense)?`editAdminPaymentCash(${it.idx})`:`editExpense(${it.idx})`;
        const delFn=e.supplierSupportInvoice?`deleteIncome(${e.linkedIncomeT})`:(e.adminPayment||e.dayCloseExpense)?`deleteAdminPaymentCash(${it.idx})`:`deleteExpense(${it.idx})`;
        const tag=e.supplierSupportInvoice?'':e.adminPayment?(' • ADMIN PAYMENT (ADMIN DAY SHIFT) - '+adminCategoryLabel(e)+' • '+adminPaymentSourceLabel(e)):'';
        return txnRow((e.supplierSupportInvoice?supplierPaymentLabel(e):e.adminPayment?adminPaymentTitle(e):expenseTitle(e))+adminSuffix(e),
          (e.supplierSupportInvoice?supplierPaymentTag(e):grp)+tag+scopeTag(e)+(e.staffName?' • STAFF: '+e.staffName:'')+(e.payType?' • '+e.payType:'')+(e.remark?' • '+e.remark:'')+(e.loanName?' • CASH LOAN: '+e.loanName+' '+fmt(e.loanAmount):'')+' • '+new Date(e.t).toLocaleString(),
          it.signed,'text-red-400',editFn,delFn,sw);
      }
      if(it.kind==='income')
        return txnRow(incomeDetailLabel(e)+adminSuffix(e),
          (scopeTag(e)?scopeTag(e).replace(/^ • /,'')+' • ':'')+(e.remark&&e.category!=='Other'&&e.category!=='Supplier'?e.remark+' • ':'')+new Date(e.t).toLocaleString(),
          it.signed,'text-emerald-400',`editIncome(${e.t})`,`deleteIncome(${e.t})`);
      if(it.kind==='bankPay')
        return txnRow((e.adminPayment?adminPaymentTitle(e):(e.name||'Bank payment'))+adminSuffix(e),
          bankLabel(e.account)+' • '+(e.adminPayment?'ADMIN PAYMENT (ADMIN DAY SHIFT)':'BANK PAYMENT')+scopeTag(e)+' • '+new Date(e.t).toLocaleString(),
          it.signed,'text-violet-400',
          e.adminPayment?`editAdminPaymentBank(${e.t})`:`editBankPay(${e.t})`,
          e.adminPayment?`deleteAdminPaymentBank(${e.t})`:`deleteBankPay(${e.t})`);
      if(it.kind==='bankMain')
        return txnRow('Bank to Shop (Cash)'+adminSuffix(e),
          bankLabel(e.account)+(e.dayCloseBank?' • MAIN / DAY CLOSE CASH':scopeTag(e))+(e.by?' • '+e.by:'')+' • '+new Date(e.t).toLocaleString(),
          it.signed,'text-sky-400',`editBankMain(${e.t})`,`deleteBankMain(${e.t})`);
      const carry=(Number(e.t||0)<=(CASH.dayStartT||0))?' • CARRY FORWARD - PREVIOUS DAY':'';
      if(it.kind==='give')
        return txnRow('Give Loan - '+loanDisplayName(e)+adminSuffix(e),
          'GIVE LOAN'+scopeTag(e)+carry+' • '+(e.returned?'RETURNED':'PENDING')+' • '+new Date(e.t).toLocaleString(),
          it.signed,'text-amber-400',`editTempPay(${it.idx})`,`deleteTempPay(${it.idx})`);
      if(it.kind==='giveback')
        return txnRow('Give Back Loan - '+loanDisplayName(e)+adminSuffix(e),
          'GIVE BACK LOAN'+(e.returnedAdminDayShift?' • ADMIN DAY SHIFT':(e.returnedShift?' • SHIFT '+e.returnedShift:''))+carry+returnedMethodSuffix(e)+' • '+new Date(e.returnedT).toLocaleString(),
          it.signed,'text-emerald-400',`editTempPay(${it.idx})`,`deleteGiveBack(${it.idx})`);
      if(it.kind==='get')
        return txnRow('Get Cash Loan - '+displayCounterName(e.name)+adminSuffix(e),
          'GET CASH LOAN'+scopeTag(e)+carry+' • '+(e.repaid?'REPAID':'PENDING')+' • '+new Date(e.t).toLocaleString(),
          it.signed,'text-emerald-400',`editTempLoan(${it.idx})`,`deleteTempLoan(${it.idx})`);
      return txnRow('Repay Cash Loan - '+displayCounterName(e.name)+adminSuffix(e),
        'REPAY CASH LOAN'+(e.repaidAdminDayShift?' • ADMIN DAY SHIFT':(e.repaidShift?' • SHIFT '+e.repaidShift:''))+carry+' • '+new Date(e.repaidT).toLocaleString(),
        it.signed,'text-red-400',`editTempLoan(${it.idx})`,`deleteTempLoanRepay(${it.idx})`);
    }).join('');
    const net=transactionNetTotal(txnItems);
    eh.innerHTML=(html||'<div class="text-center text-slate-400 text-sm py-4">No transactions</div>')
      +(txnItems.length?`<div class="flex justify-between font-black ${net<0?'text-red-400':'text-emerald-400'} border-t border-slate-700 pt-2 px-1"><span>NET OF LISTED TRANSACTIONS</span><span>${net<0?'-':'+'}AED ${fmt(Math.abs(net))}</span></div>`:'');
  }
  const ih=document.getElementById('incomeHistory');
  if(ih) ih.innerHTML=(inc.length?inc.map(e=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2 items-center"><div class="min-w-0"><div class="font-bold text-sm truncate">${escHtml(incomeDetailLabel(e)+adminSuffix(e))}</div><div class="text-[11px] text-slate-400">${e.remark&&e.category!=='Other'&&e.category!=='Supplier'?escHtml(e.remark)+' • ':''}${new Date(e.t).toLocaleString()}</div></div><div class="flex items-center gap-1.5 shrink-0"><div class="font-black text-emerald-400">+${fmt(e.amount)}</div><button onclick="editIncome(${e.t})" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button><button onclick="deleteIncome(${e.t})" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button></div></div>`).join(''):'<div class="text-center text-slate-400 text-sm py-4">No income</div>')
    +`<div class="flex justify-between font-black text-emerald-400 border-t border-slate-700 pt-2"><span>OTHER INCOME TOTAL</span><span>AED ${fmt(incomeGrossTotal(inc))}</span></div>`;
  const aph=document.getElementById('adminPayHistory');
  if(aph){ const adm=adminPaymentEntries();
    aph.innerHTML=(adm.length?adm.map(e=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2 items-center"><div class="min-w-0"><div class="font-bold text-sm truncate">${escHtml(adminPaymentTitle(e)+adminSuffix(e))}</div><div class="text-[11px] text-slate-400">${escHtml(adminCategoryLabel(e))} • ${escHtml(adminPaymentSourceLabel(e))} • ADMIN DAY SHIFT${e.expenseClass?' • '+escHtml(e.expenseClass):''}${e.staffName?' • STAFF: '+escHtml(e.staffName):''}${e.payType?' • '+escHtml(e.payType):''}${e.remark?' • '+escHtml(e.remark):''} • ${new Date(e.t).toLocaleString()}</div></div><div class="flex items-center gap-1.5 shrink-0"><div class="font-black text-red-400">-${fmt(e.amount)}</div><button onclick="${e._list==='bank'?`editAdminPaymentBank(${e.t})`:`editAdminPaymentCash(${e._idx})`}" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button><button onclick="${e._list==='bank'?`deleteAdminPaymentBank(${e.t})`:`deleteAdminPaymentCash(${e._idx})`}" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button></div></div>`).join(''):'<div class="text-center text-slate-400 text-sm py-4">No Admin Day Shift payments</div>')
      +`<div class="flex justify-between text-[12px] font-bold text-slate-300 border-t border-slate-700 pt-2"><span>Cash Total</span><span>AED ${fmt(adm.reduce((a,e)=>a+adminCashAmt(e),0))}</span></div>`
      +`<div class="flex justify-between text-[12px] font-bold text-slate-300"><span>Bank Total</span><span>AED ${fmt(adm.reduce((a,e)=>a+adminBankAmt(e),0))}</span></div>`
      +`<div class="flex justify-between font-black text-red-400 pt-1"><span>ADMIN PAYMENTS (ADMIN DAY SHIFT) TOTAL</span><span>AED ${fmt(adm.reduce((a,e)=>a+Number(e.amount||0),0))}</span></div>`;
  }
  const ch=document.getElementById('cashHistory');
  if(ch){
    const all=[...(CASH.expenses||[]).filter(e=>adminCtx?(!isAdminPaymentExpense(e)&&inAdminShiftContext(e)):isAdminLike()?true:(visibleCashEntry(e)&&!isAdminPaymentExpense(e))).map(e=>({...e,kind:'exp'})),...(CASH.incomes||[]).filter(e=>scopeOk(e)).map(e=>({...e,kind:'inc'})),...(CASH.transfers||[]).filter(e=>scopeOk(e)).map(e=>({...e,kind:'tr'})),...(CASH.counterAdds||[]).filter(e=>scopeOk(e)).map(e=>({...e,kind:'add'}))].sort((a,b)=>b.t-a.t);
    if(adminCtx&&adminCtx.rec&&!all.some(e=>e.kind==='add'&&Number(e.t)===Number(adminCtx.rec.t)))
      all.push({kind:'add',shift:adminCtx.shift,amount:Number(adminCtx.rec.givenCash||0),t:adminCtx.rec.t});
    all.sort((a,b)=>b.t-a.t);
    ch.innerHTML=all.length?all.map(e=>e.kind==='exp'
      ? row((e.supplierSupportInvoice?supplierPaymentLabel(e):e.adminPayment?adminPaymentTitle(e):expenseTitle(e))+adminSuffix(e),(e.supplierSupportInvoice?supplierPaymentTag(e)+' • ':e.adminPayment?'ADMIN PAYMENT (ADMIN DAY SHIFT) • '+adminPaymentSourceLabel(e)+' • ':'')+(e.staffName?'STAFF: '+e.staffName+' • ':'')+new Date(e.t).toLocaleString(),'-'+fmt(e.amount),'text-red-400')
      : e.kind==='add'
      ? row('CASH TO COUNTER (SHIFT '+(e.shift||2)+')'+adminSuffix(e),'Given Cash • '+new Date(e.t).toLocaleString(),'+'+fmt(e.amount),'text-sky-400')
      : e.kind==='tr'
      ? row(e.type==='shift2'?'Add Counter Shift 2 (old)':'Counter (old transfer)','Counter • '+new Date(e.t).toLocaleString(),'+'+fmt(e.amount),'text-sky-400')
      : row(incomeDetailLabel(e)+adminSuffix(e),new Date(e.t).toLocaleString(),'+'+fmt(e.amount),'text-emerald-400')).join('')
      :'<div class="text-center text-slate-400 text-sm py-4">No entries</div>';
  }
  const trh=document.getElementById('transferHistory');
  if(trh) trh.innerHTML=(CASH.transfers||[]).filter(e=>scopeOk(e)).length?[...CASH.transfers].filter(e=>scopeOk(e)).reverse().map(e=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2 items-center"><div class="min-w-0"><div class="font-bold text-sm">${(e.type==='shift2'?'Add Counter Shift 2 (old)':'Counter (old transfer)')+adminSuffix(e)}</div><div class="text-[11px] text-slate-400">${new Date(e.t).toLocaleString()}</div></div><div class="flex items-center gap-2 shrink-0"><div class="font-black text-sky-400">+${fmt(e.amount)}</div><button onclick="editTransfer(${e.t})" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button><button onclick="deleteTransfer(${e.t})" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button></div></div>`).join(''):'<div class="text-center text-slate-400 text-sm py-3">No entries</div>';
  const tph=document.getElementById('tempPayHistory');
  if(tph) tph.innerHTML=(CASH.tempPays||[]).some(e=>loanHistOk(e,'return'))?(CASH.tempPays||[]).map((e,i)=>({...e,idx:i})).filter(e=>loanHistOk(e,'return')).reverse().map(e=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2 items-center ${e.returned?'opacity-50':''}"><div class="min-w-0"><div class="font-bold text-sm truncate">Give Loan - ${escHtml(loanDisplayName(e)+adminSuffix(e))}</div><div class="text-[11px] text-slate-400">${e.returned?'RETURNED'+escHtml(returnedMethodSuffix(e)):(e.t<(CASH.dayStartT||0)?'PENDING - CARRIED':'PENDING')} • ${new Date(e.t).toLocaleString()}</div></div><div class="flex items-center gap-2 shrink-0"><div class="font-black text-amber-400">-${fmt(e.amount)}</div>${e.returned?'':`<button onclick="returnTempPay(${e.idx})" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 font-black text-[11px]">RETURNED</button>`}${(!isAdminLike()&&Number(e.t||0)<=(CASH.dayStartT||0)&&!e.returned)?'':`<button onclick="editTempPay(${e.idx})" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button>`}${(!isAdminLike()&&Number(e.t||0)<=(CASH.dayStartT||0))?'':`<button onclick="deleteTempPay(${e.idx})" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button>`}</div></div>`).join(''):'<div class="text-center text-slate-400 text-sm py-3">No loans given</div>';
  const tlh=document.getElementById('tempLoanHistory');
  if(tlh) tlh.innerHTML=(CASH.tempLoans||[]).some(e=>loanHistOk(e,'repay'))?(CASH.tempLoans||[]).map((e,i)=>({...e,idx:i})).filter(e=>loanHistOk(e,'repay')).reverse().map(e=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2 items-center ${e.repaid?'opacity-50':''}"><div class="min-w-0"><div class="font-bold text-sm truncate">Get Cash Loan - ${escHtml(displayCounterName(e.name)+adminSuffix(e))}</div><div class="text-[11px] text-slate-400">${e.repaid?'REPAID':(e.t<(CASH.dayStartT||0)?'PENDING - CARRIED':'PENDING')} • ${new Date(e.t).toLocaleString()}</div></div><div class="flex items-center gap-2 shrink-0"><div class="font-black text-emerald-400">+${fmt(e.amount)}</div>${e.repaid?'':`<button onclick="repayTempLoan(${e.idx})" class="px-2.5 py-1.5 rounded-lg bg-red-600 font-black text-[11px]">REPAID</button>`}${(!isAdminLike()&&Number(e.t||0)<=(CASH.dayStartT||0)&&!e.repaid)?'':`<button onclick="editTempLoan(${e.idx})" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button>`}${(!isAdminLike()&&Number(e.t||0)<=(CASH.dayStartT||0))?'':`<button onclick="deleteTempLoan(${e.idx})" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button>`}</div></div>`).join(''):'<div class="text-center text-slate-400 text-sm py-3">No cash loans taken</div>';
  set('otherBankBalance','AED '+fmt(bankTotal())); set('otherBankTotal','Total Bank Balance AED '+fmt(bankTotal())); set('otherBankMag','Magnetic (RAK Bank) AED '+fmt(bankBal('magnetic'))); set('otherBankNet','Network (Mashreq) AED '+fmt(bankBal('network')));
  const bbMag=document.getElementById('bankBalMagInput'), bbNet=document.getElementById('bankBalNetInput');
  if(bbMag&&bbNet&&document.activeElement!==bbMag&&document.activeElement!==bbNet){
    bbMag.value=fmt(bankBal('magnetic')); bbNet.value=fmt(bankBal('network'));
  }
  const bph=document.getElementById('bankPayHistory');
  if(bph) bph.innerHTML=(CASH.bankPayments||[]).filter(e=>adminCtx?(!e.adminPayment&&inAdminShiftContext(e)):isAdminLike()?true:(!e.adminPayment&&visibleCashEntry(e))).length?[...CASH.bankPayments].filter(e=>adminCtx?(!e.adminPayment&&inAdminShiftContext(e)):isAdminLike()?true:(!e.adminPayment&&visibleCashEntry(e))).reverse().map(e=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2 items-center"><div class="min-w-0"><div class="font-bold text-sm truncate">${escHtml((e.adminPayment?adminPaymentTitle(e):(e.name||'Bank payment'))+adminSuffix(e))}</div><div class="text-[11px] text-slate-400">${bankLabel(e.account)} • ${e.adminPayment?'ADMIN PAYMENT (ADMIN DAY SHIFT)':'BANK PAYMENT'} • ${new Date(e.t).toLocaleString()}</div></div><div class="flex items-center gap-1.5 shrink-0"><div class="font-black text-violet-400">-${fmt(e.amount)}</div><button onclick="${e.adminPayment?`editAdminPaymentBank(${e.t})`:`editBankPay(${e.t})`}" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button><button onclick="${e.adminPayment?`deleteAdminPaymentBank(${e.t})`:`deleteBankPay(${e.t})`}" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button></div></div>`).join(''):'<div class="text-center text-slate-400 text-sm py-3">No bank payments</div>';
  const bmh=document.getElementById('bankMainHistory');
  if(bmh) bmh.innerHTML=(CASH.bankMainEntries||[]).filter(e=>scopeOk(e)).length?[...CASH.bankMainEntries].filter(e=>scopeOk(e)).reverse().map(e=>`<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex justify-between gap-2 items-center"><div class="min-w-0"><div class="font-bold text-sm">Bank to Shop (Cash)${adminSuffix(e)}</div><div class="text-[11px] text-slate-400">${bankLabel(e.account)}${e.dayCloseBank?' • MAIN / DAY CLOSE CASH':e.shift?' • SHIFT '+e.shift:e.adminDayShift?' • ADMIN SHIFT - DAY':''}${e.by?' • '+escHtml(e.by):''} • ${new Date(e.t).toLocaleString()}</div></div><div class="flex items-center gap-1.5 shrink-0"><div class="font-black text-sky-400">+${fmt(e.amount)}</div><button onclick="editBankMain(${e.t})" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button><button onclick="deleteBankMain(${e.t})" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button></div></div>`).join(''):'<div class="text-center text-slate-400 text-sm py-3">No entries</div>';
  const oh=document.getElementById('otherHistory');
  if(oh){
    const all=[...(CASH.incomes||[]).filter(e=>scopeOk(e)).map(e=>({t:e.t,title:incomeDetailLabel(e)+adminSuffix(e),sub:'',amt:'+'+fmt(e.amount),c:'text-emerald-400'})),
      ...(CASH.transfers||[]).filter(e=>scopeOk(e)).map(e=>({t:e.t,title:e.type==='shift2'?'Add Counter Shift 2 (old)':'Counter (old transfer)',sub:'Counter',amt:'+'+fmt(e.amount),c:'text-sky-400'})),
      ...(CASH.counterAdds||[]).filter(e=>scopeOk(e)).map(e=>({t:e.t,title:'CASH TO COUNTER (SHIFT '+(e.shift||2)+')'+adminSuffix(e),sub:'Given Cash',amt:'+'+fmt(e.amount),c:'text-sky-400'})),
      ...(CASH.bankPayments||[]).filter(e=>adminCtx?(!e.adminPayment&&inAdminShiftContext(e)):isAdminLike()?true:(!e.adminPayment&&visibleCashEntry(e))).map(e=>({t:e.t,title:(e.adminPayment?adminPaymentTitle(e):(e.name||'Bank payment'))+adminSuffix(e),sub:(e.adminPayment?'ADMIN PAYMENT (ADMIN DAY SHIFT) • ':'BANK PAYMENT • ')+bankLabel(e.account),amt:'-'+fmt(e.amount),c:'text-violet-400'})),
      ...((isAdminLike()&&!adminCtx)?(CASH.expenses||[]).filter(isAdminPaymentExpense):[]).map(e=>({t:e.t,title:adminPaymentTitle(e)+adminSuffix(e),sub:'ADMIN PAYMENT (ADMIN DAY SHIFT) • '+adminPaymentSourceLabel(e),amt:'-'+fmt(e.amount),c:'text-red-400'}))].sort((a,b)=>b.t-a.t);
    oh.innerHTML=all.length?all.map(e=>row(e.title,(e.sub?e.sub+' • ':'')+new Date(e.t).toLocaleString(),e.amt,e.c)).join(''):'<div class="text-center text-slate-400 text-sm py-3">No entries</div>';
  }
  const cs=document.getElementById('closeSummary');
  if(cs){
    // z165: 6 page tabs only; zero/no-entry lines hidden (panel
    // builder). Shortcuts show on DAY CLOSE only (z167; ADMIN
    // SHIFT is details only); physical
    // cash (last), CLOSE DAY and PRINT/SHARE only on DAY CLOSE. The
    // physical input/shortcuts/buttons are static HTML nodes toggled
    // here, never re-created, so the physical draft and its status
    // listener survive every re-render.
    const R=pettyReport();
    // Rescue the static shortcut/physical nodes before replacing
    // the accordion HTML (they live inside the open section), so
    // the physical draft and listeners survive every re-render.
    const sc0=document.getElementById('dayCloseShortcuts');
    const pb0=document.getElementById('dayClosePhysicalBox');
    if(sc0&&cs.contains(sc0)) cs.parentElement.appendChild(sc0);
    if(pb0&&cs.contains(pb0)) cs.parentElement.appendChild(pb0);
    cs.innerHTML=cdAccordionHtml(closeDayModelLive(R),CLOSE_DAY_PAGE_TAB,
      'setCloseDayPageTab',{physicalMode:'live',live:true});
    const sc=document.getElementById('dayCloseShortcuts');
    const scSlot=document.getElementById('cdShortcutsSlot');
    if(sc&&scSlot) scSlot.appendChild(sc);
    if(sc) sc.style.display=scSlot?'':'none';
    const pb=document.getElementById('dayClosePhysicalBox');
    const pbSlot=document.getElementById('cdPhysicalSlot');
    if(pb&&pbSlot) pbSlot.appendChild(pb);
    if(pb) pb.style.display=pbSlot?'':'none';
    const rb=document.getElementById('dayCloseReportBtns');
    if(rb) rb.style.display=pbSlot?'':'none';
  }
  const pcs=document.getElementById('physicalCashStatus'), cdb=document.getElementById('closeDayBtn');
  if(pcs||cdb){
    const st=physicalCashState();
    if(pcs){
      // Status box shows only after physical cash is entered:
      // expected, physical and SHORT / EXCESS / MATCHED amount.
      if(!st.entered){ pcs.textContent=''; pcs.className='hidden'; }
      else {
        const base='Expected Main Cash AED '+fmt(st.book)+' • Physical Main Cash AED '+fmt(st.phys)+' • Counter Change Carry Forward AED '+fmt(st.counterChangeCarryForward)+' • Total Cash AED '+fmt(st.totalCash)+' • ';
        if(st.matched){ pcs.textContent=base+'✅ MATCHED'; pcs.className='mt-3 text-center font-black rounded-xl py-3 bg-emerald-600'; }
        else if(st.diff<0){ pcs.textContent=base+'🔴 SHORT AED '+fmt(-st.diff); pcs.className='mt-3 text-center font-black rounded-xl py-3 bg-red-700'; }
        else { pcs.textContent=base+'🟡 EXCESS AED '+fmt(st.diff); pcs.className='mt-3 text-center font-black rounded-xl py-3 bg-amber-500 text-slate-900'; }
      }
    }
    // CLOSE DAY allowed with physical entered (>=0) even if SHORT/EXCESS; blank blocks.
    if(cdb){ cdb.disabled=!st.entered; cdb.classList.toggle('opacity-40',!st.entered); }
  }
  const pa=document.getElementById('pettyAddAmt'), pb=document.getElementById('pettyAddBtn');
  if(pa&&pb){
    const locked=!!CASH.dayOpen;
    pa.disabled=locked; pb.disabled=locked;
    pa.classList.toggle('opacity-40',locked); pb.classList.toggle('opacity-40',locked);
    pa.placeholder=locked?'Day open - counter cash locked':'Previous day total cash';
    const box=document.getElementById('pettyAddBox'); if(box) box.classList.toggle('hidden',locked);
    if(!locked&&hasPrevDayClose()&&pa.value.trim()===''&&document.activeElement!==pa) pa.value=fmt(CASH.petty);
  }
  set('adminPettyCurrent',fmt(CASH.petty));
  renderAdminShiftControls();
  const admAvail=document.getElementById('admAvailableLine');
  if(admAvail&&isAdminLike()&&document.getElementById('admCategory')?.value!=='Loan'){
    const editingAdm=(CASH_EDIT&&['adminPayCash','adminPayBank'].includes(CASH_EDIT.kind))?cashEditEntry():null;
    admAvail.textContent='Available cash: AED '+fmt(availableClosingCash(editingAdm));
  }
  // Admin Daily Sale section: shift start difference(s), admin only.
  const admStartDiffs=isAdminLike()?shiftStartDiffs():[];
  let admDiffEl=document.getElementById('adminShiftStartDiff');
  if(admStartDiffs.length){
    if(!admDiffEl){
      admDiffEl=document.createElement('div'); admDiffEl.id='adminShiftStartDiff';
      const anchor=document.getElementById('adminBankTotal')||document.getElementById('adminSecPetty');
      if(anchor&&anchor.id==='adminSecPetty') anchor.appendChild(admDiffEl);
      else if(anchor) anchor.insertAdjacentElement('afterend',admDiffEl);
      else admDiffEl=null;
    }
    if(admDiffEl){
      admDiffEl.className='mt-2 rounded-xl px-3 py-2 text-[12px] font-black';
      admDiffEl.style.cssText='background:#fef3c7;color:#92400e;border:1px solid #f59e0b';
      admDiffEl.innerHTML=admStartDiffs.map(r=>'⚠️ '+escHtml(shiftStartDiffLine(r))).join('<br>');
    }
  } else if(admDiffEl) admDiffEl.remove();
  const actRec=activeShiftRec(), pauRecs=pausedShiftRecs();
  // VIEW ONLY overlay (admin): validated every render; a stale view
  // (day closed / shift gone / no longer admin) drops silently.
  let viewRec=null, viewClose=null;
  if(ADMIN_VIEW){
    if(!isAdminLike()) ADMIN_VIEW=null;
    else{
      viewRec=shiftStartRec(ADMIN_VIEW.shift);
      if(!viewRec||Number(viewRec.t)!==Number(ADMIN_VIEW.startT)){ ADMIN_VIEW=null; viewRec=null; }
      else viewClose=isShiftClosed(viewRec)?shiftCloseRec(viewRec):null;
    }
  }
  const viewMode=!!viewRec;
  { // Open shift only: TEMPORARY CLOSE takes the other shift button's place.
    const row1=document.getElementById('startShift1Btn')?.parentElement;
    let tcb=document.getElementById('tempCloseShiftBtn');
    if(actRec&&row1&&!viewMode&&!(ADMIN_WORK&&Number(ADMIN_WORK.startT)!==Number(actRec.t))){
      if(!tcb){ tcb=document.createElement('button'); tcb.id='tempCloseShiftBtn'; tcb.type='button';
        tcb.className='flex-1 py-3 rounded-full font-black text-xs';
        tcb.onclick=()=>temporaryCloseShift(); row1.appendChild(tcb); }
      tcb.className='flex-1 py-3 rounded-full font-black text-xs';
      tcb.style.cssText='background:#dcfce7;color:#166534;border:1px solid #86efac';
      tcb.style.display=''; tcb.textContent='⏸ CLOSE TEMPORARY';
    } else if(tcb) tcb.style.display='none';
    if(tcb&&ADMIN_WORK&&actRec&&Number(ADMIN_WORK.startT)!==Number(actRec.t)) tcb.style.display='none';
    [1,2].forEach(n=>{ const st=document.getElementById('startShift'+n+'Status');
      if(st) st.style.display=(actRec&&Number(actRec.shift)!==n)?'none':''; });
  }
  const editClose=viewMode?viewClose:(EDIT_SHIFT_T?(CASH.counterCloses||[]).find(x=>x.t===EDIT_SHIFT_T)||null:null);
  if(!viewMode&&EDIT_SHIFT_T&&!editClose) EDIT_SHIFT_T=null;
  const editRec=editClose?(todayShiftStarts().find(x=>editClose.shiftStartT&&Number(x.t)===Number(editClose.shiftStartT))
    ||todayShiftStarts().find(x=>Number(x.shift)===Number(editClose.shift||0))
    ||{shift:editClose.shift||1,name:editClose.cashier||editClose.shiftName||'',t:editClose.shiftStartT||editClose.t}):null;
  const awRec=adminWorkRec();
  const openRec=viewMode?viewRec:(editRec||awRec||actRec||pauRecs[0]||null);
  // z159 admin gate: Close Counter initially shows ONLY the ADMIN
  // SHIFT WORK two rows. The lower LIVE SHIFT section (start card +
  // close form + closed-shifts list) appears for admin only after
  // VIEW (read-only), EDIT (ADMIN WORKING) or OPEN (open panel) is
  // pressed; EXIT VIEW / EXIT ADMIN WORK / cancel OPEN returns to
  // the two rows. A closed-shift edit in progress also reveals it
  // so UPDATE stays reachable. Staff are never gated.
  const adminCounterGated=isAdminLike()&&!!CASH.dayOpen&&!viewMode
    &&!ADMIN_WORK&&!ADMIN_OPEN_FORM&&!editClose&&ADMIN_ENTRY!=='admin';
  {
    const gateCard=document.getElementById('adminCounterShiftCard');
    if(gateCard) gateCard.classList.toggle('hidden',!(adminCtx&&adminCtx.mode==='openForm'));
    if(adminCounterGated){
      const ssc=document.getElementById('startShiftCard');
      if(ssc) ssc.classList.add('hidden');
      const ccc=document.getElementById('closeCounterCard');
      if(ccc) ccc.classList.add('hidden');
      const csh2=document.getElementById('closedShiftsHeading');
      if(csh2) csh2.classList.add('hidden');
      const ch2=document.getElementById('counterHistory');
      if(ch2) ch2.classList.add('hidden');
    }
  }
  { const ssc0=document.getElementById('startShiftCard');
    if(ssc0){ const head0=ssc0.querySelector(':scope > div');
      const btnRow0=document.getElementById('startShift1Btn')?.parentElement;
      [head0,btnRow0].forEach(el=>{ if(el) el.style.display=adminCtx?'none':''; }); } }
  [1,2].forEach(n=>{ const recAll=shiftStartRec(n);
    const rec=(recAll&&recAll.adminWork&&!isShiftClosed(recAll)&&!isAdminLike())?null:recAll;
    const btn=document.getElementById('startShift'+n+'Btn'); const st=document.getElementById('startShift'+n+'Status');
    const closed=rec&&isShiftClosed(rec);
    if(btn){
      // One active shift blocks starting the other (button hidden).
      // A temporary adminWork start never blocks the other shift and
      // is not shown to staff at all.
      btn.style.display=(adminCtx||(!rec&&actRec))?'none':'';
      btn.disabled=!!rec||!!ADMIN_WORK||viewMode;
      btn.textContent=!rec?'▶ START LIVE SHIFT '+n
        :shiftStatusLine(n,!canFullCloseShift(rec)?{...rec,name:''}:rec);
      btn.style.opacity=rec?'0.65':'1';
    }
    if(st){
      st.style.display=adminCtx?'none':'';
      if(!rec) st.textContent=shiftStatusLine(n,null);
      else if(!canFullCloseShift(rec)) st.textContent=shiftStatusLine(n,{...rec,name:''});
      else st.textContent=shiftStatusLine(n,rec)+' • '+new Date(rec.t).toLocaleString()+' • Change AED '+fmt(rec.counterChange)+' • Given AED '+fmt(rec.givenCash)
        +(rec.adminWork&&!closed?' • ADMIN WORK (staff cannot see this temporary open)':'')
        +(rec.paused&&rec.tempClose?' • Temporary closed by '+(rec.tempClose.by||'')+' • Main Cash AED '+fmt(tempMainCash(rec.tempClose))+' • Counter Change Carry Forward OUT AED '+fmt(rec.tempClose.change)+' • Total Cash AED '+fmt(tempMainCash(rec.tempClose)+Number(rec.tempClose.change||0))+' • Magnetic (RAK Bank) AED '+fmt(rec.tempClose.mag)+' • Network (Mashreq) AED '+fmt(rec.tempClose.net)+(rec.tempClose.system!=null?' • SYSTEM SALE AED '+fmt(rec.tempClose.system):''):'');
    } });
  const closeCounterCard=document.getElementById('closeCounterCard');
  const adminDayOtherRec=isAdminLike()&&!adminCtx&&ADMIN_ENTRY==='admin'&&openRec&&!shiftOwnerIsMe(openRec);
  if(closeCounterCard) closeCounterCard.classList.toggle('hidden',!openRec||adminCounterGated||adminDayOtherRec||!!(adminCtx&&adminCtx.mode==='openForm'));
  const closedShiftsHeading=document.getElementById('closedShiftsHeading');
  if(closedShiftsHeading) closedShiftsHeading.classList.toggle('hidden',adminCounterGated||!closedShiftList.length);
  // Day closed (after Close Day / fresh): CLOSE COUNTER tab shows the
  // single DAY OPEN button only. After Day Open, START LIVE SHIFT (Shift 1
  // first) and the close screen show as before.
  const counterDayBtn=document.getElementById('counterDayOpenBtn');
  if(counterDayBtn) counterDayBtn.classList.toggle('hidden',!!CASH.dayOpen||!!editClose);
  const startShiftCard=document.getElementById('startShiftCard');
  if(startShiftCard) startShiftCard.classList.toggle('hidden',adminCounterGated||!!(adminCtx&&adminCtx.mode==='openForm')||(!CASH.dayOpen&&!editClose));
  if(!CASH.dayOpen&&!editClose){
    if(closeCounterCard) closeCounterCard.classList.add('hidden');
    if(closedShiftsHeading) closedShiftsHeading.classList.add('hidden');
    const ch=document.getElementById('counterHistory'); if(ch) ch.classList.add('hidden');
  } else {
    const ch=document.getElementById('counterHistory');
    if(ch) ch.classList.toggle('hidden',adminCounterGated||!closedShiftList.length);
    if(adminCounterGated){
      const ssc=document.getElementById('startShiftCard');
      if(ssc) ssc.classList.add('hidden');
      const csh2=document.getElementById('closedShiftsHeading');
      if(csh2) csh2.classList.add('hidden');
    }
  }
  const ccCalc=editClose?shiftCalc(ctxForClose(editClose,Math.max(0,dayShifts().findIndex(x=>x.t===editClose.t)),CASH.dayStartT||0)):(openRec?shiftCalc(ctxForRec(openRec,null)):currentShiftCalc());
  const ccN=openRec?Number(openRec.shift):(activeShiftRec()?Number(activeShiftRec().shift):1);
  const layout=openRec?ensureCloseLayout(openRec):null;
  if(layout&&openRec){
    const showOpening=viewMode||!!editClose||!!(ADMIN_WORK&&awRec&&openRec.t===awRec.t);
    if(layout.openingGroup&&!showOpening) layout.openingGroup.style.display='none';
    ['ccOpenChange','ccOpenGiven'].forEach(id=>{ const el=document.getElementById(id);
      if(el){ el.readOnly=shiftOpenLocked(); el.classList.toggle('opacity-70',shiftOpenLocked()); } });
    const openSaveBtn0=document.getElementById('ccOpenSaveBtn');
    if(openSaveBtn0) openSaveBtn0.classList.toggle('hidden',viewMode||!(ADMIN_WORK&&awRec&&openRec.t===awRec.t));
    const mine=viewMode||!!editClose||!!(awRec&&openRec.t===awRec.t)||canFullCloseShift(openRec);
    // Other user's open shift: only "Shift N not closed", no details/payments.
    [...layout.card.children].forEach(el=>{
      if(el===layout.dyn) { el.style.display=''; return; }
      if(el===layout.openingGroup){ el.style.display=showOpening?'':'none'; return; }
      el.style.display=mine?'':'none';
    });
    if(!mine){
      layout.dyn.innerHTML=`<div class="text-center font-black rounded-xl py-3 bg-slate-700">Shift ${openRec.shift} not closed</div>`
        +(!openRec.paused?`<button type="button" onclick="temporaryCloseShift()" class="w-full mt-2 py-3 rounded-2xl font-black" style="background:#dcfce7;color:#166534;border:1px solid #86efac">⏸ CLOSE TEMPORARY</button>`:'');
    } else if(viewMode){
      // Same layout as EDIT below LIVE SHIFT, fully read-only: saved
      // close / temporary-close figures, with any unsaved draft for
      // this shift+user overlaid read-only. No save path exists here.
      if(layout.openingGroup){ layout.openingGroup.style.display='';
        const ot=document.getElementById('ccOpeningTitle'); if(ot) ot.textContent='OPENING SHIFT (SHIFT '+openRec.shift+')';
        const ow=document.getElementById('ccOpenWhen'); if(ow) ow.textContent='Opened: '+new Date(openRec.t).toLocaleString(); }
      layout.dyn.innerHTML=''; layout.dyn.style.display='none';
      const setVal=(id,v)=>{const el=document.getElementById(id); if(el) el.value=(v==null?'':fmt(v));};
      const on=document.getElementById('ccOpenName'); if(on) on.value=openRec.name||'';
      setVal('ccOpenChange',openRec.counterChange); setVal('ccOpenGiven',openRec.givenCash);
      if(viewClose){
        setVal('ccChange',closeChangeOf(viewClose,CASH.openingChange));
        setVal('ccCash',closeMainCash(viewClose,CASH.openingChange));
        setVal('ccCardMag',viewClose.cardMag); setVal('ccCardNet',viewClose.cardNet);
        setVal('ccSystem',viewClose.system);
      }else if(openRec.paused&&openRec.tempClose){
        const tc=openRec.tempClose;
        setVal('ccChange',tc.change); setVal('ccCash',tempMainCash(tc));
        setVal('ccCardMag',tc.mag); setVal('ccCardNet',tc.net); setVal('ccSystem',tc.system!=null?tc.system:null);
      }else{
        setVal('ccChange',openRec.counterChange);
        ['ccCash','ccCardMag','ccCardNet','ccSystem'].forEach(id=>{const el=document.getElementById(id); if(el)el.value='';});
      }
      if(CC_DRAFT&&CC_DRAFT.key===ccKeyFor(openRec))
        CC_DRAFT_IDS.forEach(id=>{ const el=document.getElementById(id);
          if(el&&CC_DRAFT.values[id]!=null) el.value=CC_DRAFT.values[id]; });
      if(layout.card) layout.card.dataset.viewFor=String(openRec.t);
    } else if(editClose){
      if(layout.openingGroup){ layout.openingGroup.style.display='';
        const ot=document.getElementById('ccOpeningTitle'); if(ot) ot.textContent='OPENING SHIFT (SHIFT '+openRec.shift+')';
        const ow=document.getElementById('ccOpenWhen'); if(ow) ow.textContent='Opened: '+new Date(openRec.t).toLocaleString(); }
      if(ADMIN_WORK&&awRec&&openRec.t===awRec.t){ layout.dyn.innerHTML=''; layout.dyn.style.display='none'; }
      else { layout.dyn.style.display='';
        layout.dyn.innerHTML=`<div class="text-center font-black rounded-xl py-3" style="background:#dbeafe;color:#1e40af">✏️ EDIT CLOSED SHIFT ${openRec.shift} • ${escHtml(openRec.name||'')}</div>`
          +`<button type="button" onclick="cancelEditShift()" class="w-full mt-2 py-3 rounded-2xl font-black" style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5">✖ CANCEL EDIT</button>`; }
      if(layout.card.dataset.editFor!==String(editClose.t)){
        const setVal=(id,v)=>{const el=document.getElementById(id); if(el&&v!=null) el.value=fmt(v);};
        setVal('ccChange',editClose.counterChange!=null?editClose.counterChange:(CASH.openingChange||0));
        const on=document.getElementById('ccOpenName'); if(on) on.value=openRec.name||'';
        setVal('ccOpenChange',openRec.counterChange!=null?openRec.counterChange:(editClose.counterChange!=null?editClose.counterChange:(CASH.openingChange||0)));
        setVal('ccOpenGiven',openRec.givenCash!=null?openRec.givenCash:(editClose.cashToCounterRow!=null?editClose.cashToCounterRow:(editClose.cashGiven||0)));
        setVal('ccCash',closeMainCash(editClose,CASH.openingChange)); setVal('ccCardMag',editClose.cardMag);
        setVal('ccCardNet',editClose.cardNet); setVal('ccSystem',editClose.system);
        layout.card.dataset.editFor=String(editClose.t);
      }
    } else if(ADMIN_WORK&&awRec&&openRec.t===awRec.t){
      const tc=openRec.tempClose||{};
      const dynBtns=(openRec.paused&&!actRec?`<button type="button" onclick="resumeShift()" class="w-full mt-2 py-3 rounded-2xl font-black" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">▶ RESUME SHIFT ${openRec.shift}</button>`:'')
        +(!openRec.paused&&!openRec.adminWork&&actRec&&Number(actRec.t)===Number(openRec.t)?`<button type="button" onclick="temporaryCloseShift()" class="w-full mt-2 py-3 rounded-2xl font-black" style="background:#dcfce7;color:#166534;border:1px solid #86efac">⏸ CLOSE TEMPORARY</button>`:'');
      layout.dyn.innerHTML=dynBtns; layout.dyn.style.display=dynBtns?'':'none';
      if(showOpening&&layout.openingGroup){
        layout.openingGroup.style.display='';
        const ot=document.getElementById('ccOpeningTitle'); if(ot) ot.textContent='OPENING SHIFT (SHIFT '+openRec.shift+')';
        const ow=document.getElementById('ccOpenWhen'); if(ow) ow.textContent='Opened: '+new Date(openRec.t).toLocaleString();
      }
      const openSaveBtn=document.getElementById('ccOpenSaveBtn');
      if(openSaveBtn) openSaveBtn.classList.toggle('hidden',!(ADMIN_WORK&&awRec&&openRec.t===awRec.t));
      if(layout.card.dataset.adminWorkFor!==String(openRec.t)){
        const setVal=(id,v)=>{const el=document.getElementById(id); if(el&&v!=null) el.value=fmt(v);};
        const on=document.getElementById('ccOpenName'); if(on) on.value=openRec.name||'';
        setVal('ccOpenChange',openRec.counterChange); setVal('ccOpenGiven',openRec.givenCash);
        if(openRec.paused){ setVal('ccChange',tc.change); setVal('ccCash',tempMainCash(tc));
          setVal('ccCardMag',tc.mag); setVal('ccCardNet',tc.net); setVal('ccSystem',tc.system); }
        else if(ADMIN_WORK.wasNotOpen){ setVal('ccChange',openRec.counterChange);
          ['ccCash','ccCardMag','ccCardNet','ccSystem'].forEach(id=>{const el=document.getElementById(id); if(el)el.value='';}); }
        else if(!openRec.paused){ setVal('ccChange',openRec.counterChange);
          setVal('ccSystem',tc.system); } // resumed: SYSTEM SALE kept, editable
        layout.card.dataset.adminWorkFor=String(openRec.t);
      }
    } else if(openRec.paused){
      const tc=openRec.tempClose||{};
      layout.dyn.innerHTML=`<div class="text-center font-black rounded-xl py-3" style="background:#fef3c7;color:#92400e">⏸ SHIFT ${openRec.shift} TEMPORARY CLOSED${tc.by?' by '+escHtml(tc.by):''} - figures prefilled below</div>`
        +(actRec?'':`<button type="button" onclick="resumeShift()" class="w-full mt-2 py-3 rounded-2xl font-black" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">▶ RESUME SHIFT ${openRec.shift}</button>`);
      if(layout.card.dataset.prefilledFor!==String(openRec.t)){
        const setVal=(id,v)=>{const el=document.getElementById(id); if(el&&v!=null) el.value=fmt(v);};
        setVal('ccChange',tc.change); setVal('ccCash',tempMainCash(tc));
        setVal('ccCardMag',tc.mag); setVal('ccCardNet',tc.net);
        setVal('ccSystem',tc.system); // SYSTEM SALE prefilled, editable
        layout.card.dataset.prefilledFor=String(openRec.t);
      }
    } else {
      layout.dyn.innerHTML=''; layout.dyn.style.display='none';
      // Resumed shift: SYSTEM SALE from tempClose stays in Close
      // Counter (editable, draft restore below still wins). This
      // rec only - a next user's new shift starts blank.
      const sysEl=document.getElementById('ccSystem');
      if(sysEl&&sysEl.value.trim()===''&&openRec.tempClose
        &&openRec.tempClose.system!=null)
        sysEl.value=fmt(openRec.tempClose.system);
    }
    if(layout.title) layout.title.textContent=adminCtx
      ?('CLOSE COUNTER (SHIFT '+openRec.shift+')')
      :editClose?('EDIT CLOSED SHIFT '+openRec.shift+' • Cashier: '+(openRec.name||'')):('CLOSE COUNTER (SHIFT '+openRec.shift+') • Cashier: '+(openRec.name||''));
    // No FULL CLOSE SHIFT / CLOSE SHIFT button anywhere: full close
    // is this final CLOSE COUNTER button under the amounts (admin
    // work included); closed-shift edit keeps its UPDATE label.
    if(layout.closeBtn) layout.closeBtn.textContent=editClose&&!viewMode
      ?'💾 UPDATE SHIFT '+openRec.shift+' CLOSE':'CLOSE COUNTER';
    if(layout.cashier){ layout.cashier.textContent=''; layout.cashier.style.display='none'; }
    if(layout.givenRow&&layout.givenRow.querySelector('span'))
      layout.givenRow.querySelector('span').textContent=cashToCounterLabel(ccN).toUpperCase();
    if(layout.tcDetails){
      const tdets=tempCreditDetailsForCtx(editClose?ctxForClose(editClose,Math.max(0,dayShifts().findIndex(x=>x.t===editClose.t)),CASH.dayStartT||0):ctxForRec(openRec,null));
      layout.tcDetails.innerHTML=tdets.length?tdets.map(d=>`<div class="flex justify-between gap-3 text-[12px] text-slate-400 pl-4"><span>${escHtml(d.label)}</span><span class="shrink-0">AED ${fmt(d.amount)}</span></div>`).join('')
        :'<div class="text-[12px] text-slate-500 pl-4">No temp credit this shift</div>';
    }
    if(layout.details){
      const dets=paymentDetailsForCtx(editClose?ctxForClose(editClose,Math.max(0,dayShifts().findIndex(x=>x.t===editClose.t)),CASH.dayStartT||0):ctxForRec(openRec,null));
      layout.details.innerHTML=dets.length?dets.map(d=>`<div class="flex justify-between gap-3 text-[12px] text-slate-400 pl-4"><span>${escHtml(d.label)}</span><span class="shrink-0">AED ${fmt(d.amount)}</span></div>`).join('')
        :'<div class="text-[12px] text-slate-500 pl-4">No payments this shift</div>';
    }
  }
  // Draft persistence: restore only for the same session/shift/user;
  // a different editable context (shift change / other user / no
  // shift) clears it. VIEW never captures and never clears it.
  let ccDraftRestored=false;
  {
    const ccCtx=viewMode?null:ccEditableContext();
    if(!viewMode&&CC_DRAFT&&(!ccCtx||CC_DRAFT.key!==ccCtx.key)) CC_DRAFT=null;
    if(ccCtx) ccDraftRestored=restoreCcDraft(ccCtx.key);
    CC_RENDER_KEY=viewMode?ccKeyFor(viewRec):(ccCtx?ccCtx.key:null);
    CC_RENDER_MODE=viewMode?'view':(ccCtx?'edit':'none');
    const card=document.getElementById('closeCounterCard');
    if(card){
      card.querySelectorAll('input,select,textarea').forEach(el=>{
        if(viewMode){ el.disabled=true; el.readOnly=true; el.classList.add('opacity-70'); }
        else if(el.disabled){ el.disabled=false;
          if(el.id!=='ccChange'&&el.id!=='ccOpenChange'&&el.id!=='ccOpenGiven'){
            el.readOnly=false; el.classList.remove('opacity-70'); } }
      });
      const pencil=document.getElementById('ccChangeEditBtn');
      if(pencil){ pencil.style.display=viewMode?'none':''; pencil.disabled=viewMode; }
      const closeBtn=document.getElementById('ccCloseBtn');
      if(closeBtn){ closeBtn.style.display=viewMode?'none':''; closeBtn.disabled=viewMode; }
      if(viewMode) card.querySelectorAll('button').forEach(b=>{
        if(b.id!=='ccExitViewBtn') b.disabled=true; });
      else card.querySelectorAll('button').forEach(b=>{ if(b.id!=='ccExitViewBtn') b.disabled=false; });
    }
  }
  set('ccPayments',fmt(ccCalc.payments)); set('ccGiven',fmt(ccCalc.cashToCounter));
  set('ccTempCredit',fmt(ccCalc.tempCredit)); set('ccTempLoan','-'+fmt(ccCalc.tempLoan));
  { const ccCashV=Number(document.getElementById('ccCash')?.value||0), ccChangeV=Number(document.getElementById('ccChange')?.value||0);
    const ccInV=openRec&&openRec.counterChange!=null?Number(openRec.counterChange):ccChangeV;
    set('ccChangeIn',fmt(ccInV));
    set('ccNextMain',fmt(ccCashV)); set('ccChangeCarry',fmt(ccChangeV)); set('ccTotalCash',fmt(ccCashV+ccChangeV)); }
  set('ccPaymentsLabel',paymentsLabel(ccN).toUpperCase()); if(editClose||ADMIN_WORK) updateOpeningTotal();
  const ccChangeEl=document.getElementById('ccChange');
  if(ccChangeEl&&ccChangeEl.readOnly&&document.activeElement!==ccChangeEl&&!viewMode&&!ccDraftRestored&&!editClose&&!(openRec&&openRec.paused)&&!(ADMIN_WORK&&ADMIN_WORK.wasNotOpen)) ccChangeEl.value=fmt(counterChangeDefault());
  const ccS=document.getElementById('ccStatus');
  if(ccS){
    const cash=Number(document.getElementById('ccCash')?.value||0), card=Number(document.getElementById('ccCardMag')?.value||0)+Number(document.getElementById('ccCardNet')?.value||0), sys=Number(document.getElementById('ccSystem')?.value||0); set('ccCardTotal',fmt(card));
    const counterChange=ccChangeEl&&ccChangeEl.value.trim()!==''?Number(ccChangeEl.value)||0:0;
    const tally=shiftTally({cash,counterChange,card,payments:ccCalc.payments,tempCredit:ccCalc.tempCredit,
      cashToCounter:ccCalc.cashToCounter,tempLoan:ccCalc.tempLoan,system:sys});
    const total=tally.total, diff=tally.diff;
    set('ccExpectedMain',fmt(tally.expectedMainCash)); set('ccNextMain',fmt(tally.mainCashForNextShift));
    set('ccChangeCarry',fmt(tally.counterChangeCarryForward)); set('ccTotalCash',fmt(tally.totalCash));
    const cashierTxt=openRec?' • Cashier: '+(openRec.name||'-'):'';
    const filled=(document.getElementById('ccCash')?.value||'').trim()!==''
      &&(((document.getElementById('ccCardMag')?.value||'').trim()!=='')||((document.getElementById('ccCardNet')?.value||'').trim()!==''))
      &&(document.getElementById('ccSystem')?.value||'').trim()!=='';
    ccS.style.display=filled?'':'none';
    const tallyTxt=' • Expected Main Cash AED '+fmt(tally.expectedMainCash)
      +' • Main Cash for Next Shift AED '+fmt(tally.mainCashForNextShift)
      +' • Counter Change Carry Forward OUT AED '+fmt(tally.counterChangeCarryForward)
      +' • Total Cash AED '+fmt(tally.totalCash);
    if(!filled){ ccS.textContent=''; }
    else if(Math.abs(diff)<0.005){ ccS.textContent='✅ MATCHED'+tallyTxt+cashierTxt; ccS.className='mt-3 text-center font-black rounded-xl py-3 bg-emerald-600'; }
    else if(diff<0){ ccS.textContent='🔴 SHORT AED '+fmt(-diff)+tallyTxt+cashierTxt; ccS.className='mt-3 text-center font-black rounded-xl py-3 bg-red-700'; }
    else { ccS.textContent='🟡 EXCESS AED '+fmt(diff)+tallyTxt+cashierTxt; ccS.className='mt-3 text-center font-black rounded-xl py-3 bg-amber-500 text-slate-900'; }
  }
  const coh=document.getElementById('counterHistory');
  if(coh) coh.innerHTML=closedShiftList.length?[...closedShiftList].reverse().map(d=>{const si=dayShifts().findIndex(x=>x.t===d.t); const tdets=shiftTempDetails(d,si); return `<div class="bg-slate-800 border border-slate-700 rounded-2xl p-3"><div class="flex justify-between gap-2"><div class="font-black text-sm">${d.shift?'Shift '+d.shift+(d.shiftName?' - '+escHtml(d.shiftName)+' • ':'')+'close ':'Shift close '}${new Date(d.t).toLocaleString()}</div><div class="font-black text-sky-400 text-sm">${escHtml(d.status)}</div></div><div class="text-xs text-slate-400 mt-1">Main Cash ${fmt(closeMainCash(d,CASH.openingChange))} • Counter Change Carry Forward OUT ${fmt(closeChangeOf(d,CASH.openingChange))} • Total Cash ${fmt(closeTotalCash(d,CASH.openingChange))} • Magnetic (RAK Bank) ${fmt(d.cardMag)} • Network (Mashreq) ${fmt(d.cardNet)} • Card ${fmt(d.card)} • ${paymentsLabel(d.shift?Number(d.shift):(si>=0?si+1:1))} ${fmt(d.paymentsRow!=null?d.paymentsRow:d.toPetty)}${d.tempCredit?' • Temp Credit '+fmt(d.tempCredit):''}${d.tempLoanRow?' • Temp Loan -'+fmt(d.tempLoanRow):''} • Cashier: ${escHtml(d.cashier||d.shiftName||'-')}${d.closedBy?' • Closed By: '+escHtml(d.closedBy):''}${d.cashGiven!=null?' • Cash Given -'+fmt(d.cashGiven):''} • Total ${fmt(d.total)} • System ${fmt(d.system)}</div>${tdets.map(x=>`<div class="flex justify-between gap-3 text-[12px] text-slate-400 pl-4 mt-1"><span>${escHtml(x.label)}</span><span class="shrink-0">AED ${fmt(x.amount)}</span></div>`).join('')}<button onclick="editShift(${d.t})" class="mt-2 px-4 py-2 rounded-xl bg-sky-600 font-black text-xs">EDIT</button> <button onclick="deleteShift(${d.t})" class="mt-2 px-4 py-2 rounded-xl bg-red-700 font-black text-xs">DELETE</button></div>`;}).join(''):'';
  const csh=document.getElementById('closeShiftHistory');
  if(csh){
    const shifts=closedShiftList.filter(d=>Number(d.t||0)>(CASH.dayStartT||0))
      .slice().sort((a,b)=>a.t-b.t);
    csh.innerHTML=shifts.length?shifts.map((d,i)=>{
      const n=d.shift?Number(d.shift):i+1;
      const dets=d.paymentDetails||[];
      const tdets=shiftTempDetails(d,i);
      return `
      <div class="bg-slate-800 border border-slate-700 rounded-2xl p-3">
        <div class="flex justify-between"><div class="font-black text-sm">COUNTER CLOSE - SHIFT ${n}</div><div class="text-[11px] text-slate-400">${new Date(d.t).toLocaleString()}</div></div>
        <div class="text-sm mt-2 space-y-1">
          <div class="flex justify-between"><span>Shift Closing Cash (Main Cash)</span><span>AED ${fmt(closeMainCash(d,CASH.openingChange))}</span></div>
          <div class="flex justify-between"><span>Main Cash for Next Shift</span><span>AED ${fmt(closeMainCash(d,CASH.openingChange))}</span></div>
          <div class="flex justify-between"><span>Counter Change Carry Forward OUT</span><span>AED ${fmt(closeChangeOf(d,CASH.openingChange))}</span></div>
          <div class="flex justify-between font-black"><span>Total Cash</span><span>AED ${fmt(closeTotalCash(d,CASH.openingChange))}</span></div>
          <div class="flex justify-between"><span>Card - Magnetic (RAK Bank)</span><span>AED ${fmt(d.cardMag)}</span></div>
          <div class="flex justify-between"><span>Card - Network (Mashreq)</span><span>AED ${fmt(d.cardNet)}</span></div>
          <div class="flex justify-between"><span>Total Card Sale</span><span>AED ${fmt(d.card)}</span></div>
          <div class="flex justify-between"><span>${paymentsLabel(n)}</span><span>AED ${fmt(d.paymentsRow!=null?d.paymentsRow:d.toPetty)}</span></div>
          ${dets.map(x=>`<div class="flex justify-between text-[12px] text-slate-400 pl-4"><span>${escHtml(x.label)}</span><span>AED ${fmt(x.amount)}</span></div>`).join('')}
          <div class="flex justify-between"><span>Temp Credit (Give Loan)</span><span>AED ${fmt(d.tempCredit||0)}</span></div>
          ${tdets.map(x=>`<div class="flex justify-between text-[12px] text-slate-400 pl-4"><span>${escHtml(x.label)}</span><span>AED ${fmt(x.amount)}</span></div>`).join('')}
          <div class="flex justify-between"><span>System Sale</span><span>AED ${fmt(d.system)}</span></div>
          <div class="flex justify-between"><span>${cashToCounterLabel(n)}</span><span>-AED ${fmt(d.cashToCounterRow!=null?d.cashToCounterRow:(d.cashGiven||0))}</span></div>
          <div class="flex justify-between"><span>Temp Loan (Get Cash Loan)</span><span>-AED ${fmt(d.tempLoanRow||0)}</span></div>
          <div class="flex justify-between font-black"><span>Total</span><span>AED ${fmt(d.total)}</span></div>
          <div class="flex justify-between font-black text-amber-400"><span>Difference</span><span>${escHtml(d.status)}</span></div>
          <div class="flex justify-between"><span>Cashier: ${escHtml(d.cashier||d.shiftName||'-')}</span><span></span></div>
          ${d.closedBy?`<div class="flex justify-between"><span>Closed By: ${escHtml(d.closedBy)}</span><span></span></div>`:''}
        </div>
        <button onclick="editShift(${d.t})" class="mt-2 px-4 py-2 rounded-xl bg-sky-600 font-black text-xs">EDIT</button> <button onclick="deleteShift(${d.t})" class="mt-2 px-4 py-2 rounded-xl bg-red-700 font-black text-xs">DELETE</button>
      </div>`;}).join('')
    :'<div class="text-center text-slate-400 text-sm py-3">No counter closed yet today</div>';
  }
  // z176 DAY AND SHIFT HISTORY: admin only (non-admin: no heading,
  // no cards, no leak - z175 scope). Date cards newest first; only
  // the LAST closed day is EDIT AVAILABLE, older days VIEW ONLY
  // (no edit/delete buttons; handlers also guard). Summary and
  // Print/Share preserved; Expected Main Cash is button-only, so
  // it is not printed in the card summary.
  const dh=document.getElementById('dayHistory');
  const dhHead=document.getElementById('dayHistoryHeading');
  if(dhHead){ dhHead.textContent='DAY AND SHIFT HISTORY';
    dhHead.style.display=isAdminLike()?'':'none'; }
  if(dh) dh.innerHTML=!isAdminLike()?'':(CASH.days||[]).length
    ?[...CASH.days].sort((a,b)=>Number(b.t||0)-Number(a.t||0)).map(d=>{
    const editable=historyEditableDay(d);
    const pd=d.physicalDiff!=null?Number(d.physicalDiff):null;
    const ps=d.physicalStatus||(pd!=null?physicalStatusOf(pd):null);
    const system=d.report&&d.report.system!=null?Number(d.report.system)
      :(d.system!=null?Number(d.system):null);
    const fld=(label,v)=>cdNz(v)?`<span>${label} <b class="text-slate-200">AED ${fmt(v)}</b></span>`:'';
    const shiftLine=[1,2].map(n=>{
      const c=dayClosesForDay(d).find(x=>Number(x.shift||0)===n);
      return c?`Shift ${n}: ${escHtml(c.cashier||c.shiftName||'-')} • ${escHtml(c.status||'')}`:'';
    }).filter(Boolean).join(' &nbsp;•&nbsp; ');
    return `<div onclick="viewDayClose(${d.t})" class="bg-slate-800 border ${editable?'border-amber-500/60':'border-slate-700'} rounded-2xl p-3 cursor-pointer">
      <div class="flex justify-between gap-2"><div class="font-black text-sm">${editable?'LAST CLOSED DAY - ':''}${escHtml(d.date||'')}</div>
      <div class="flex gap-1.5 shrink-0">
      <div class="font-black text-[11px] px-2.5 py-1 rounded-full ${editable?'bg-sky-600':'bg-slate-700 text-slate-300'}">${editable?'✏️ EDIT AVAILABLE':'👁 VIEW ONLY'}</div>
      ${ps?`<div class="font-black text-[11px] px-2.5 py-1 rounded-full ${ps==='MATCHED'?'bg-emerald-600':ps==='SHORT'?'bg-red-700':'bg-amber-500 text-slate-900'}">${ps}${ps==='MATCHED'?'':' AED '+fmt(Math.abs(pd))}</div>`:''}</div></div>
      <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400 mt-1.5">
        ${fld('Opening',d.petty)}${fld('System Sale',system)}${fld('Payments',d.expense)}
        ${fld('Physical',d.physicalCash)}
      </div>
      ${shiftLine?`<div class="text-xs text-slate-400 mt-1">${shiftLine}</div>`:''}
      <div class="flex flex-wrap gap-2 mt-2">
      <button onclick="event.stopPropagation();printDailyReport(${Number(d.t)})" class="px-4 py-2 rounded-full font-black text-xs" style="background:#dcfce7;color:#166534;border:1px solid #86efac">🖨 PRINT REPORT</button>
      <button onclick="event.stopPropagation();shareDailyReport(${Number(d.t)})" class="px-4 py-2 rounded-full font-black text-xs" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">↗ SHARE REPORT</button>
      ${editable?`<button onclick="event.stopPropagation();editDay(${d.t})" class="px-4 py-2 rounded-xl bg-sky-600 font-black text-xs">EDIT DAY CLOSE</button>
      <button onclick="event.stopPropagation();deleteDay(${d.t})" class="px-4 py-2 rounded-xl bg-red-700 font-black text-xs">DELETE</button>`:''}
      </div>
    </div>`;}).join(''):'';
  renderDayCloseAddExpenses();
  refreshCashEditUI(); // UPDATE / CANCEL EDIT survive re-renders; entered values untouched
  paintAdminDayShiftUI();
  paintCloseDayReturnUI();
  applyAdminModeLock(); // VIEW ONLY / OPEN pending: all tabs locked last
}

let EDIT_CB=null, EDIT_FIELDS=[];
function openEdit(title,fields,cb,saveLabel){
  EDIT_CB=cb; EDIT_FIELDS=fields;
  const cancelBtn=document.getElementById('editModalCancel');
  if(cancelBtn){ cancelBtn.textContent='CANCEL'; cancelBtn.onclick=()=>cancelEditModal(); }
  const saveBtn0=document.getElementById('editModalSave');
  if(saveBtn0) saveBtn0.onclick=()=>saveEditModal();
  const modalBox=document.getElementById('editModalTitle')?.parentElement;
  if(modalBox) modalBox.style.maxWidth='';
  document.getElementById('editModalTitle').textContent=title;
  document.getElementById('editModalSave').textContent=saveLabel||'SAVE';
  document.getElementById('editModalFields').innerHTML=fields.map((f,i)=>f.type==='select'
    ? `<div><div class="text-[11px] tracking-widest text-slate-400 mb-1">${escHtml(f.label)}</div><select id="ef_${i}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none">${f.options.map(o=>`<option value="${escHtml(o)}" ${o===f.value?'selected':''}>${o?escHtml(o.toUpperCase()):'SELECT'}</option>`).join('')}</select></div>`
    : `<div><div class="text-[11px] tracking-widest text-slate-400 mb-1">${escHtml(f.label)}</div><input id="ef_${i}" ${f.readonly?'readonly':''} type="${f.type==='number'?'number':(f.type==='datetime-local'?'datetime-local':(f.type==='date'?'date':'text'))}" ${f.type==='number'?'inputmode="decimal"':''} value="${escHtml(String(f.value??''))}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none"></div>`).join('')
    || '<div class="text-sm text-slate-300">Are you sure?</div>';
  const m=document.getElementById('editModal'); m.classList.remove('hidden'); m.classList.add('flex');
}
function closeEditModal(){ const m=document.getElementById('editModal'); m.classList.add('hidden'); m.classList.remove('flex'); EDIT_CB=null; }
// CANCEL / CANCEL EDIT / BACK: a cancelled day-close edit discards its
// working copies (save path keeps DAY_EDIT until its callback reads it).
function cancelEditModal(){ DAY_EDIT=null; closeEditModal(); }
async function saveEditModal(){
  if(DAY_EDIT&&DAY_EDIT.mode==='view'){ DAY_EDIT=null; closeEditModal(); return; }
  if(DAY_EDIT&&DAY_EDIT.mode==='edit'&&!historyEditableDay(
    (CASH.days||[]).find(x=>x.t===DAY_EDIT.t))){
    DAY_EDIT=null; closeEditModal();
    showToast('👁 VIEW ONLY - only the last closed day can be edited'); return; }
  if(adminViewBlocked()) return;
  const vals={}; EDIT_FIELDS.forEach((f,i)=>{ const el=document.getElementById('ef_'+i); vals[f.key]=f.type==='number'?Number(el.value):el.value; });
  const cb=EDIT_CB; closeEditModal(); if(cb) await cb(vals);
}
function confirmEdit(title,cb){ openEdit(title,[],cb,'DELETE'); }

// ===== DAY AND SHIFT HISTORY (z176) =====
// Admin only. Only the LAST closed day can be edited (day close
// and its shift closes); every older day is VIEW ONLY - no edit
// buttons, and every handler/commit below re-checks and blocks
// with VIEW ONLY. Non-admin never sees history (z175 scope).
function lastClosedDayRec(){
  const days=CASH.days||[];
  return days.length?days.reduce((a,d)=>Number(d.t||0)>=Number(a.t||0)?d:a,days[0]):null;
}
function isLastClosedDay(d){
  const last=lastClosedDayRec();
  return !!d&&!!last&&Number(d.t)===Number(last.t);
}
function historyEditableDay(d){ return isAdminLike()&&isLastClosedDay(d); }
function dayClosesForDay(d){
  if(!d) return [];
  const sn=d.snapshot||{};
  const from=Number(d.businessDayT||sn.dayStartT||0), to=Number(d.t||0)||Infinity;
  let closes=(CASH.counterCloses||[])
    .filter(c=>Number(c.t||0)>from&&Number(c.t||0)<=to);
  if(!closes.length&&Array.isArray(sn.counterCloses)) closes=[...sn.counterCloses];
  return closes.sort((a,b)=>Number(a.t||0)-Number(b.t||0));
}
function histCloseShiftNo(d,c){
  if(c&&c.shift) return Number(c.shift);
  const i=dayClosesForDay(d).findIndex(x=>Number(x.t)===Number(c&&c.t));
  return i>=0?i+1:1;
}
function histShiftStart(d,c){
  const starts=(d&&d.snapshot&&d.snapshot.shiftStarts)||[];
  const n=histCloseShiftNo(d,c);
  return starts.find(r=>c&&c.shiftStartT&&Number(r.t)===Number(c.shiftStartT))
    ||starts.find(r=>Number(r.shift)===n)||null;
}
function histOldGiven(d,c,start){
  if(start) return Number(start.givenCash||0);
  if(c&&c.openingGiven!=null) return Number(c.openingGiven);
  const n=histCloseShiftNo(d,c);
  if(n===2){
    const c1=dayClosesForDay(d).find(x=>histCloseShiftNo(d,x)===1);
    if(c1) return closeMainCash(c1,d.openingChange);
  }
  return Number(d&&d.petty||0);
}
// Stored close decomposition: payments/tempCredit/cashToCounter/
// tempLoan rows are the shift's entry totals; editing the close
// form only moves opening given inside cashToCounter.
function histCloseCalc(c){
  const tempCredit=c.tempCredit!=null?Number(c.tempCredit)
    :(c.tempCreditDetails||[]).reduce((a,x)=>a+Number(x.amount||0),0);
  const payments=c.paymentsRow!=null?Number(c.paymentsRow)
    :(c.toPetty!=null?Number(c.toPetty)-tempCredit:0);
  const tempLoan=c.tempLoanRow!=null?Number(c.tempLoanRow):0;
  const cashToCounter=c.cashToCounterRow!=null?Number(c.cashToCounterRow)
    :(c.cashGiven!=null?Number(c.cashGiven)-tempLoan:0);
  return {payments:round2(payments),tempCredit:round2(tempCredit),
    cashToCounter:round2(cashToCounter),tempLoan:round2(tempLoan)};
}
function histOpeningLines(d){
  const sn=d.snapshot||{};
  const seen={}, starts=[];
  [...(sn.shiftStarts||[])]
    .sort((a,b)=>Number(a.shift)-Number(b.shift)||Number(a.t||0)-Number(b.t||0))
    .forEach(r=>{ const n=Number(r.shift); if(!seen[n]){seen[n]=1;starts.push(r);} });
  const close1=dayClosesForDay(d).find(c=>histCloseShiftNo(d,c)===1);
  const carry1=close1?closeMainCash(close1,d.openingChange):0;
  return starts.map(r=>{
    const given=Number(r.givenCash||0);
    const carry=(Number(r.shift)===2&&close1)?round2(carry1):0;
    return {label:String(r.name||('Shift '+r.shift)).toUpperCase(),name:r.name||'',
      shift:Number(r.shift),given,carry,amount:round2(given-carry)};
  });
}
function setHistorySection(sec){
  if(!DAY_EDIT||DAY_EDIT.mode!=='view') return;
  if(!['dayclose','shift1close','shift2close'].includes(sec)) return;
  DAY_EDIT.outer=DAY_EDIT.outer===sec?'':sec; // one big section open
  renderDayEditModal();
}
function setHistoryInnerTab(tab){
  if(!DAY_EDIT||!CD_TABS.some(([k])=>k===tab)) return;
  DAY_EDIT.innerTab=DAY_EDIT.innerTab===tab?'':tab;
  renderDayEditModal();
}
function historyShiftSectionHtml(d,n,editable){
  const c=dayClosesForDay(d).find(x=>histCloseShiftNo(d,x)===n);
  if(!c) return '';
  const M=closeDayModelDay(d);
  let h=closeDayShiftPanel(M,n);
  if(!h){ // legacy close the snapshot model cannot place
    const start=histShiftStart(d,c), calc=histCloseCalc(c);
    h=cdHead('SHIFT '+n+' SHIFT CLOSING REPORT')
      +cdText('Cashier: '+escHtml(c.cashier||c.shiftName||'-'))
      +(c.closedBy?cdText('Closed By: '+escHtml(c.closedBy)):'')
      +cdSub('Opening Given Cash',histOldGiven(d,c,start))
      +cdSub('Opening Counter Change IN',start?Number(start.counterChange||0)
        :(c.counterChangeIn!=null?Number(c.counterChangeIn):0))
      +cdSub('Shift Closing Cash (Main Cash)',closeMainCash(c,d.openingChange))
      +cdSub('Counter Change Carry Forward OUT',closeChangeOf(c,d.openingChange))
      +cdSub('Total Cash',closeTotalCash(c,d.openingChange))
      +cdSub('Card - Magnetic (RAK Bank)',c.cardMag)
      +cdSub('Card - Network (Mashreq)',c.cardNet)
      +cdSub('Total Card Sale',c.card)
      +cdSub(paymentsLabel(n),calc.payments)
      +cdSub('Temp Credit (Give Loan)',calc.tempCredit)
      +cdSub('System Sale',c.system)
      +cdLine('SHIFT '+n+' TOTAL',c.total,true)
      +(c.status?cdText('Difference: '+escHtml(c.status)):'');
  }
  h+=editable
    ?`<button type="button" onclick="editHistoryShiftClose(${Number(d.t)},${Number(c.t)})" class="w-full mt-4 py-3 rounded-2xl font-black" style="background:#e0f2fe;color:#155e86;border:1px solid #7dd3fc">✏️ EDIT SHIFT ${n} CLOSE</button>`
    :'<div class="text-center text-[12px] font-black text-slate-400 mt-3">👁 VIEW ONLY - only the last closed day can be edited</div>';
  return h;
}
// Previous-day (last closed day) shift close edit: same Close
// Counter form fields, prefilled, diff recalculated live.
let HIST_SHIFT_EDIT=null; // {dayT,closeT,shift,calc,form}
function histShiftFormRead(){
  const val=id=>{ const el=document.getElementById(id);
    return el?String(el.value||'').trim():''; };
  const form={name:val('hsOpenName'),
    openChange:val('hsOpenChange'),openGiven:val('hsOpenGiven'),
    change:val('hsChange'),cash:val('hsCash'),
    mag:val('hsMag'),net:val('hsNet'),system:val('hsSystem')};
  const numKeys=['openChange','openGiven','change','cash','mag','net','system'];
  if(!form.name) return {error:'Enter opening name'};
  if(numKeys.some(k=>form[k]===''||!(Number(form[k])>=0)))
    return {error:'Opening change/given, closing main cash, counter change, card and SYSTEM SALE are mandatory'};
  if(!(Number(form.system)>0)) return {error:'Enter system sale'};
  numKeys.forEach(k=>{ form[k]=round2(Number(form[k])); });
  return {form};
}
function histShiftEditInput(){
  if(!HIST_SHIFT_EDIT) return;
  const box=document.getElementById('hsStatus');
  const r=histShiftFormRead();
  HIST_SHIFT_EDIT.form=r.form||null;
  if(!box) return;
  if(r.error){ box.textContent=r.error;
    box.className='mt-3 text-center font-black rounded-xl py-3 bg-slate-700'; return; }
  const f=r.form, calc=HIST_SHIFT_EDIT.calc;
  const deltaGiven=round2(f.openGiven-HIST_SHIFT_EDIT.oldGiven);
  const tally=shiftTally({cash:f.cash,counterChange:f.change,card:f.mag+f.net,
    payments:calc.payments,tempCredit:calc.tempCredit,
    cashToCounter:round2(calc.cashToCounter+deltaGiven),
    tempLoan:calc.tempLoan,system:f.system});
  const diff=tally.diff;
  const base='Shift Total AED '+fmt(tally.total)
    +' • Main Cash for Next Shift AED '+fmt(tally.mainCashForNextShift)
    +' • Counter Change Carry Forward OUT AED '+fmt(tally.counterChangeCarryForward)
    +' • Total Cash AED '+fmt(tally.totalCash)+' • ';
  if(Math.abs(diff)<0.005){ box.textContent=base+'✅ MATCHED';
    box.className='mt-3 text-center font-black rounded-xl py-3 bg-emerald-600'; }
  else if(diff<0){ box.textContent=base+'🔴 SHORT AED '+fmt(-diff);
    box.className='mt-3 text-center font-black rounded-xl py-3 bg-red-700'; }
  else { box.textContent=base+'🟡 EXCESS AED '+fmt(diff);
    box.className='mt-3 text-center font-black rounded-xl py-3 bg-amber-500 text-slate-900'; }
  const note=document.getElementById('hsCascadeNote');
  if(note) note.textContent=(HIST_SHIFT_EDIT.shift===1&&HIST_SHIFT_EDIT.hasShift2)
    ?'Shift 2 opening will cascade in this day: Given Main Cash AED '+fmt(f.cash)
      +' + Counter Change IN AED '+fmt(f.change)
      +'. Current day opening is not changed silently.'
    :'Current day opening is not changed silently.';
}
function editHistoryShiftClose(dayT,closeT){
  if(adminViewBlocked()) return;
  if(!isAdminLike()){ showToast('DAY AND SHIFT HISTORY is admin only'); return; }
  const d=(CASH.days||[]).find(x=>Number(x.t)===Number(dayT));
  if(!d||!isLastClosedDay(d)){
    showToast('👁 VIEW ONLY - only the last closed day can be edited'); return; }
  const c=dayClosesForDay(d).find(x=>Number(x.t)===Number(closeT));
  if(!c){ showToast('Shift close not found'); return; }
  const n=histCloseShiftNo(d,c), start=histShiftStart(d,c);
  HIST_SHIFT_EDIT={dayT:d.t,closeT:c.t,shift:n,calc:histCloseCalc(c),
    oldGiven:histOldGiven(d,c,start),
    hasShift2:dayClosesForDay(d).some(x=>histCloseShiftNo(d,x)===2)
      ||((d.snapshot&&d.snapshot.shiftStarts)||[]).some(r=>Number(r.shift)===2),
    form:null};
  DAY_EDIT=null;
  openEdit('EDIT SHIFT '+n+' CLOSE - '+(d.date||''),[],
    async()=>{ await commitHistoryShiftEdit(); },'UPDATE SHIFT CLOSE');
  const fld=(id,label,value,type)=>'<label class="text-[11px] text-slate-400 font-bold block mt-3">'
    +label+'</label><input id="'+id+'" type="'+(type||'number')+'" '
    +(type==='text'?'':'inputmode="decimal" ')
    +'oninput="histShiftEditInput()" value="'+escHtml(String(value))+'" '
    +'class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">';
  document.getElementById('editModalFields').innerHTML=
    '<div class="font-black text-[11px] tracking-widest text-slate-400">OPENING</div>'
    +fld('hsOpenName','OPENING NAME',start?(start.name||''):(c.cashier||c.shiftName||''),'text')
    +fld('hsOpenChange','OPENING COUNTER CHANGE IN',
      start&&start.counterChange!=null?start.counterChange
        :(c.counterChangeIn!=null?c.counterChangeIn:(d.openingChange||0)))
    +fld('hsOpenGiven','OPENING GIVEN CASH (MAIN CASH, EXCL. COUNTER CHANGE)',
      HIST_SHIFT_EDIT.oldGiven)
    +'<div class="font-black text-[11px] tracking-widest text-slate-400 mt-4">SHIFT CLOSING</div>'
    +fld('hsChange','COUNTER CHANGE CARRY FORWARD OUT',closeChangeOf(c,d.openingChange))
    +fld('hsCash','SHIFT CLOSING CASH (MAIN CASH)',closeMainCash(c,d.openingChange))
    +fld('hsMag','CARD SALE - MAGNETIC (RAK BANK)',Number(c.cardMag||0))
    +fld('hsNet','CARD SALE - NETWORK (MASHREQ)',Number(c.cardNet||0))
    +fld('hsSystem','SYSTEM SALE',Number(c.system||0))
    +'<div id="hsStatus" class="hidden"></div>'
    +'<div id="hsCascadeNote" class="text-[11px] text-slate-400 mt-2"></div>';
  const cancelBtn=document.getElementById('editModalCancel');
  if(cancelBtn){ cancelBtn.textContent='✖ CANCEL EDIT';
    cancelBtn.onclick=()=>{ HIST_SHIFT_EDIT=null; closeEditModal(); viewDayClose(dayT); }; }
  const saveBtn=document.getElementById('editModalSave');
  if(saveBtn) saveBtn.onclick=()=>{
    const r=histShiftFormRead();
    if(r.error){ showToast(r.error); histShiftEditInput(); return; }
    HIST_SHIFT_EDIT.form=r.form; saveEditModal(); };
  const modalBox=document.getElementById('editModalTitle')?.parentElement;
  if(modalBox) modalBox.style.maxWidth='560px';
  histShiftEditInput();
}
async function commitHistoryShiftEdit(){
  const st=HIST_SHIFT_EDIT;
  if(!st||!st.form){ HIST_SHIFT_EDIT=null; return; }
  const form=st.form;
  await loadCash();
  if(!isAdminLike()){ HIST_SHIFT_EDIT=null;
    showToast('DAY AND SHIFT HISTORY is admin only'); return; }
  const rec=(CASH.days||[]).find(x=>Number(x.t)===Number(st.dayT));
  if(!rec||!isLastClosedDay(rec)){ HIST_SHIFT_EDIT=null;
    showToast('👁 VIEW ONLY - only the last closed day can be edited'); return; }
  let close=(CASH.counterCloses||[]).find(x=>Number(x.t)===Number(st.closeT));
  if(!close){ // snapshot-only close: bring it into the ledger first
    const sc=((rec.snapshot&&rec.snapshot.counterCloses)||[])
      .find(x=>Number(x.t)===Number(st.closeT));
    if(sc){ close=JSON.parse(JSON.stringify(sc));
      CASH.counterCloses=[...(CASH.counterCloses||[]),close]; }
  }
  if(!close){ HIST_SHIFT_EDIT=null; showToast('Shift close not found'); return; }
  // Current opening is never changed silently: if the corrected
  // counter-change carry differs from the current open day's
  // opening change, ask Yes/No (physical/opening petty unchanged -
  // it was counted cash, not derived from this shift close).
  const closesDay=dayClosesForDay(rec);
  const lastClose=closesDay[closesDay.length-1];
  const newCarry=(lastClose&&Number(lastClose.t)===Number(close.t))
    ?form.change:closeChangeOf(lastClose,rec.openingChange);
  if(CASH.dayOpen){
    const first=todayShiftStarts()[0]||null;
    const currentChange=first?Number(first.counterChange||0)
      :Number(CASH.openingChange||0);
    if(Math.abs(round2(newCarry-currentChange))>=0.005){
      const ov=paymentPopup('⚠️ OPENING CHANGE MISMATCH',
        'Previous day carry vs current day opening',
        '<div style="font-size:13px;line-height:1.7">'
        +'<div>Corrected previous Counter Change Carry Forward OUT: <b>AED '+fmt(newCarry)+'</b></div>'
        +'<div>Current day opening Counter Change IN: <b>AED '+fmt(currentChange)+'</b></div>'
        +'<div>Opening petty (physical cash) does not change.</div>'
        +'<div>Update current day opening change to AED '+fmt(newCarry)+'?</div>'
        +'<div style="opacity:.8">NO keeps the current opening unchanged. The previous shift close is still saved.</div></div>');
      ov.onclick=null; // YES/NO only
      const noBtn=document.getElementById('payPopupCancel'),
        yesBtn=document.getElementById('payPopupSave');
      if(noBtn){ noBtn.textContent='NO - KEEP CURRENT OPENING';
        noBtn.onclick=async()=>{ ov.style.display='none';
          await applyHistoryShiftEdit(rec,close,form,false); }; }
      if(yesBtn){ yesBtn.textContent='YES - UPDATE CURRENT OPENING';
        yesBtn.onclick=async()=>{ ov.style.display='none';
          await applyHistoryShiftEdit(rec,close,form,true); }; }
      return;
    }
  }
  await applyHistoryShiftEdit(rec,close,form,false);
}
function histWriteClose(c,form,calc,deltaGiven){
  const card=round2(form.mag+form.net);
  const cashToCounter=round2(calc.cashToCounter+deltaGiven);
  const tally=shiftTally({cash:form.cash,counterChange:form.change,card,
    payments:calc.payments,tempCredit:calc.tempCredit,
    cashToCounter,tempLoan:calc.tempLoan,system:form.system});
  c.cash=form.cash; c.cardMag=form.mag; c.cardNet=form.net; c.card=card;
  c.system=form.system; c.counterChange=form.change;
  Object.assign(c,mainCashFields(form.cash,form.change,tally));
  c.paymentsRow=calc.payments; c.tempCredit=calc.tempCredit;
  c.cashToCounterRow=cashToCounter; c.tempLoanRow=calc.tempLoan;
  c.toPetty=round2(calc.payments+calc.tempCredit);
  c.cashGiven=round2(cashToCounter+calc.tempLoan);
  c.total=tally.total; c.diff=tally.diff;
  c.status=Math.abs(tally.diff)<0.005?'✅ MATCHED'
    :tally.diff<0?'🔴 SHORT '+fmt(-tally.diff):'🟡 EXCESS '+fmt(tally.diff);
  if(form.name){ c.cashier=form.name; c.shiftName=form.name; }
  c.counterChangeIn=form.openChange;
  c.openingGiven=form.openGiven; c.openingCounterChange=form.openChange;
  return tally;
}
async function applyHistoryShiftEdit(rec,close,form,updateCurrent){
  if(!isAdminLike()||!rec||!isLastClosedDay(rec)){
    HIST_SHIFT_EDIT=null;
    showToast('👁 VIEW ONLY - only the last closed day can be edited'); return; }
  if(!rec.snapshot) rec.snapshot={};
  const sn=rec.snapshot;
  if(!Array.isArray(sn.shiftStarts)) sn.shiftStarts=[];
  if(!Array.isArray(sn.counterAdds)) sn.counterAdds=[];
  const n=histCloseShiftNo(rec,close);
  const closesBefore=dayClosesForDay(rec);
  const before=new Map(closesBefore.map(c=>[Number(c.t),{
    main:closeMainCash(c,rec.openingChange),
    cashGiven:c.cashGiven!=null?Number(c.cashGiven)
      :round2(histCloseCalc(c).cashToCounter+histCloseCalc(c).tempLoan),
    cardMag:Number(c.cardMag||0),cardNet:Number(c.cardNet||0),
    system:Number(c.system||0)}]));
  const oldOpeningMain=Number(rec.petty||0);
  const oldCarry=rec.counterChange!=null?Number(rec.counterChange):null;
  const oldPhys=rec.physicalCash!=null?Number(rec.physicalCash):null;
  const oldExpected=rec.expectedCash!=null?Number(rec.expectedCash)
    :(rec.report&&rec.report.cashOffice!=null?Number(rec.report.cashOffice):oldPhys);
  let firstStartT=sn.shiftStarts.length
    ?Math.min(...sn.shiftStarts.map(r=>Number(r.t||0))):null;
  const writeStart=(start,f,cascade)=>{
    const oldGiven=Number(start.givenCash||0);
    if(f.name) start.name=f.name;
    start.counterChange=f.openChange; start.givenCash=f.openGiven;
    if(Number(start.t||0)===firstStartT)
      start.cashierReceivedOpening=f.openGiven; // forwarded petty unchanged
    if(cascade){ start.prevCloseTotal=round2(f.openGiven+f.openChange);
      start.prevMainCash=f.openGiven; start.startDiff=0; }
    else if(start.prevCloseTotal!=null)
      start.startDiff=round2(f.openGiven+f.openChange-Number(start.prevCloseTotal));
    const add=sn.counterAdds.find(e=>e.shiftStartT!=null
        &&Number(e.shiftStartT)===Number(start.t))
      ||sn.counterAdds.find(e=>Number(e.t)===Number(start.t)
        &&Number(e.shift)===Number(start.shift));
    if(add){ add.amount=f.openGiven; add.shift=Number(start.shift);
      add.shiftStartT=start.t; }
    else if(Number(start.t||0)!==firstStartT&&f.openGiven>0)
      sn.counterAdds.push({amount:f.openGiven,shift:Number(start.shift),
        shiftStartT:start.t,by:CURRENT_STAFF||f.name||'',t:start.t,
        ...(isAdminLike()?{adminEntry:true}:{})});
    return round2(f.openGiven-oldGiven);
  };
  // Edited shift: snapshot start + close.
  let start=histShiftStart(rec,close);
  const oldGiven=histOldGiven(rec,close,start);
  if(!start){ start={shift:n,name:form.name,counterChange:form.openChange,
      givenCash:oldGiven,t:close.shiftStartT||close.t};
    sn.shiftStarts.push(start);
    if(firstStartT==null) firstStartT=Number(start.t||0); }
  const deltaGiven=writeStart(start,form,false);
  const calc=histCloseCalc(close);
  const tally=histWriteClose(close,form,calc,deltaGiven);
  let cascadeNote='';
  // Shift 1 -> Shift 2 opening cascade inside this day's snapshot;
  // Shift 2 close tally recalculates from its new opening given.
  if(n===1){
    const close2=dayClosesForDay(rec).find(c=>histCloseShiftNo(rec,c)===2);
    let start2=sn.shiftStarts.find(r=>Number(r.shift)===2)||null;
    if(close2||start2){
      if(!start2){ start2={shift:2,name:close2?(close2.cashier||close2.shiftName||''):'',
          counterChange:0,givenCash:0,t:close2.shiftStartT||close2.t};
        sn.shiftStarts.push(start2); }
      const f2={name:start2.name||(close2?(close2.cashier||close2.shiftName||''):''),
        openChange:form.change,openGiven:form.cash};
      const delta2=writeStart(start2,f2,true);
      if(close2){
        const calc2=histCloseCalc(close2);
        histWriteClose(close2,{name:f2.name,openChange:f2.openChange,
          openGiven:f2.openGiven,change:closeChangeOf(close2,rec.openingChange),
          cash:closeMainCash(close2,rec.openingChange),
          mag:Number(close2.cardMag||0),net:Number(close2.cardNet||0),
          system:Number(close2.system||0)},calc2,delta2);
      }
      cascadeNote=' • Shift 2 opening cascaded (Given AED '+fmt(form.cash)
        +' + Change AED '+fmt(form.change)+')';
    }
  }
  // Day aggregates by exact deltas (other components unchanged):
  // grand/expected move with opening main + (closing main - given)
  // per close; card/system move report total/expected/diff; bank
  // balances move with card split. Physical cash never moves.
  const closesDay=dayClosesForDay(rec);
  let dMainGiven=0,dCardMag=0,dCardNet=0,dSystem=0;
  closesDay.forEach(c=>{
    const b=before.get(Number(c.t))||{main:0,cashGiven:0,cardMag:0,cardNet:0,system:0};
    dMainGiven+=round2((closeMainCash(c,rec.openingChange)-b.main)
      -((c.cashGiven!=null?Number(c.cashGiven):0)-b.cashGiven));
    dCardMag+=round2(Number(c.cardMag||0)-b.cardMag);
    dCardNet+=round2(Number(c.cardNet||0)-b.cardNet);
    dSystem+=round2(Number(c.system||0)-b.system);
  });
  dMainGiven=round2(dMainGiven); dCardMag=round2(dCardMag);
  dCardNet=round2(dCardNet); dSystem=round2(dSystem);
  const dCard=round2(dCardMag+dCardNet);
  let newOpeningMain=oldOpeningMain;
  if(sn.shiftStarts.length){
    rec.openingLines=histOpeningLines(rec);
    newOpeningMain=round2(rec.openingLines.reduce((a,x)=>a+Number(x.amount||0),0));
    rec.petty=newOpeningMain;
    const startsByT=[...sn.shiftStarts].sort((a,b)=>Number(a.t||0)-Number(b.t||0));
    const firstStart=startsByT[0];
    if(firstStart&&firstStart.counterChange!=null){
      // Day opening change = first shift Counter Change IN
      // (Shift 2 change IN is the Shift 1 carry, not the opening).
      rec.openingChange=Number(firstStart.counterChange);
      sn.openingChange=rec.openingChange;
      rec.counterChangeIn=rec.openingChange;
    }
    if(Number(start.t||0)===firstStartT&&deltaGiven!==0&&sn.petty!=null)
      sn.petty=round2(Number(sn.petty||0)+deltaGiven);
  }
  const dOpening=round2(newOpeningMain-oldOpeningMain);
  const dGrand=round2(dOpening+dMainGiven);
  const lastClose=closesDay[closesDay.length-1];
  const newCarry=lastClose?closeChangeOf(lastClose,rec.openingChange)
    :(oldCarry!=null?oldCarry:0);
  rec.counterChange=newCarry; rec.counterChangeCarryForward=newCarry;
  if(oldPhys!=null) rec.totalCash=round2(oldPhys+newCarry);
  rec.cardMag=round2(Number(rec.cardMag||0)+dCardMag);
  rec.cardNet=round2(Number(rec.cardNet||0)+dCardNet);
  rec.card=round2(Number(rec.card||0)+dCard);
  if(oldExpected!=null){ rec.expectedCash=round2(oldExpected+dGrand);
    rec.expectedMainCash=rec.expectedCash; }
  if(rec.main!=null) rec.main=round2(Number(rec.main)+dGrand);
  if(rec.report){
    const r=rec.report;
    if(r.grand!=null) r.grand=round2(Number(r.grand)+dGrand);
    if(r.cashOffice!=null) r.cashOffice=round2(Number(r.cashOffice)+dGrand);
    else if(rec.expectedCash!=null) r.cashOffice=rec.expectedCash;
    if(r.cashTotal!=null) r.cashTotal=round2(Number(r.cashTotal)+dGrand
      +(oldCarry!=null?round2(newCarry-oldCarry):0));
    r.system=round2(Number(r.system||0)+dSystem);
    if(r.expected!=null) r.expected=round2(Number(r.expected)+dOpening+dSystem);
    if(r.reportTotal!=null) r.reportTotal=round2(Number(r.reportTotal)+dGrand+dCard);
    if(r.diff!=null) r.diff=(r.reportTotal!=null&&r.expected!=null)
      ?round2(Number(r.reportTotal)-Number(r.expected))
      :round2(Number(r.diff)+dGrand+dCard-dOpening-dSystem);
    r.expectedCash=rec.expectedCash; r.expectedMainCash=rec.expectedCash;
    r.counterChangeCarryForward=newCarry;
    if(oldPhys!=null) r.totalCash=round2(oldPhys+newCarry);
    rec.system=r.system;
  }else if(rec.system!=null) rec.system=round2(Number(rec.system)+dSystem);
  if(dCardMag){ CASH.bankMagBalance=round2(Number(CASH.bankMagBalance||0)+dCardMag);
    if(rec.bankMagBalance!=null)
      rec.bankMagBalance=round2(Number(rec.bankMagBalance)+dCardMag); }
  if(dCardNet){ CASH.bankNetBalance=round2(Number(CASH.bankNetBalance||0)+dCardNet);
    if(rec.bankNetBalance!=null)
      rec.bankNetBalance=round2(Number(rec.bankNetBalance)+dCardNet); }
  if(rec.bankMagBalance!=null||rec.bankNetBalance!=null)
    rec.bankBalance=round2(Number(rec.bankMagBalance||0)+Number(rec.bankNetBalance||0));
  else if(rec.bankBalance!=null&&dCard)
    rec.bankBalance=round2(Number(rec.bankBalance)+dCard);
  if(oldPhys!=null&&rec.expectedCash!=null){
    rec.physicalDiff=round2(oldPhys-rec.expectedCash);
    rec.physicalStatus=physicalStatusOf(rec.physicalDiff);
    rec.openingPettyNext=oldPhys;
    if(rec.report){ rec.report.physicalDiff=rec.physicalDiff;
      rec.report.physicalStatus=rec.physicalStatus;
      rec.report.openingPettyNext=oldPhys; }
  }
  sn.counterCloses=JSON.parse(JSON.stringify(closesDay));
  let currentNote='';
  if(!CASH.dayOpen){
    if(oldPhys!=null) CASH.petty=oldPhys;
    CASH.openingChange=newCarry;
    currentNote=' • Next opening change AED '+fmt(newCarry);
  }else if(updateCurrent){
    const first=todayShiftStarts()[0]||null;
    if(first){ first.counterChange=newCarry;
      if(todayShiftStarts().length===1) CASH.openingChange=newCarry; }
    else CASH.openingChange=newCarry;
    currentNote=' • Current opening change updated AED '+fmt(newCarry);
  }else{
    const first=todayShiftStarts()[0]||null;
    const currentChange=first?Number(first.counterChange||0)
      :Number(CASH.openingChange||0);
    if(Math.abs(round2(newCarry-currentChange))>=0.005)
      currentNote=' • ⚠️ Current opening change kept AED '+fmt(currentChange)
        +' (previous carry AED '+fmt(newCarry)+')';
  }
  HIST_SHIFT_EDIT=null;
  await saveCash();
  showToast('✅ Shift '+n+' close updated - '+close.status
    +(rec.physicalStatus?' • Day physical '+rec.physicalStatus
      +(rec.physicalStatus==='MATCHED'?'':' AED '+fmt(Math.abs(rec.physicalDiff||0))):'')
    +cascadeNote+currentNote);
  viewDayClose(rec.t);
}

function editShift(t){ if(adminViewBlocked()) return; const d=(CASH.counterCloses||[]).find(x=>x.t===t); if(!d) return;
  if(!CASH.dayOpen||Number(d.t||0)<=(CASH.dayStartT||0)){
    showToast('👁 VIEW ONLY here - edit the last closed day shift in DAY AND SHIFT HISTORY'); return; }
  if(shiftCloseEditBlocked(d)) return;
  exitAdminView(false);
  if(isAdminLike()){
    const rec=openingRecForClose(d);
    if(rec&&isShiftClosed(rec)){ openAdminWorkShift(Number(rec.shift)); return; }
  }
  EDIT_SHIFT_T=t; setCashTab('counter');
  const card=document.getElementById('closeCounterCard');
  if(card) card.scrollIntoView({behavior:'smooth',block:'start'}); }
function cancelEditShift(){ if(ADMIN_WORK&&ADMIN_WORK.wasClosed){ exitAdminWork(); return; } EDIT_SHIFT_T=null;
  clearCcDraft(true);
  const cc=document.getElementById('closeCounterCard'); if(cc){delete cc.dataset.editFor; delete cc.dataset.prefilledFor;}
  renderCash(); }
// ===== DAY CLOSE EDIT (admin) =====
// Admin edits physicalCash + the dayCloseExpense entries stored in
// d.snapshot.expenses (add/edit/delete in the same edit window,
// UPDATE + CANCEL EDIT; derived/auto rows read-only). On UPDATE the
// record is recomputed and, only when this is the LAST day close,
// cascaded to the next/current day opening petty. Older closes update
// the record only, with a warning.
let DAY_EDIT=null; // {t, mode:'view'|'edit', tab, expenses:[working copies], editT, physical, formDraft}
function dayEditEl(id){ return document.getElementById(id); }
function renderDayEditExpenses(){
  const box=dayEditEl('dayEditExpenses'); if(!box||!DAY_EDIT) return;
  const editing=DAY_EDIT.editT!=null;
  const cur=editing?DAY_EDIT.expenses.find(e=>e.t===DAY_EDIT.editT):null;
  const supplierOpts=[...SUPPLIERS,...(CASH.customSuppliers||[]),...CATEGORY_SUPPLIERS]
    .map(normalizeSupplierName).filter((n,i,a)=>n&&a.indexOf(n)===i
      &&!FIXED_PAYMENT_SUPPLIERS.includes(n)&&!supplierSuggestionExcluded(n)&&!/loan/i.test(n));
  const staffOpts=staffPaymentNames(cur&&cur.staffName);
  box.innerHTML='<div class="font-black text-sm mt-4 border-t border-slate-700 pt-3">ADMIN PAYMENTS (ADMIN DAY SHIFT)</div>'
    +(DAY_EDIT.expenses.length?DAY_EDIT.expenses.map(e=>
      `<div class="bg-slate-700/60 rounded-xl px-3 py-2.5 flex justify-between gap-2 items-center mt-2"><div class="min-w-0 flex-1"><div class="font-bold text-sm truncate">${escHtml(expenseLabel(e))}</div><div class="text-[11px] text-slate-400">${escHtml(expenseGroup(e))} • ADMIN DAY SHIFT • ${escHtml(e.expenseClass||'DIRECT')}</div></div><div class="flex items-center gap-2 shrink-0"><div class="font-black text-red-400">-${fmt(e.amount)}</div><button type="button" onclick="dayEditEditExpense(${e.t})" class="px-3 py-1.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">EDIT</button><button type="button" onclick="dayEditDeleteExpense(${e.t})" class="px-2.5 py-1.5 rounded-lg bg-red-700 font-black text-[11px]">DELETE</button></div></div>`).join('')
      :'')
    +(cdNz(DAY_EDIT.expenses.reduce((a,e)=>a+adminCashAmt(e),0))?`<div class="flex justify-between text-[12px] font-bold text-slate-300 mt-2"><span>Cash Total</span><span>AED ${fmt(DAY_EDIT.expenses.reduce((a,e)=>a+adminCashAmt(e),0))}</span></div>`:'')
    +(cdNz(DAY_EDIT.expenses.reduce((a,e)=>a+adminBankAmt(e),0))?`<div class="flex justify-between text-[12px] font-bold text-slate-300"><span>Bank Total</span><span>AED ${fmt(DAY_EDIT.expenses.reduce((a,e)=>a+adminBankAmt(e),0))}</span></div>`:'')
    +(cdNz(DAY_EDIT.expenses.reduce((a,e)=>a+Number(e.amount||0),0))?`<div class="flex justify-between font-black text-amber-400 mt-1"><span>ADMIN PAYMENTS (ADMIN DAY SHIFT) TOTAL</span><span>AED ${fmt(DAY_EDIT.expenses.reduce((a,e)=>a+Number(e.amount||0),0))}</span></div>`:'')
    +'<label class="text-[11px] text-slate-400 font-bold block mt-3">SUPPLIER / CATEGORY</label>'
    +`<input id="dayEditExpSupplier" list="dayEditSupplierList" placeholder="Supplier name" autocomplete="off" oninput="dayEditExpInput()" value="${escHtml(cur?expenseTitle(cur):'')}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`
    +'<datalist id="dayEditSupplierList">'+supplierOpts.map(n=>`<option value="${escHtml(n)}"></option>`).join('')+'</datalist>'
    +`<div id="dayEditExpStaffBox" class="${cur&&normalizeSupplierName(cur.supplier)===STAFF_CAT?'':'hidden'} mt-2"><label class="text-[11px] text-slate-400 font-bold block">STAFF MEMBER</label>`
    +'<select id="dayEditExpStaff" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1"><option value="">Select staff member</option>'
    +staffOpts.map(n=>`<option value="${escHtml(n)}" ${cur&&cur.staffName===n?'selected':''}>${escHtml(n)}</option>`).join('')+'</select></div>'
    +'<label class="text-[11px] text-slate-400 font-bold block mt-3">TOTAL AMOUNT</label>'
    +`<input id="dayEditExpAmount" type="number" inputmode="decimal" placeholder="Total amount" value="${cur?escHtml(String(cur.amount)):''}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`
    +'<label class="text-[11px] text-slate-400 font-bold block mt-3">PAID BY (mandatory)</label>'
    +'<select id="dayEditExpSource" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">'
    +[['cash','Cash (full)'],['bank','Bank (full)'],['split','Cash + Bank Split']].map(([v,l])=>`<option value="${v}" ${(cur?adminSourceOf(cur):'cash')===v?'selected':''}>${l}</option>`).join('')+'</select>'
    +'<label class="text-[11px] text-slate-400 font-bold block mt-3">CASH AMOUNT (split)</label>'
    +`<input id="dayEditExpCash" type="number" inputmode="decimal" placeholder="Cash part" value="${cur?escHtml(String(adminCashAmt(cur))):''}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`
    +'<label class="text-[11px] text-slate-400 font-bold block mt-3">BANK AMOUNT (split)</label>'
    +`<input id="dayEditExpBank" type="number" inputmode="decimal" placeholder="Bank part" value="${cur?escHtml(String(adminBankAmt(cur))):''}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`
    +'<label class="text-[11px] text-slate-400 font-bold block mt-3">BANK ACCOUNT</label>'
    +'<select id="dayEditExpChannel" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">'
    +'<option value="">Select bank account</option>'
    +[['magnetic','Magnetic (RAK Bank)'],['network','Network (Mashreq)']].map(([v,l])=>`<option value="${v}" ${cur&&adminBankChannel(cur)===v?'selected':''}>${l}</option>`).join('')+'</select>'
    +`<div id="dayEditExpPayTypeBox" class="${cur&&isCategorySupplier(cur.supplier)?'':'hidden'} mt-2"><label class="text-[11px] text-slate-400 font-bold block">PAYMENT TYPE</label>`
    +'<select id="dayEditExpPayType" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">'
    +['SHOP BILL','CASH PAY'].map(v=>`<option value="${v}" ${cur&&cur.payType===v?'selected':''}>${v}</option>`).join('')+'</select></div>'
    +'<label class="text-[11px] text-slate-400 font-bold block mt-3">REMARK (mandatory for CASH PAY)</label>'
    +`<input id="dayEditExpRemark" placeholder="Remark" autocomplete="off" value="${escHtml(cur&&cur.remark||'')}" class="w-full bg-slate-700 rounded-xl px-3 py-3 text-white outline-none mt-1">`
    +'<div id="dayEditExpClassLine" class="text-[11px] text-slate-300 font-bold mt-3">DIRECT / INDIRECT: '
    +(cur?adminAutoClassForSupplier(cur.supplier):'auto by category (Supplier = DIRECT, all other categories = INDIRECT)')
    +(cur?' (auto by category)':'')+'</div>'
    +`<button type="button" onclick="dayEditSaveExpense()" class="w-full mt-3 py-3 rounded-2xl font-black" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">${editing?'💾 UPDATE':'ADD ADMIN PAYMENT'}</button>`
    +(editing?'<button type="button" onclick="dayEditCancelEdit()" class="w-full mt-2 py-3 rounded-2xl font-black" style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5">✖ CANCEL EDIT</button>':'')
    +'<div class="text-[11px] text-slate-400 mt-2">Save each expense here, then tap UPDATE DAY CLOSE below to apply physical cash + expenses.</div>';
}
function dayEditExpInput(){
  if(!DAY_EDIT) return;
  const supplier=normalizeSupplierName(dayEditEl('dayEditExpSupplier')?.value||'');
  const staffBox=dayEditEl('dayEditExpStaffBox');
  if(staffBox) staffBox.classList.toggle('hidden',supplier!==STAFF_CAT);
  const payBox=dayEditEl('dayEditExpPayTypeBox');
  if(payBox) payBox.classList.toggle('hidden',!isCategorySupplier(supplier));
  const clsLine=dayEditEl('dayEditExpClassLine');
  if(clsLine) clsLine.textContent='DIRECT / INDIRECT: '+adminAutoClassForSupplier(supplier)+' (auto by category)';
}
function dayEditEditExpense(t){
  if(adminViewBlocked()) return;
  if(!DAY_EDIT||DAY_EDIT.mode!=='edit'||!historyEditableDay(
    (CASH.days||[]).find(x=>x.t===DAY_EDIT.t))) return;
  DAY_EDIT.formDraft=null;
  DAY_EDIT.editT=t;
  renderDayEditExpenses();
}
function dayEditCancelEdit(){
  if(!DAY_EDIT) return;
  DAY_EDIT.formDraft=null;
  DAY_EDIT.editT=null;
  renderDayEditExpenses();
}
function dayEditDeleteExpense(t){
  if(adminViewBlocked()) return;
  if(!DAY_EDIT||DAY_EDIT.mode!=='edit'||!historyEditableDay(
    (CASH.days||[]).find(x=>x.t===DAY_EDIT.t))) return;
  DAY_EDIT.formDraft=null;
  DAY_EDIT.expenses=DAY_EDIT.expenses.filter(e=>e.t!==t);
  if(DAY_EDIT.editT===t) DAY_EDIT.editT=null;
  renderDayEditExpenses();
}
function dayEditSaveExpense(){
  if(adminViewBlocked()) return;
  if(!DAY_EDIT||DAY_EDIT.mode!=='edit'||!historyEditableDay(
    (CASH.days||[]).find(x=>x.t===DAY_EDIT.t))){
    showToast('👁 VIEW ONLY - only the last closed day can be edited'); return; }
  const supplier=normalizeSupplierName(dayEditEl('dayEditExpSupplier')?.value||'');
  const amt=Number(dayEditEl('dayEditExpAmount')?.value||0);
  if(!supplier){ showToast('Enter supplier / category name'); return; }
  if(FIXED_PAYMENT_SUPPLIERS.includes(supplier)){ showToast(supplier+' is a loan entry - not Admin Payments'); return; }
  if(!(amt>0)){ showToast('Enter amount'); return; }
  const staffName=supplier===STAFF_CAT?(dayEditEl('dayEditExpStaff')?.value||'').trim():'';
  if(supplier===STAFF_CAT&&!staffName){ showToast('Select staff member'); return; }
  const catPay=isCategorySupplier(supplier);
  const payType=catPay?(dayEditEl('dayEditExpPayType')?.value||'SHOP BILL'):'';
  const remark=(dayEditEl('dayEditExpRemark')?.value||'').trim();
  if(catPay&&payType==='CASH PAY'&&!remark){ showToast('Remark is mandatory for CASH PAY'); return; }
  const src=dayEditEl('dayEditExpSource')?.value||'cash';
  const v=validateAdminPaymentSplit({amount:amt,source:src,
    cashAmount:Number(dayEditEl('dayEditExpCash')?.value||0),
    bankAmount:Number(dayEditEl('dayEditExpBank')?.value||0),
    bankChannel:dayEditEl('dayEditExpChannel')?.value||''});
  if(!v.ok){ showToast(v.error); return; }
  const expenseClass=adminAutoClassForSupplier(supplier); // auto, no dropdown
  const dayCat=adminDayEditCategory(supplier);
  const group=expenseAutoGroup(supplier)||'CASH PURCHASES';
  let entry=DAY_EDIT.editT!=null?DAY_EDIT.expenses.find(e=>e.t===DAY_EDIT.editT):null;
  if(entry){
    entry.supplier=supplier; entry.amount=v.amount; entry.source=v.source; entry.method=v.source;
    entry.cashAmount=v.cashAmount; entry.bankAmount=v.bankAmount;
    if(v.bankAmount>0){ entry.bankChannel=v.bankChannel; entry.account=v.bankChannel; }
    else { delete entry.bankChannel; delete entry.account; }
    entry.adminPayment=true; entry.noShiftAdminPayment=true; entry.adminDayShift=true;
    entry.category=dayCat;
    if(dayCat==='Rent'){ const m=/^RENT\s*-\s*(SHOP|ROOM)$/i.exec(supplier); if(m) entry.subcategory=m[1]==='SHOP'?'Shop':'Room'; }
    entry.counterAmount=0; entry.group=group; entry.expenseClass=expenseClass;
    entry.dayCloseExpense=true;
    delete entry.shift; delete entry.shiftStartT;
    if(remark) entry.remark=remark; else delete entry.remark;
    if(staffName) entry.staffName=staffName; else delete entry.staffName;
    if(payType) entry.payType=payType; else delete entry.payType;
    markAdminEntry(entry);
  }else{
    let newT=Date.now(); while(DAY_EDIT.expenses.some(x=>x.t===newT)) newT++;
    entry={supplier,amount:v.amount,source:v.source,method:v.source,
      cashAmount:v.cashAmount,bankAmount:v.bankAmount,
      ...(v.bankAmount>0?{bankChannel:v.bankChannel,account:v.bankChannel}:{}),
      adminPayment:true,noShiftAdminPayment:true,adminDayShift:true,category:dayCat,
      counterAmount:0,group,expenseClass,
      dayCloseExpense:true,t:newT,by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{})};
    if(dayCat==='Rent'){ const m=/^RENT\s*-\s*(SHOP|ROOM)$/i.exec(supplier); if(m) entry.subcategory=m[1]==='SHOP'?'Shop':'Room'; }
    if(remark) entry.remark=remark;
    if(staffName) entry.staffName=staffName;
    if(payType) entry.payType=payType;
    DAY_EDIT.expenses=[...DAY_EDIT.expenses,entry];
  }
  DAY_EDIT.editT=null; DAY_EDIT.formDraft=null;
  renderDayEditExpenses();
  showToast('Expense saved in edit window - tap UPDATE DAY CLOSE to apply');
}
// z165: every closed-day route (DAY AND SHIFT HISTORY tap = read-only,
// history EDIT button, EDIT inside the history view, any editDay
// caller) opens the same Close Day 6-tab layout. Edit is prefilled
// (physical cash last in DAY CLOSE, Admin Payments form in ADMIN
// SHIFT) with UPDATE DAY CLOSE + CANCEL EDIT; the update/cascade
// logic below is unchanged.
function editDay(t){ if(adminViewBlocked()) return;
  if(!isAdminLike()){ showToast('Day Close edit is admin only'); return; }
  const d=(CASH.days||[]).find(x=>Number(x.t)===Number(t));
  if(!d||!isLastClosedDay(d)){
    showToast('👁 VIEW ONLY - only the last closed day can be edited'); return; }
  openDayCloseModal(t,'edit'); }
function viewDayClose(t){
  if(!isAdminLike()){ showToast('DAY AND SHIFT HISTORY is admin only'); return; }
  openDayCloseModal(t,'view'); }
const DAY_EDIT_FORM_IDS=['dayEditExpSupplier','dayEditExpStaff','dayEditExpAmount',
  'dayEditExpSource','dayEditExpCash','dayEditExpBank','dayEditExpChannel',
  'dayEditExpPayType','dayEditExpRemark'];
function captureDayEditDraft(){
  if(!DAY_EDIT) return;
  const phys=document.getElementById('dayEditPhysical');
  if(phys) DAY_EDIT.physical=phys.value;
  if(DAY_EDIT_FORM_IDS.some(id=>document.getElementById(id))){
    const draft={};
    DAY_EDIT_FORM_IDS.forEach(id=>{ const el=document.getElementById(id);
      if(el) draft[id]=el.value; });
    DAY_EDIT.formDraft=draft;
  }
}
function setDayEditTab(tab){
  if(!DAY_EDIT||!CD_TABS.some(([k])=>k===tab)) return;
  if(DAY_EDIT.mode==='view'){ setHistoryInnerTab(tab); return; }
  captureDayEditDraft();
  DAY_EDIT.tab=DAY_EDIT.tab===tab?'':tab;
  renderDayEditModal();
}
function dayEditPhysicalInput(){
  if(!DAY_EDIT) return;
  const el=document.getElementById('dayEditPhysical');
  if(el) DAY_EDIT.physical=el.value;
  const box=document.getElementById('dayEditPhysicalStatus');
  if(!box) return;
  const d=(CASH.days||[]).find(x=>x.t===DAY_EDIT.t);
  const raw=String(DAY_EDIT.physical||'').trim();
  if(!d||raw===''||!(Number(raw)>=0)){ box.textContent=''; box.className='hidden'; return; }
  const M=closeDayModelDay(d,DAY_EDIT.expenses);
  const phys=round2(Number(raw)), diff=round2(phys-M.expected);
  const st=physicalStatusOf(diff);
  const base='Expected Main Cash AED '+fmt(M.expected)+' • Physical Main Cash AED '+fmt(phys)
    +' • Counter Change Carry Forward AED '+fmt(M.change)
    +' • Total Cash AED '+fmt(phys+Number(M.change||0))+' • ';
  if(st==='MATCHED'){ box.textContent=base+'✅ MATCHED'; box.className='mt-3 text-center font-black rounded-xl py-3 bg-emerald-600'; }
  else if(st==='SHORT'){ box.textContent=base+'🔴 SHORT AED '+fmt(Math.abs(diff)); box.className='mt-3 text-center font-black rounded-xl py-3 bg-red-700'; }
  else { box.textContent=base+'🟡 EXCESS AED '+fmt(diff); box.className='mt-3 text-center font-black rounded-xl py-3 bg-amber-500 text-slate-900'; }
}
function renderDayEditModal(){
  if(!DAY_EDIT) return;
  captureDayEditDraft();
  const d=(CASH.days||[]).find(x=>x.t===DAY_EDIT.t);
  const fields=document.getElementById('editModalFields');
  if(!d||!fields) return;
  const edit=DAY_EDIT.mode==='edit';
  const M=closeDayModelDay(d,edit?DAY_EDIT.expenses:null);
  if(edit){
    fields.innerHTML='<div class="space-y-1.5 text-sm">'
      +cdAccordionHtml(M,DAY_EDIT.tab,'setDayEditTab',{physicalMode:'edit',
        physicalValue:DAY_EDIT.physical,editAdmin:true,
        showEditButton:false,dayT:d.t})
      +'</div>';
  }else{
    // z176: big vertical DAY CLOSE / SHIFT 1 CLOSE / SHIFT 2 CLOSE
    // (existing closes only), one open; the snapshot 6-section
    // accordion lives inside DAY CLOSE.
    const editable=historyEditableDay(d);
    const closes=dayClosesForDay(d);
    const sections=[['dayclose','DAY CLOSE']]
      .concat([1,2].filter(n=>closes.some(c=>histCloseShiftNo(d,c)===n))
        .map(n=>['shift'+n+'close','SHIFT '+n+' CLOSE']));
    if(DAY_EDIT.outer&&!sections.some(([k])=>k===DAY_EDIT.outer)) DAY_EDIT.outer='dayclose';
    fields.innerHTML=
      '<div class="flex gap-2 mb-2"><button type="button" onclick="printDailyReport('+Number(d.t)+')" class="flex-1 py-3 rounded-full font-black text-xs" style="background:#dcfce7;color:#166534;border:1px solid #86efac">🖨 PRINT REPORT</button>'
      +'<button type="button" onclick="shareDailyReport('+Number(d.t)+')" class="flex-1 py-3 rounded-full font-black text-xs" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">↗ SHARE REPORT</button></div>'
      +'<div class="text-center font-black text-[12px] rounded-full py-2 mb-1 '
      +(editable?'bg-sky-600':'bg-slate-700 text-slate-300')+'">'
      +(editable?'✏️ EDIT AVAILABLE - LAST CLOSED DAY':'👁 VIEW ONLY')+'</div>'
      +'<div class="space-y-1.5 text-sm">'
      +sections.map(([k,label])=>{
          const open=DAY_EDIT.outer===k;
          const body=!open?'':k==='dayclose'
            ?cdAccordionHtml(M,DAY_EDIT.innerTab,'setHistoryInnerTab',
              {physicalMode:'view',physicalValue:DAY_EDIT.physical,
               editAdmin:false,showEditButton:editable,dayT:d.t})
            :historyShiftSectionHtml(d,Number(k.slice(5,6)),editable);
          return `<button type="button" aria-expanded="${open}" onclick="setHistorySection('${k}')" class="w-full flex items-center justify-between gap-3 px-4 py-4 mt-2 rounded-2xl font-black text-[15px] leading-tight" style="min-height:56px;${open?'background:#fde68a;color:#92400e;border:2px solid #d97706':'background:#1e293b;color:#e2e8f0;border:1px solid #475569'}"><span>${label}</span><span class="shrink-0 text-[12px] px-3 py-1.5 rounded-full" style="${open?'background:#92400e;color:#fde68a':'background:#334155;color:#cbd5e1'}">${open?'🙈 HIDE':'👁 VIEW'}</span></button>`
            +(open?`<div class="px-1 pb-2">${body}</div>`:'');
        }).join('')
      +'</div>';
  }
  if(edit&&DAY_EDIT.tab==='admin'){
    renderDayEditExpenses();
    if(DAY_EDIT.formDraft){
      DAY_EDIT_FORM_IDS.forEach(id=>{ const el=document.getElementById(id);
        if(el&&DAY_EDIT.formDraft[id]!=null) el.value=DAY_EDIT.formDraft[id]; });
      DAY_EDIT.formDraft=null;
      dayEditExpInput();
    }
  }
  if(edit&&DAY_EDIT.tab==='dayclose') dayEditPhysicalInput();
}
function openDayCloseModal(t,mode){
  const d=(CASH.days||[]).find(x=>x.t===t); if(!d) return;
  if(!isAdminLike()){ showToast('DAY AND SHIFT HISTORY is admin only'); return; }
  if(mode==='edit'&&!isLastClosedDay(d)){
    showToast('👁 VIEW ONLY - only the last closed day can be edited');
    mode='view'; }
  DAY_EDIT={t:d.t,mode,tab:'dayclose',outer:'dayclose',innerTab:'dayclose',
    editT:null,formDraft:null,
    physical:d.physicalCash!=null?String(d.physicalCash):'',
    expenses:JSON.parse(JSON.stringify(dayCloseExpenses(d.snapshot&&d.snapshot.expenses)))};
  openEdit(mode==='edit'?'EDIT DAY CLOSE':'DAY AND SHIFT HISTORY - '+(d.date||''),[],async v=>{
    if(mode==='view'){ DAY_EDIT=null; return; }
    const physRaw=(document.getElementById('dayEditPhysical')?.value
      ??(DAY_EDIT?DAY_EDIT.physical:''));
    const working=DAY_EDIT?JSON.parse(JSON.stringify(DAY_EDIT.expenses)):[];
    DAY_EDIT=null;
    if(String(physRaw).trim()===''||!(Number(physRaw)>=0)){ showToast('Enter physical main cash'); return; }
    const newPhys=round2(Number(physRaw));
    await loadCash();
    const days=CASH.days||[];
    const rec=days.find(x=>x.t===t);
    if(!rec){ showToast('Day close not found'); return; }
    if(!isAdminLike()||!isLastClosedDay(rec)){
      showToast('👁 VIEW ONLY - only the last closed day can be edited'); return; }
    const isLast=true; // guarded above: cascade current opening, last only
    const oldPhys=rec.physicalCash!=null?Number(rec.physicalCash)
      :(rec.openingPettyNext!=null?Number(rec.openingPettyNext):newPhys);
    const deltaPhys=round2(newPhys-oldPhys);
    if(!rec.snapshot) rec.snapshot={expenses:[]};
    if(!Array.isArray(rec.snapshot.expenses)) rec.snapshot.expenses=[];
    const oldAdd=dayCloseExpensesTotal(rec.snapshot.expenses);
    const newAdd=round2(working.reduce((a,e)=>a+adminCashAmt(e),0));
    const oldAddAll=dayCloseExpensesAllTotal(rec.snapshot.expenses);
    const newAddAll=round2(working.reduce((a,e)=>a+Number(e.amount||0),0));
    const expenseDelta=round2(newAddAll-oldAddAll); // classification total
    const cashDelta=round2(newAdd-oldAdd); // expected/main cash only
    const bankDeltaBy={magnetic:0,network:0};
    dayCloseExpenses(rec.snapshot.expenses).forEach(e=>{ const c=adminBankChannel(e); if(c) bankDeltaBy[c]=round2(bankDeltaBy[c]-adminBankAmt(e)); });
    working.forEach(e=>{ const c=adminBankChannel(e); if(c) bankDeltaBy[c]=round2(bankDeltaBy[c]+adminBankAmt(e)); });
    rec.snapshot.expenses=[...rec.snapshot.expenses.filter(e=>!e.dayCloseExpense),
      ...JSON.parse(JSON.stringify(working))];
    rec.addExpensesTotal=newAdd;
    rec.addExpensesBankTotal=round2(working.reduce((a,e)=>a+adminBankAmt(e),0));
    rec.addExpensesAllTotal=newAddAll;
    rec.expense=round2(Number(rec.expense||0)+expenseDelta);
    // Bank part edit/delete restores/deducts the selected bank exactly.
    ['magnetic','network'].forEach(c=>{ if(Math.abs(bankDeltaBy[c])>=0.005){
      CASH[bankKey(c)]=round2(bankBal(c)-bankDeltaBy[c]);
      if(c==='magnetic'&&rec.bankMagBalance!=null) rec.bankMagBalance=round2(Number(rec.bankMagBalance)-bankDeltaBy[c]);
      if(c==='network'&&rec.bankNetBalance!=null) rec.bankNetBalance=round2(Number(rec.bankNetBalance)-bankDeltaBy[c]);
    }});
    if(rec.bankMagBalance!=null||rec.bankNetBalance!=null)
      rec.bankBalance=round2(Number(rec.bankMagBalance||0)+Number(rec.bankNetBalance||0));
    const baseExpected=rec.expectedCash!=null?Number(rec.expectedCash)
      :(rec.report&&rec.report.cashOffice!=null?Number(rec.report.cashOffice):oldPhys);
    rec.expectedCash=round2(baseExpected-cashDelta);
    rec.physicalCash=newPhys;
    rec.physicalMainCash=newPhys;
    rec.expectedMainCash=rec.expectedCash;
    if(rec.counterChange!=null){ rec.counterChangeCarryForward=Number(rec.counterChange);
      rec.totalCash=round2(newPhys+Number(rec.counterChange)); }
    rec.physicalDiff=round2(newPhys-rec.expectedCash);
    rec.physicalStatus=physicalStatusOf(rec.physicalDiff);
    rec.openingPettyNext=newPhys;
    rec.main=round2(Number(rec.main||0)-cashDelta);
    if(rec.report){
      rec.report.totalExp=round2(Number(rec.report.totalExp||0)+expenseDelta);
      rec.report.cashOffice=round2(Number(rec.report.cashOffice||0)-cashDelta);
      rec.report.cashTotal=round2(Number(rec.report.cashTotal||0)-cashDelta);
      if(rec.report.totalExpCash!=null) rec.report.totalExpCash=round2(Number(rec.report.totalExpCash)+cashDelta);
      rec.report.addExpensesTotal=newAdd;
      rec.report.expectedCash=rec.expectedCash;
      rec.report.physicalDiff=rec.physicalDiff;
      rec.report.physicalStatus=rec.physicalStatus;
      rec.report.openingPettyNext=newPhys;
      rec.report.physicalMainCash=newPhys;
      rec.report.expectedMainCash=rec.expectedCash;
      if(rec.counterChange!=null){ rec.report.counterChangeCarryForward=Number(rec.counterChange);
        rec.report.totalCash=round2(newPhys+Number(rec.counterChange)); }
    }
    let cascadeMsg='';
    if(isLast&&!CASH.dayOpen){
      CASH.petty=newPhys;
      if(rec.counterChange!=null) CASH.openingChange=Number(rec.counterChange);
      cascadeMsg=' • Next opening petty AED '+fmt(newPhys);
    }else if(isLast&&CASH.dayOpen){
      const first=todayShiftStarts()[0]||null;
      const odBefore=openingDiffInfo(todayShiftStarts(),true);
      if(odBefore&&first){
        // Opening difference exists: previous Day Close edit
        // changes forwarded only; cashier received/given stays
        // as typed (1500 never becomes 1450). Admin Shift
        // difference clears when forwarded reaches received.
        first.forwardedOpeningPetty=newPhys;
        if(first.cashierReceivedOpening==null)
          first.cashierReceivedOpening=Number(first.givenCash||0);
        CASH.petty=Number(first.givenCash||0);
        cascadeMsg=' • Forwarded opening petty AED '+fmt(newPhys)
          +' • Cashier received AED '+fmt(first.cashierReceivedOpening)+' unchanged';
      }else{
        // No opening difference: shift opening petty and first
        // shift given by the same delta. Shift 2 petty is
        // Shift 1 closing main cash, unchanged.
        CASH.petty=round2(Number(CASH.petty||0)+deltaPhys);
        if(first){
          first.givenCash=round2(Number(first.givenCash||0)+deltaPhys);
          first.forwardedOpeningPetty=newPhys;
          first.cashierReceivedOpening=first.givenCash;
          if(first.prevCloseTotal!=null) first.prevCloseTotal=round2(Number(first.prevCloseTotal)+deltaPhys);
          if(first.prevMainCash!=null) first.prevMainCash=round2(Number(first.prevMainCash)+deltaPhys);
        }
        cascadeMsg=' • Current opening petty adjusted '+(deltaPhys<0?'-':'+')+'AED '+fmt(Math.abs(deltaPhys))
          +(first?' • Shift '+first.shift+' given updated':'');
      }
    }else{
      cascadeMsg=' • ⚠️ Older day close: record only, no cascade to current petty (not last day close)';
    }
    await saveCash();
    showToast('✅ Day close updated - '+rec.physicalStatus
      +(rec.physicalStatus==='MATCHED'?'':' AED '+fmt(Math.abs(rec.physicalDiff)))+cascadeMsg);
  },mode==='edit'?'UPDATE DAY CLOSE':'CLOSE');
  const cancelBtn=document.getElementById('editModalCancel');
  if(cancelBtn) cancelBtn.textContent=mode==='edit'?'✖ CANCEL EDIT':'← BACK TO HISTORY';
  const modalBox=document.getElementById('editModalTitle')?.parentElement;
  if(modalBox) modalBox.style.maxWidth='560px';
  renderDayEditModal();
  if(mode==='edit'){ try{
    loadStaffConfig().then(()=>{ if(DAY_EDIT&&DAY_EDIT.mode==='edit'&&DAY_EDIT.tab==='admin'
      &&!(dayEditEl('dayEditExpSupplier')?.value||'').trim()) renderDayEditExpenses(); }).catch(()=>{});
  }catch(e){} }
}
function deleteShift(t){
  if(adminViewBlocked()) return;
  { const dc=(CASH.counterCloses||[]).find(x=>x.t===t);
    if(dc&&(!CASH.dayOpen||Number(dc.t||0)<=(CASH.dayStartT||0))){
      showToast('👁 VIEW ONLY - past shift closes cannot be deleted here'); return; } }
  if(shiftCloseEditBlocked((CASH.counterCloses||[]).find(x=>x.t===t))) return;
  // Shift 1 cannot be deleted while a shift-2 give-back depends on it.
  const today=dayShifts();
  if(today.length&&today[0].t===t&&shift2Added()){ showToast('Shift 2 cash already given to counter - delete the old Shift 2 entry in ADMIN first'); return; }
  confirmEdit('Delete this counter close?',async()=>{ ADMIN_VIEW=null; clearCcDraft(true); CASH.counterCloses=(CASH.counterCloses||[]).filter(x=>x.t!==t); const rem=dayShifts(); CASH.lastCounterCloseT=rem.length?Math.max(...rem.map(x=>x.t)):(CASH.dayStartT||0); await saveCash(); showToast('🗑 Counter close deleted'); }); }
function deleteDay(t){ if(adminViewBlocked()) return; if(!isAdminLike()){ showToast('Day Close delete is admin only'); return; } const d=(CASH.days||[]).find(x=>x.t===t); if(!d) return;
  if(!isLastClosedDay(d)){
    showToast('👁 VIEW ONLY - only the last closed day can be deleted'); return; }
  const isLast=true;
  confirmEdit(isLast&&d.snapshot&&!CASH.dayOpen?'Delete this day close and restore the day as it was before closing? Opening petty/change revert to that day.':(isLast&&CASH.dayOpen?'Delete this day close? Next day is already open, so its opening petty will NOT be changed.':'Delete this day close?'),async()=>{
    if(d.bankMagBalance!=null||d.bankNetBalance!=null){ CASH.bankMagBalance=(CASH.bankMagBalance||0)-Number(d.cardMag||0)-Number(d.adminCardReturnMag||0); CASH.bankNetBalance=(CASH.bankNetBalance||0)-Number(d.cardNet||0)-Number(d.adminCardReturnNet||0); } else CASH.bankBalance=(CASH.bankBalance||0)-Number(d.card||0);
    CASH.days=CASH.days.filter(x=>x.t!==t);
    if(isLast&&d.snapshot&&!CASH.dayOpen){ const sn=JSON.parse(JSON.stringify(d.snapshot));
      // Restore that day exactly: petty/openingChange revert to the
      // snapshot (that day's opening), not the next-day carryover.
      // counterCloses/temp loans were never cleared at close, so the
      // restored day's shift closes and pending loans reappear as-is;
      // shiftOpenEditable (current admin setting) is preserved.
      CASH.petty=sn.petty; CASH.income=sn.income; CASH.counter=sn.counter; CASH.expenses=sn.expenses; CASH.incomes=sn.incomes; CASH.transfers=sn.transfers; CASH.bankToMain=sn.bankToMain; CASH.bankMainEntries=sn.bankMainEntries; CASH.openingChange=sn.openingChange||0; CASH.counterAdds=sn.counterAdds||[]; CASH.shiftStarts=sn.shiftStarts||[]; CASH.adminShiftOpenings=sn.adminShiftOpenings||[]; CASH.carryMismatch=sn.carryMismatch||null; CASH.businessDate=sn.businessDate||d.businessDate||''; CASH.dayStartT=sn.dayStartT; CASH.lastCounterCloseT=sn.lastCounterCloseT; CASH.dayOpen=true;
      const pe=document.getElementById('physicalCash'); if(pe) pe.value='';
    }
    clearCcSessionState();
    await saveCash(); showToast('🗑 Day close deleted'); }); }
function deleteExpense(idx){ if(adminViewBlocked()) return; const e=(CASH.expenses||[])[idx]; if(!e) return;
  if(cashEditBlocked(e)) return;
  if(e.supplierSupportInvoice){ deleteIncome(e.linkedIncomeT); return; }
  if(e.adminPayment||e.dayCloseExpense){ deleteAdminPaymentCash(idx); return; }
  confirmEdit('Delete this expense?',async()=>{ clearCashEditIf('expense',e.t); CASH.counter=(CASH.counter||0)-expCounterAmt(e); /* dayCloseExpense counterAmount is 0, counter untouched */ if(e.loanT){ const li=(CASH.tempLoans||[]).findIndex(x=>x.t===e.loanT&&!x.repaid); if(li>=0) CASH.tempLoans.splice(li,1); } CASH.expenses.splice(idx,1); await saveCash(); showToast('🗑 Expense deleted'); }); }
async function toggleExpenseCredit(idx){ if(adminViewBlocked()) return; const e=(CASH.expenses||[])[idx]; if(!e||e.dayCloseExpense||e.adminPayment||e.supplierSupportInvoice||expenseAutoGroup(e.supplier)) return;
  if(cashEditBlocked(e)) return; e.group=expenseGroup(e)==='CREDIT BILL PAYMENTS'?'CASH PURCHASES':'CREDIT BILL PAYMENTS'; markAdminEntry(e); await saveCash(); showToast(e.group==='CREDIT BILL PAYMENTS'?'✅ Credit Bill Payment':'✅ Cash Purchase'); }

function editTransfer(t){ if(adminViewBlocked()) return; const e=(CASH.transfers||[]).find(x=>x.t===t); if(!e) return;
  if(cashEditBlocked(e)) return; openEdit(e.type==='shift2'?'EDIT ADD COUNTER SHIFT 2 (OLD)':'EDIT OLD COUNTER TRANSFER',[{key:'amount',label:'Amount',value:e.amount,type:'number'}],async v=>{ CASH.counter=(CASH.counter||0)+(v.amount-Number(e.amount||0)); e.amount=v.amount; markAdminEntry(e); await saveCash(); showToast('✅ Entry updated'); }); }
function deleteTransfer(t){ if(adminViewBlocked()) return; const e=(CASH.transfers||[]).find(x=>x.t===t); if(!e) return;
  if(cashEditBlocked(e)) return; confirmEdit('Delete this entry?',async()=>{ CASH.counter=(CASH.counter||0)-Number(e.amount||0); CASH.transfers=CASH.transfers.filter(x=>x.t!==t); await saveCash(); showToast('🗑 Entry deleted'); }); }
function editTempPay(idx){ if(adminViewBlocked()) return; const e=(CASH.tempPays||[])[idx]; if(!e) return; if(cashEditBlocked(e,'loanEdit')) return; editLoanInPayments('giveLoan',idx,e,'Give Loan'); }
function editLoanInPayments(kind,idx,e,supplier){
  if(adminViewBlocked()) return;
  beginCashEdit({kind,idx,t:e.t,supplier,draftName:e.name||'',
    loanParty:kind==='giveLoan'?loanPartyOf(e):'',
    returned:!!e.returned,returnedT:e.returnedT||null,repaidT:e.repaidT||null,
    returnedMethod:e.returned?returnedMethodOf(e):'cash'});
  goCashEntry('main',null,'expSupplier');
  document.getElementById('expSupplier').value=supplier;
  document.getElementById('expAmount').value=e.amount;
  updateExpStaffField();
  refreshCashEditUI();
}
function deleteTempPay(idx){ if(adminViewBlocked()) return; const e=(CASH.tempPays||[])[idx]; if(!e) return;
  if(cashEditBlocked(e,'loanOrig')) return;
  // Deleting the Give Loan record removes that loan entry (and
  // its Give Back record with it). Deleting only the Give Back
  // record is deleteGiveBack below, which restores pending.
  confirmEdit(e.returned?'Delete this Give Loan? Its Give Back record will also be removed.':'Delete this entry?',async()=>{
    clearCashEditIf('giveLoan',e.t);
    const at=(CASH.tempPays||[]).indexOf(e); if(at>=0) CASH.tempPays.splice(at,1);
    await saveCash(); showToast('🗑 Entry deleted'); }); }
function deleteGiveBack(idx){ if(adminViewBlocked()) return; const e=(CASH.tempPays||[])[idx]; if(!e||!e.returned) return;
  if(cashEditBlocked(e,'settleReturn')) return;
  confirmEdit('Delete this Give Back Loan? The pending loan amount will be restored.',async()=>{
    clearCashEditIf('giveLoan',e.t);
    const pending=(CASH.tempPays||[]).find(x=>x!==e&&x.t===e.t&&!x.returned);
    if(pending){ pending.amount=Math.round((Number(pending.amount||0)+Number(e.amount||0))*100)/100; markAdminEntry(pending);
      const at=(CASH.tempPays||[]).indexOf(e); if(at>=0) CASH.tempPays.splice(at,1);
    } else { e.returned=false; delete e.returnedT; delete e.returnedMethod; delete e.returnedBy; delete e.returnedShift; delete e.returnedShiftStartT; delete e.returnedAdminDayShift; delete e.excludeAddback; markAdminEntry(e); }
    await saveCash(); showToast('🗑 Give Back deleted - pending loan restored'); }); }
function editTempLoan(idx){ if(adminViewBlocked()) return; const e=(CASH.tempLoans||[])[idx]; if(!e) return; if(cashEditBlocked(e,'loanEdit')) return; editLoanInPayments('getLoan',idx,e,'Get Cash Loan'); }
function deleteTempLoan(idx){ if(adminViewBlocked()) return; const e=(CASH.tempLoans||[])[idx]; if(!e) return;
  if(cashEditBlocked(e,'loanOrig')) return;
  // Deleting the Get Cash Loan record removes that loan entry
  // (and its Repay record with it). Deleting only the Repay
  // record is deleteTempLoanRepay, which restores pending.
  confirmEdit(e.repaid?'Delete this Get Cash Loan? Its Repay record will also be removed.':'Delete this entry?',async()=>{
    clearCashEditIf('getLoan',e.t);
    const at=(CASH.tempLoans||[]).indexOf(e); if(at>=0) CASH.tempLoans.splice(at,1);
    await saveCash(); showToast('🗑 Entry deleted'); }); }
function editBankPay(t){ if(adminViewBlocked()) return; const e=(CASH.bankPayments||[]).find(x=>x.t===t); if(!e) return;
  if(cashEditBlocked(e)) return;
  beginCashEdit({kind:'bankPay',t:e.t});
  goCashEntry('bank','bankpay','bankPayName');
  document.getElementById('bankPayName').value=e.name||'';
  const a=document.getElementById('bankPayAccount'); if(a) a.value=(e.account==='network')?'network':'magnetic';
  document.getElementById('bankPayAmount').value=e.amount;
  refreshCashEditUI(); }
function deleteBankPay(t){ if(adminViewBlocked()) return; const e=(CASH.bankPayments||[]).find(x=>x.t===t); if(!e) return;
  if(cashEditBlocked(e)) return; confirmEdit('Delete this bank payment?',async()=>{ clearCashEditIf('bankPay',t); CASH[bankKey(e.account||'')]=(CASH[bankKey(e.account||'')]||0)+Number(e.amount||0); CASH.bankPayments=CASH.bankPayments.filter(x=>x.t!==t); await saveCash(); showToast('🗑 Bank payment deleted'); }); }

function localDateTimeValue(t){ const d=new Date(t),z=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes()); }
function openDayPopup(){
  if(adminViewBlocked()) return;
  if(CASH.dayOpen){ showToast('Day already open - '+businessDateLineText()); return; }
  // Previous day close: opening petty = physical carryover and counter
  // change = carryover change; admin preset/300 are first-day fallback
  // only and must not override the carryover.
  const prevCloseDay=hasPrevDayClose(), openLocked=shiftOpenLocked();
  openEdit('DAY OPEN',[
    {key:'when',label:'Start Date & Time (check date)',value:localDateTimeValue(Date.now()),type:'datetime-local'},
    {key:'businessDate',label:'Business Date (evening open = next day)',value:defaultBusinessDate(Date.now()),type:'date'},
    {key:'opening',label:'Opening Petty Cash to Counter (Opening Balance)'+(prevCloseDay?' - previous day close carryover':'')+(openLocked?' (locked by Admin)':''),value:Number(CASH.petty||0),type:'number',readonly:openLocked},
    {key:'change',label:'Counter Change Carry Forward IN'+(prevCloseDay?' - carryover':'')+(openLocked?' (locked by Admin)':''),value:prevCloseDay?carryoverChange():300,type:'number',readonly:openLocked}],async v=>{
    const t=new Date(v.when).getTime();
    if(!t){ showToast('Select date and time'); return; }
    if(t>Date.now()+60000){ showToast('Date/time cannot be in future'); return; }
    if(!(Number(v.opening)>=0)||String(v.opening)===''){ showToast('Enter opening balance'); return; }
    if(!(Number(v.change)>=0)){ showToast('Enter counter change'); return; }
    if(!validBusinessDate(v.businessDate)){ showToast('Select business date'); return; }
    await loadCash();
    if(CASH.dayOpen){ showToast('Day already open'); return; }
    CASH.petty=Number(v.opening); CASH.openingChange=Number(v.change);
    CASH.businessDate=v.businessDate;
    CASH.dayOpen=true; CASH.dayStartT=t; CASH.lastCounterCloseT=t;
    clearCcSessionState();
    await saveCash(); setCashTab('counter'); showToast('✅ Day open - '+businessDateLineText()+' - Start Live Shift 1');
  },'DAY OPEN');
}
async function addPettyCash(){ // ADD TO COUNTER: previous day total cash given to counter, opens the day
  if(adminViewBlocked()) return;
  if(CASH.dayOpen){ showToast('Day already open'); return; }
  const amt=Number(document.getElementById('pettyAddAmt').value||0);
  if(!(amt>0)){ showToast('Enter amount'); return; }
  // After a day close CASH.petty already holds the physical carryover,
  // so the entered previous-day total replaces it (never adds on top,
  // which would double-count) and the carryover change is kept.
  if(hasPrevDayClose()){ CASH.petty=amt; CASH.openingChange=carryoverChange(); }
  else { CASH.petty=(CASH.petty||0)+amt; CASH.openingChange=300; }
  CASH.businessDate=defaultBusinessDate(Date.now()); CASH.dayOpen=true; CASH.dayStartT=Date.now(); CASH.lastCounterCloseT=CASH.dayStartT;
  document.getElementById('pettyAddAmt').value='';
  clearCcSessionState();
  await saveCash(); showToast('✅ Day open - cash given to counter');
}
// Supplier list + indirect expense categories live OUTSIDE the app in
// Firestore pettycash/supplier-database (suppliersJson / indirectJson).
// The app loads it on Daily Sale load (loadCash) and caches it in
// localStorage, so suggestions work from cache if the fetch fails.
// Fixed loan names stay hardcoded (FIXED_PAYMENT_SUPPLIERS) and loan /
// customer names are never added to the supplier database.
let SUPPLIERS=[];
let SUPPLIER_INDIRECT=null;
let SUPPLIER_GROUPS={}; // groupsJson: exact supplier NAME -> 'DIRECT' | 'INDIRECT:RENT' etc.
function supplierExpenseGroup(name){
  const key=supplierNameKey(name||'');
  if(!key) return '';
  for(const k of Object.keys(SUPPLIER_GROUPS||{})){
    if(supplierNameKey(k)===key) return String(SUPPLIER_GROUPS[k]||'').trim().toUpperCase();
  }
  return '';
}
try{
  const cachedSup=JSON.parse(localStorage.getItem('wmSupplierDatabase')||'null');
  if(cachedSup&&Array.isArray(cachedSup.suppliers)) SUPPLIERS=cachedSup.suppliers.filter(n=>typeof n==='string'&&n.trim());
  if(cachedSup&&cachedSup.indirect&&Array.isArray(cachedSup.indirect.categories)&&cachedSup.indirect.categories.length){
    SUPPLIER_INDIRECT=cachedSup.indirect;
    CATEGORY_SUPPLIERS.length=0; cachedSup.indirect.categories.forEach(c=>CATEGORY_SUPPLIERS.push(c));
  }
  if(cachedSup&&cachedSup.groups&&typeof cachedSup.groups==='object'&&!Array.isArray(cachedSup.groups)) SUPPLIER_GROUPS=cachedSup.groups;
}catch(e){}
function cacheSupplierDatabase(){
  try{ localStorage.setItem('wmSupplierDatabase',JSON.stringify({suppliers:SUPPLIERS,indirect:SUPPLIER_INDIRECT,groups:SUPPLIER_GROUPS})); }catch(e){}
}
async function loadSupplierDatabase(){
  try{
    if(!initFirebase()) return;
    const doc=await DB.collection('pettycash').doc('supplier-database').get();
    if(!doc.exists) return;
    const data=doc.data()||{};
    const list=JSON.parse(data.suppliersJson||'[]');
    if(Array.isArray(list)&&list.length) SUPPLIERS=list.filter(n=>typeof n==='string'&&n.trim());
    if('groupsJson' in data){
      try{ const g=JSON.parse(data.groupsJson||'{}'); SUPPLIER_GROUPS=(g&&typeof g==='object'&&!Array.isArray(g))?g:{}; }catch(e){ SUPPLIER_GROUPS={}; }
    }
    const indirect=JSON.parse(data.indirectJson||'null');
    if(indirect&&Array.isArray(indirect.categories)&&indirect.categories.length){
      SUPPLIER_INDIRECT=indirect;
      CATEGORY_SUPPLIERS.length=0; indirect.categories.forEach(c=>CATEGORY_SUPPLIERS.push(c));
    }
    cacheSupplierDatabase();
  }catch(e){ console.error(e); }
}
// New rule (Muhsin, 2026-12-25): a NEW supplier name typed on a payment
// is NOT added to the fixed supplier database any more. It goes to the
// CUSTOM list (CASH.customSuppliers in cash-ledger, persisted by the
// caller's saveCash) and stays there until Muhsin decides, and a
// notification is created for him in pettycash/notifications. Names
// already in the fixed database, categories/indirect, the fixed loan
// names, excluded names (APPAM CIRNER/CORNER, WELLMART, SUPPLIER
// PAYMENT, Give Loan customer names) and TEAM ENVIRO do nothing. A name
// already in the custom list is not duplicated and does not notify again.
function newSupplierDecision(name){
  const clean=String(name||'').trim().replace(/\s+/g,' ').toUpperCase();
  if(!clean||clean==='OTHER INCOME'||isCategorySupplier(clean)||supplierAutoAddExcluded(clean)||/TEAM ENVIRO/i.test(clean)) return {action:'skip',clean};
  const key=supplierNameKey(clean);
  if(SUPPLIERS.some(n=>supplierNameKey(n)===key)) return {action:'skip',clean};
  if((CASH.customSuppliers||[]).some(n=>supplierNameKey(n)===key)) return {action:'already-custom',clean};
  return {action:'new',clean};
}

// ===== NOTIFICATION APPEND (pettycash/notifications) =====
// Every append is one Firestore transaction (same pattern as the
// original new-supplier note). Prune keeps the last ~200 entries total
// and never prunes a NEW (not DONE) entry. TEST MODE never writes a
// real notification (test entries restore with the snapshot instead).
function notifId(prefix){ return prefix+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8); }
function pruneNotifEntries(entries){
  const list=Array.isArray(entries)?entries.slice():[];
  if(list.length<=200) return list;
  const newCount=list.filter(x=>x&&x.status!=='DONE').length;
  const doneKeep=Math.max(0,200-newCount);
  const doneIdx=list.map((x,i)=>({x,i})).filter(o=>o.x&&o.x.status==='DONE')
    .sort((a,b)=>(Number(b.x.t||0)-Number(a.x.t||0))||(b.i-a.i)).slice(0,doneKeep).map(o=>o.i);
  const keep=new Set(doneIdx);
  return list.filter((x,i)=>(x&&x.status!=='DONE')||keep.has(i));
}
async function appendNotification(entry){
  if(TEST_MODE.on) return false;
  try{
    if(!initFirebase()) return false;
    const ref=DB.collection('pettycash').doc('notifications');
    await DB.runTransaction(async tx=>{
      const doc=await tx.get(ref);
      const data=doc.exists?(doc.data()||{}):{};
      const entries=Array.isArray(data.entries)?data.entries.slice():[];
      entries.push(entry);
      tx.set(ref,{entries:pruneNotifEntries(entries)},{merge:true});
    });
    refreshNotifBadge();
    return true;
  }catch(e){ console.error(e); return false; }
}
// Shift-close notification upsert: re-closing a shift in admin work
// updates the existing card for that shift (same shiftStartT, or same
// business date + shift) instead of creating a duplicate. Status is
// kept, so a dismissed card does not come back as NEW.
async function upsertShiftCloseNotification(entry){
  if(TEST_MODE.on) return false;
  try{
    if(!initFirebase()) return false;
    const ref=DB.collection('pettycash').doc('notifications');
    await DB.runTransaction(async tx=>{
      const doc=await tx.get(ref);
      const data=doc.exists?(doc.data()||{}):{};
      const entries=Array.isArray(data.entries)?data.entries.slice():[];
      const at=entries.findIndex(x=>x&&String(x.type||'').replace(/_/g,'-')==='shift-close'
        &&((entry.shiftStartT&&Number(x.shiftStartT||0)===Number(entry.shiftStartT))
          ||(entry.businessDate&&x.businessDate===entry.businessDate&&Number(x.shift)===Number(entry.shift))));
      if(at>=0) entries[at]={...entries[at],...entry,id:entries[at].id,status:entries[at].status||'NEW'};
      else entries.push(entry);
      tx.set(ref,{entries:pruneNotifEntries(entries)},{merge:true});
    });
    refreshNotifBadge();
    return true;
  }catch(e){ console.error(e); return false; }
}
// Mark matching NEW new-supplier notifications DONE (Supplier Master
// add/merge/delete). Skipped in TEST MODE so a test action never
// touches real notifications.
async function markSupplierNotifsDone(names){
  if(TEST_MODE.on) return;
  const keys=new Set((Array.isArray(names)?names:[names]).map(n=>supplierNameKey(n||'')).filter(Boolean));
  if(!keys.size) return;
  try{
    if(!initFirebase()) return;
    const ref=DB.collection('pettycash').doc('notifications');
    await DB.runTransaction(async tx=>{
      const doc=await tx.get(ref);
      const data=doc.exists?(doc.data()||{}):{};
      const entries=Array.isArray(data.entries)?data.entries.slice():[];
      let changed=false;
      const next=entries.map(x=>{
        if(x&&x.status!=='DONE'&&(!x.type||x.type==='new-supplier')&&keys.has(supplierNameKey(x.supplier||''))){
          changed=true; return {...x,status:'DONE'};
        }
        return x;
      });
      if(changed) tx.set(ref,{entries:pruneNotifEntries(next)},{merge:true});
    });
    refreshNotifBadge();
  }catch(e){ console.error(e); }
}
async function renameSupplierNotifs(oldName,newName){
  if(TEST_MODE.on) return;
  const key=supplierNameKey(oldName||''); if(!key) return;
  try{
    if(!initFirebase()) return;
    const ref=DB.collection('pettycash').doc('notifications');
    await DB.runTransaction(async tx=>{
      const doc=await tx.get(ref);
      const data=doc.exists?(doc.data()||{}):{};
      const entries=Array.isArray(data.entries)?data.entries.slice():[];
      let changed=false;
      const next=entries.map(x=>{
        if(x&&x.status!=='DONE'&&(!x.type||x.type==='new-supplier')&&supplierNameKey(x.supplier||'')===key){
          changed=true; return {...x,supplier:newName};
        }
        return x;
      });
      if(changed) tx.set(ref,{entries:next},{merge:true});
    });
  }catch(e){ console.error(e); }
}
function loanMethodLabel(m){ return m==='magnetic'?'Card - Magnetic (RAK Bank)':m==='network'?'Card - Network (Mashreq)':'Cash'; }
// Loan event notification. Call ONLY after the loan entry's saveCash
// has succeeded (never on edit/delete). Partial repay/give-back each
// notify with the partial amount. DISMISS only (status DONE).
async function notifyLoanEvent(event,name,amount,opts){
  opts=opts||{};
  const titles={'get-cash-loan':'Get Cash Loan','repay-cash-loan':'Repay Cash Loan','give-loan':'Give Loan','give-back-loan':'Give Back Loan',get:'Get Cash Loan',repay:'Repay Cash Loan',give:'Give Loan',giveback:'Give Back Loan'};
  const method=opts.method||'cash';
  return appendNotification({id:notifId('ln'),t:Date.now(),type:'loan',event,
    title:titles[event]||event,name:String(name||''),party:String(opts.party||''),
    amount:Number(amount||0),method,methodLabel:loanMethodLabel(method),
    ...(opts.supplier?{supplier:String(opts.supplier)}:{}),
    ...(opts.via?{via:String(opts.via)}:{}),
    ...(opts.adminDayShift?{adminDayShift:true}:{}),
    by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{}),status:'NEW'});
}
// Pending loans at a close: tempLoans not repaid (Loan To Give) and
// tempPays not returned (Loan To Get), with separate + combined totals.
function pendingLoansSnapshot(){
  const get=(CASH.tempLoans||[]).filter(e=>!e.repaid)
    .map(e=>({kind:'get',label:'Get Cash Loan',name:(displayCounterName(e.name)||'Get Cash Loan')+adminSuffix(e),amount:Number(e.amount||0),t:e.t||0}));
  const give=(CASH.tempPays||[]).filter(e=>!e.returned)
    .map(e=>({kind:'give',label:'Give Loan',name:(loanDisplayName(e)||'Give Loan')+adminSuffix(e),amount:Number(e.amount||0),t:e.t||0}));
  const pendingGetTotal=get.reduce((a,e)=>a+e.amount,0);
  const pendingGiveTotal=give.reduce((a,e)=>a+e.amount,0);
  return {pendingLoans:[...get,...give],pendingGetTotal,pendingGiveTotal,
    pendingTotal:pendingGetTotal+pendingGiveTotal};
}
let PENDING_LOAN_NOTIF=null; // set by a loan popup onSave, flushed after saveCash
async function flushPendingLoanNotif(){
  const n=PENDING_LOAN_NOTIF; PENDING_LOAN_NOTIF=null;
  if(n) await notifyLoanEvent(n.event,n.name,n.amount,n.opts||{});
}

async function noteNewSupplier(name,amount,group){
  if(TEST_MODE.on&&!testModeAdmin()) return;
  const d=newSupplierDecision(name);
  if(d.action!=='new') return;
  if(!Array.isArray(CASH.customSuppliers)) CASH.customSuppliers=[];
  CASH.customSuppliers=[...CASH.customSuppliers,d.clean];
  // TEST MODE: the custom name restores with the cash-ledger snapshot
  // when test mode is turned OFF; no real notification is written.
  if(TEST_MODE.on) return;
  await appendNotification({id:notifId('ns'),t:Date.now(),type:'new-supplier',supplier:d.clean,amount:Number(amount||0),group:String(group||''),by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{}),status:'NEW'});
}

// ===== ADMIN PAYMENTS alias for old ADD EXPENSES =====
// Old day-close entries are Admin Payments (same records in
// CASH.expenses, dayCloseExpense:true). Main form is PAYMENTS tab (ADMIN DAY SHIFT);
// Close Day only shortcuts there. These aliases keep old callers
// working without a duplicate form/data.
let DC_EXP_EDIT=null;
let DC_EXP_BUSY=false;
function dcExpEl(id){ return document.getElementById(id); }
function clearDcExpForm(){ DC_EXP_EDIT=null; }
function cancelDcExpEdit(){ clearDcExpForm(); renderCash(); }
function editDayCloseExpense(idx){ editAdminPaymentCash(idx); }
function deleteDayCloseExpense(idx){ deleteAdminPaymentCash(idx); }
async function saveDayCloseExpense(){ openOtherShortcut('adminpay'); }
function renderDayCloseAddExpenses(){
  // z165: Other Income / Admin Payments / Bank to Shop totals are in
  // the ADMIN SHIFT and DAY CLOSE tabs; no duplicate summary (and no
  // zero lines) under the shortcut buttons.
  const box=document.getElementById('dayCloseShortcutSummary');
  if(box) box.innerHTML='';
}

function supplierFocus(){
  const el=document.getElementById('expSupplier');
  setTimeout(()=>el.scrollIntoView({block:'start',behavior:'smooth'}),80);
  setTimeout(()=>el.scrollIntoView({block:'start'}),350);
  supplierInput();
}
function supplierInput(){
  updateExpStaffField();
  const q=document.getElementById('expSupplier').value.trim().toLowerCase();
  const dd=document.getElementById('supplierDropdown');
  if(!q){ dd.classList.add('hidden'); return; }
  const words=q.split(/\s+/);
  const seenSup=new Set();
  // User-shift search = exact user options only: direct suppliers,
  // the four loans, and OTHER INCOME only when this user (or the
  // user shift admin is viewing/editing) has Other-tab rights.
  // Admin-only categories/suppliers (Mess Maintenance, Salary,
  // Rent, Utility, Shop/Mess/Staff categories, INDIRECT-group
  // suppliers) appear only in Admin Shift.
  const hits=[...(cashTabAllowed('income')?['OTHER INCOME']:[]),...FIXED_PAYMENT_SUPPLIERS,...SUPPLIERS,...(CASH.customSuppliers||[])].map(normalizeSupplierName).filter(n=>n).filter(n=>{ const k=n.toUpperCase(); if(seenSup.has(k)) return false; seenSup.add(k); return true; }).filter(n=>!supplierSuggestionExcluded(n)&&(FIXED_PAYMENT_SUPPLIERS.includes(n)||!/loan/i.test(n))&&!adminOnlyPaymentName(n)&&words.every(w=>n.toLowerCase().includes(w))).slice(0,30);
  dd.innerHTML=hits.length?hits.map(n=>`<button type="button" onmousedown="pickSupplier(this.dataset.n)" data-n="${escHtml(n)}" class="w-full text-left px-3 py-2.5 text-sm font-bold border-b border-slate-700 last:border-0">${escHtml(n)}</button>`).join('')
    :'<div class="px-3 py-2.5 text-sm text-slate-400">No supplier found</div>';
  dd.classList.remove('hidden');
}
function pickSupplier(name){
  document.getElementById('expSupplier').value=normalizeSupplierName(name);
  document.getElementById('supplierDropdown').classList.add('hidden');
  updateExpStaffField();
  document.getElementById(normalizeSupplierName(name)===STAFF_CAT?'expStaff':'expAmount').focus();
}

// ===== NOTIFICATIONS (admin only) =====
// Aggregates pettycash/notifications (new-supplier entries) and
// pettycash/crm-feedback (customer FEEDBACK / SUGGESTION), status!=='DONE',
// newest first. Badge = total. Fetched only when the logged-in
// account is admin-permitted (TAB_PERM notifications:'admin').
// Derived types (no stored entries, no writes, read-only - they also show
// in TEST MODE as real state): delivery complaints / order not received
// (pettycash/customer-orders), pending staff profile update requests
// (pettycash/staff-profile-request-index + each request doc), offers
// expiring within 24h and live items without a photo (grouped, one card
// each, from the three shop-offers docs + item index docs), and app
// update available (app-version.json). Each clears automatically when
// the source issue is resolved. Every source is failure-isolated: one
// failing fetch never kills the rest.
const WM_VERSION='2.23'; // bump with releases; compared with app-version.json
const NOTIF_SHOP_BIZS=[
  {label:'Market',doc:'shop-offers',index:'shop-items-index'},
  {label:'Cafe',doc:'shop-offers-cafe',index:'shop-cafe-items-index'},
  {label:'Gadgets',doc:'shop-offers-mobile',index:'shop-mobile-items-index'}
];
function notifAdminAllowed(){ return !!HOME_EMAIL&&permAllowed('admin',mappedForEmail(HOME_EMAIL)); }
let NOTIF_COUNT=0, NOTIF_ITEMS=[];
function paintNotifBadge(n){
  NOTIF_COUNT=n;
  ['notifBadge','adminNotifBadge'].forEach(id=>{
    const b=document.getElementById(id); if(!b) return;
    b.textContent=n>0?String(n):'';
    b.style.display=n>0?'':'none';
  });
}
function notifDismissible(x){
  const type=String(x.type||'').replace(/_/g,'-');
  return x._kind==='supplier'&&(type==='loan'||type==='shift-close'||type==='day-close'||(type&&type!=='new-supplier'));
}
function notifVersionNewer(a,b){
  const pa=String(a||'').split('.'),pb=String(b||'').split('.');
  for(let i=0;i<Math.max(pa.length,pb.length);i++){
    const na=parseInt(pa[i],10)||0,nb=parseInt(pb[i],10)||0;
    if(na!==nb) return na>nb;
  }
  return false;
}
async function fetchAppUpdateNotif(){
  try{
    const r=await fetch('app-version.json?t='+Date.now());
    if(!r||!r.ok) return null;
    const j=await r.json();
    const v=String((j&&j.android)||'').trim();
    if(v&&notifVersionNewer(v,WM_VERSION)) return {_kind:'app-update',id:'app-update',version:v,t:0};
  }catch(e){ /* no card on failure */ }
  return null;
}
async function fetchNotificationItems(){
  const dbOk=!!initFirebase();
  const getDoc=id=>dbOk?DB.collection('pettycash').doc(id).get():Promise.reject(new Error('No connection'));
  const docIds=['notifications','crm-feedback','customer-orders','staff-profile-request-index',
    ...NOTIF_SHOP_BIZS.map(b=>b.doc),...NOTIF_SHOP_BIZS.map(b=>b.index),'new-staff-request-index'];
  const settled=await Promise.allSettled([...docIds.map(getDoc),fetchAppUpdateNotif()]);
  const dataOf=i=>{
    const r=settled[i];
    if(!r||r.status!=='fulfilled'||!r.value||!r.value.exists) return {};
    return r.value.data()||{};
  };
  const entriesOf=i=>Array.isArray(dataOf(i).entries)?dataOf(i).entries:[];
  const sup=entriesOf(0).filter(x=>x&&x.status!=='DONE').map(x=>({...x,_kind:'supplier'}));
  const fb=entriesOf(1).filter(x=>x&&x.status!=='DONE').map(x=>({...x,_kind:'feedback'}));

  // 1) Delivery complaints / order not received, one card per order.
  const orders=(dataOf(2).orders&&typeof dataOf(2).orders==='object')?dataOf(2).orders:{};
  const complaints=Object.keys(orders).map(key=>{
    const o=orders[key]||{};
    const ofb=(o.feedback&&typeof o.feedback==='object')?o.feedback:null;
    if(o.crmComplaintStatus==='DELETED'||o.crmComplaintStatus==='DONE') return null;
    if(ofb&&(ofb.status==='resolved'||ofb.status==='deleted')) return null;
    const issue=o.status==='NOT_DELIVERED'
      ||(o.status==='DONE'&&ofb&&ofb.status!=='resolved'&&ofb.status!=='deleted');
    if(!issue) return null;
    return {_kind:'complaint',id:o.id||key,status:o.status,name:o.name||'',
      phone:o.phone||o.mobile||'',total:o.total,
      fbType:(ofb&&ofb.type)||'',fbText:(ofb&&ofb.text)||'',
      t:Number((ofb&&ofb.time)||o.notDeliveredAt||o.time||0)};
  }).filter(Boolean);

  // 2) Pending staff profile update requests, one card per request.
  let profileReqs=[];
  try{
    const ids=Array.isArray(dataOf(3).ids)?dataOf(3).ids.filter(id=>typeof id==='string'&&id):[];
    const reqDocs=await Promise.allSettled(ids.map(getDoc));
    profileReqs=reqDocs.map((r,i)=>{
      if(r.status!=='fulfilled'||!r.value||!r.value.exists) return null;
      const req=r.value.data()||{};
      if(req.status!=='pending') return null;
      return {_kind:'profile-request',id:ids[i],
        name:req.name||(req.profile&&req.profile.fullName)||'',
        email:req.email||'',t:Number(req.submittedAt||0)};
    }).filter(Boolean);
  }catch(e){ console.error(e); }

  // 2b) Pending NEW STAFF requests (public CREATE STAFF PROFILE).
  let newStaffReqs=[];
  try{
    const ids=Array.isArray(dataOf(10).ids)?dataOf(10).ids.filter(id=>typeof id==='string'&&id):[];
    const reqDocs=await Promise.allSettled(ids.map(getDoc));
    newStaffReqs=reqDocs.map((r,i)=>{
      if(r.status!=='fulfilled'||!r.value||!r.value.exists) return null;
      const req=r.value.data()||{};
      if(req.status!=='pending') return null;
      return {_kind:'new-staff-request',id:ids[i],
        name:(req.profile&&req.profile.fullName)||req.name||'',
        mobile:req.mobile||(req.profile&&req.profile.uaeMobile)||'',
        t:Number(req.submittedAt||0)};
    }).filter(Boolean);
  }catch(e){ console.error(e); }

  // 3) Offers expiring within 24h + 4) live items without a photo,
  //    one grouped card each across Market / Cafe / Gadgets.
  const now=Date.now(),expiring=[],noPhoto=[];
  NOTIF_SHOP_BIZS.forEach((biz,i)=>{
    const shop=dataOf(4+i),indexItems=(dataOf(7+i).items&&typeof dataOf(7+i).items==='object')?dataOf(7+i).items:{};
    const hidden=shop.hidden||{},pausedItems=shop.pausedItems||{},ends=shop.ends||{};
    (Array.isArray(shop.added)?shop.added:[]).forEach(item=>{
      if(!item||!item.id||hidden[item.id]||pausedItems[item.id]) return;
      const name=item.appName||item.name||item.masterName||item.id;
      const offer=Number(item.offerPrice)>0?Number(item.offerPrice)
        :(Number(item.sellingPrice)<=0?(Number(item.price)||0):0);
      const endsAt=Number(ends[item.id]||item.endsAt||0);
      if(offer>0&&endsAt>now&&endsAt<=now+24*3600000)
        expiring.push({name:name,biz:biz.label,endsAt:endsAt});
      const hasPhoto=!!(item.img&&String(item.img).trim())
        ||!!(item.libraryId&&indexItems[item.libraryId]&&indexItems[item.libraryId].hasImg)
        ||!!(item.masterId&&indexItems[item.masterId]&&indexItems[item.masterId].hasImg);
      if(!hasPhoto) noPhoto.push({name:name,biz:biz.label});
    });
  });
  expiring.sort((a,b)=>a.endsAt-b.endsAt);
  const grouped=[];
  if(expiring.length) grouped.push({_kind:'offer-expiring',id:'offer-expiring',items:expiring,t:0});
  if(noPhoto.length) grouped.push({_kind:'no-photo',id:'no-photo',items:noPhoto,t:0});
  const appUpdate=(settled[settled.length-1].status==='fulfilled')?settled[settled.length-1].value:null;
  if(appUpdate) grouped.push(appUpdate);

  // Complaints / profile requests sort by time desc mixed with the
  // stored types; grouped + app-update cards stay at the end.
  const endRank=x=>x._kind==='offer-expiring'?1:x._kind==='no-photo'?2:x._kind==='app-update'?3:0;
  return [...sup,...fb,...complaints,...profileReqs,...newStaffReqs,...grouped]
    .sort((a,b)=>(endRank(a)-endRank(b))||(Number(b.t||0)-Number(a.t||0)));
}
function openNotifStaffQueue(queueId){
  openSection('admin');
  const adm=document.getElementById('adminScreen');
  if(!adm||adm.classList.contains('hidden')) return;
  if(ADMIN_OPEN_SECTION!=='staff'){ ADMIN_OPEN_SECTION=''; toggleAdminSection('staff'); }
  const sec=document.getElementById(queueId);
  if(sec) setTimeout(()=>sec.scrollIntoView({behavior:'smooth',block:'start'}),80);
}
function openNotifProfileRequests(){ openNotifStaffQueue('adminProfileQueue'); }
function openNotifNewStaffRequests(){ openNotifStaffQueue('newStaffQueue'); }
let NOTIF_BADGE_BUSY=false;
async function refreshNotifBadge(){
  if(!notifAdminAllowed()){ paintNotifBadge(0); return; }
  if(NOTIF_BADGE_BUSY) return;
  NOTIF_BADGE_BUSY=true;
  try{ const items=await fetchNotificationItems(); paintNotifBadge(items.length); }
  catch(e){ console.error(e); }
  finally{ NOTIF_BADGE_BUSY=false; }
}
function notifWhen(t){ return t?new Date(t).toLocaleString():''; }
function notifPendingHtml(x){
  const items=(Array.isArray(x.pendingLoans)?x.pendingLoans:(Array.isArray(x.pending)?x.pending:[]));
  if(!items.length) return '';
  const getT=x.pendingGetTotal!=null?Number(x.pendingGetTotal):items.filter(e=>e.kind==='get').reduce((a,e)=>a+Number(e.amount||0),0);
  const giveT=x.pendingGiveTotal!=null?Number(x.pendingGiveTotal):items.filter(e=>e.kind==='give').reduce((a,e)=>a+Number(e.amount||0),0);
  const total=x.pendingTotal!=null?Number(x.pendingTotal):getT+giveT;
  return '<div class="mt-2 rounded-xl p-2" style="background:#451a03;border:1px solid #b45309">'
    +'<div class="font-black text-xs" style="color:#fcd34d">⚠️ PENDING LOANS AT CLOSE - TOTAL AED '+escHtml(fmt(total))+'</div>'
    +items.map(e=>'<div class="flex justify-between gap-2 text-[12px] font-bold text-amber-100 mt-1"><span>'+escHtml(e.label||e.kind||'')+(e.name?' - '+escHtml(e.name):'')+'</span><span class="shrink-0">AED '+escHtml(fmt(e.amount))+'</span></div>').join('')
    +'<div class="text-[11px] font-bold mt-1" style="color:#fcd34d">Loan To Give (Get Cash Loan) AED '+escHtml(fmt(getT))+' • Loan To Get (Give Loan) AED '+escHtml(fmt(giveT))+'</div></div>';
}
function notifCardHtml(x){
  const enc=encodeURIComponent(String(x.id||'')).replace(/'/g,'%27');
  const type=String(x.type||'').replace(/_/g,'-');
  const dismiss=notifDismissible(x);
  const btn=CURRENT_LEVEL==='Owner'?'':'<button type="button" onclick="markNotifDone(\''+x._kind+'\',\''+enc+'\',this)" class="w-full mt-3 py-2.5 rounded-full font-black text-xs" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">'+(dismiss?'✖ DISMISS':'✅ MARK DONE')+'</button>';
  const when='<div class="text-[11px] text-slate-400 mt-1">'+(x.by?'By '+escHtml(x.by)+(x.adminEntry&&!/\(admin\)$/.test(String(x.by))?' (admin)':'')+' • ':'')+escHtml(notifWhen(x.t))+'</div>';
  const deliveryBtn='<button type="button" onclick="openSection(\'delivery\')" class="w-full mt-3 py-2.5 rounded-full font-black text-xs" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">🚚 OPEN DELIVERY MANAGEMENT</button>';
  const clearsNote=text=>'<div class="text-[11px] font-bold text-slate-400 mt-2">'+text+'</div>';
  if(x._kind==='complaint'){
    const notReceived=x.status==='NOT_DELIVERED';
    return '<div class="bg-slate-800 border '+(notReceived?'border-red-500/50':'border-amber-500/50')+' rounded-2xl p-3">'
      +'<div class="font-black text-sm">⚠️ '+(notReceived?'ORDER NOT RECEIVED':'DELIVERY COMPLAINT')+'</div>'
      +'<div class="font-black mt-1">'+escHtml(x.name||'Customer')+(x.phone?' • '+escHtml(x.phone):'')+'</div>'
      +(x.fbType?'<div class="text-sm font-black text-amber-300 mt-1">'+escHtml(x.fbType)+'</div>':'')
      +(x.fbText?'<div class="text-sm font-bold text-slate-300 mt-1" style="white-space:pre-wrap">'+escHtml(x.fbText)+'</div>':'')
      +(x.total!=null?'<div class="text-sm font-bold text-slate-300 mt-1">Total AED '+escHtml(fmt(x.total))+'</div>':'')
      +when+deliveryBtn
      +clearsNote('Resolve it in Delivery Management / CRM - this card clears automatically.')
      +'</div>';
  }
  if(x._kind==='profile-request'){
    return '<div class="bg-slate-800 border border-amber-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">📝 STAFF PROFILE UPDATE REQUEST</div>'
      +'<div class="font-black mt-1">'+escHtml(x.name||x.email||'Staff')+'</div>'
      +(x.email?'<div class="text-sm font-bold text-slate-300">'+escHtml(x.email)+'</div>':'')
      +when
      +'<button type="button" onclick="openNotifProfileRequests()" class="w-full mt-3 py-2.5 rounded-full font-black text-xs" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">📝 OPEN UPDATE REQUEST</button>'
      +clearsNote('Approve or reject the request - this card clears automatically.')
      +'</div>';
  }
  if(x._kind==='new-staff-request'){
    return '<div class="bg-slate-800 border border-emerald-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">🆕 NEW STAFF REQUEST</div>'
      +'<div class="font-black mt-1">'+escHtml(x.name||'New staff')+'</div>'
      +(x.mobile?'<div class="text-sm font-bold text-slate-300">📱 '+escHtml(x.mobile)+'</div>':'')
      +when
      +'<button type="button" onclick="openNotifNewStaffRequests()" class="w-full mt-3 py-2.5 rounded-full font-black text-xs" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">🆕 OPEN NEW STAFF REQUEST</button>'
      +clearsNote('Create the user ID or reject the request in Staff Management - this card clears automatically.')
      +'</div>';
  }
  if(x._kind==='offer-expiring'){
    const list=Array.isArray(x.items)?x.items:[];
    return '<div class="bg-slate-800 border border-orange-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">⏰ OFFER EXPIRING SOON ('+list.length+')</div>'
      +list.slice(0,15).map(o=>'<div class="flex justify-between gap-2 text-[12px] font-bold text-slate-300 mt-1"><span class="min-w-0">'+escHtml(o.name)+' <span class="text-slate-500">('+escHtml(o.biz)+')</span></span><span class="shrink-0 text-orange-300">Ends '+escHtml(notifWhen(o.endsAt))+'</span></div>').join('')
      +(list.length>15?'<div class="text-[11px] font-bold text-slate-400 mt-1">+'+(list.length-15)+' more</div>':'')
      +deliveryBtn
      +clearsNote('Extend or end the offer in Delivery Management - this card clears automatically.')
      +'</div>';
  }
  if(x._kind==='no-photo'){
    const list=Array.isArray(x.items)?x.items:[];
    return '<div class="bg-slate-800 border border-pink-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">🖼️ LIVE WITHOUT PHOTO ('+list.length+')</div>'
      +'<div class="text-sm font-bold text-slate-300 mt-1">'+list.slice(0,20).map(o=>escHtml(o.name)+' <span class="text-slate-500">('+escHtml(o.biz)+')</span>').join(', ')+'</div>'
      +(list.length>20?'<div class="text-[11px] font-bold text-slate-400 mt-1">+'+(list.length-20)+' more</div>':'')
      +deliveryBtn
      +clearsNote('Add a photo or pause the item in Delivery Management - this card clears automatically.')
      +'</div>';
  }
  if(x._kind==='app-update'){
    return '<div class="bg-slate-800 border border-sky-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">📲 APP UPDATE AVAILABLE v'+escHtml(x.version)+'</div>'
      +'<div class="text-sm font-bold text-slate-300 mt-1">Current version v'+escHtml(WM_VERSION)+' • New version v'+escHtml(x.version)+' is available.</div>'
      +'<button type="button" onclick="location.reload()" class="w-full mt-3 py-2.5 rounded-full font-black text-xs" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">🔄 RELOAD PAGE</button>'
      +'</div>';
  }
  if(x._kind==='supplier'&&(!type||type==='new-supplier')){
    const encSup=encodeURIComponent(String(x.supplier||'')).replace(/'/g,'%27');
    return '<div class="bg-slate-800 border border-amber-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">🆕 NEW SUPPLIER</div>'
      +'<div class="font-black mt-1">'+escHtml(x.supplier||'')+'</div>'
      +'<div class="text-sm font-bold text-slate-300">AED '+escHtml(fmt(x.amount))+(x.group?' • '+escHtml(x.group):'')+'</div>'
      +when
      +'<button type="button" onclick="openSupplierMaster(\''+encSup+'\')" class="w-full mt-3 py-2.5 rounded-full font-black text-xs" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">🏪 OPEN SUPPLIER MASTER</button>'
      +btn+'</div>';
  }
  if(x._kind==='supplier'&&type==='loan'){
    const titles={'get-cash-loan':'Get Cash Loan','repay-cash-loan':'Repay Cash Loan','give-loan':'Give Loan','give-back-loan':'Give Back Loan',get:'Get Cash Loan',repay:'Repay Cash Loan',give:'Give Loan',giveback:'Give Back Loan'};
    const title=x.title||titles[x.event]||'Loan';
    const method=x.methodLabel||loanMethodLabel(x.method||'cash');
    return '<div class="bg-slate-800 border border-violet-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">💸 '+escHtml(String(title).toUpperCase())+'</div>'
      +'<div class="font-black mt-1">'+escHtml(x.name||'')+'</div>'
      +'<div class="text-sm font-bold text-slate-300">AED '+escHtml(fmt(x.amount))+' • '+escHtml(method)+(x.supplier?' • Supplier payment: '+escHtml(x.supplier):'')+'</div>'
      +(x.detail?'<div class="text-[12px] font-bold text-slate-400 mt-1" style="white-space:pre-wrap">'+escHtml(x.detail)+'</div>':'')+when+btn+'</div>';
  }
  if(x._kind==='supplier'&&type==='shift-close'){
    return '<div class="bg-slate-800 border border-emerald-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">🔴 SHIFT '+escHtml(x.shift!=null?x.shift:'')+' — CLOSED'+(x.cashier?' • '+escHtml(x.cashier):'')+'</div>'
      +'<div class="text-sm font-bold text-slate-300 mt-1">Cashier: '+escHtml(x.cashier||'-')+(x.closedBy?' • Closed by: '+escHtml(x.closedBy):'')+'</div>'
      +((x.mainCashSeparate||x.mainCashOnly)
        ?'<div class="text-sm font-bold text-slate-300">Shift Closing Cash (Main Cash) AED '+escHtml(fmt(x.mainCash!=null?x.mainCash:(x.closingMainCash!=null?x.closingMainCash:x.closing)))
          +(x.counterChangeIn!=null?' • Counter Change Carry Forward IN AED '+escHtml(fmt(x.counterChangeIn)):'')
          +' • Counter Change Carry Forward OUT AED '+escHtml(fmt(x.counterChangeCarryForward!=null?x.counterChangeCarryForward:x.counterChange))
          +' • Total Cash AED '+escHtml(fmt(x.totalCash!=null?x.totalCash:(Number(x.mainCash!=null?x.mainCash:(x.closingMainCash!=null?x.closingMainCash:x.closing)||0)+Number(x.counterChangeCarryForward!=null?x.counterChangeCarryForward:x.counterChange||0))))
          
          +(x.card!=null?' • Card AED '+escHtml(fmt(x.card)):'')+(x.system!=null?' • System AED '+escHtml(fmt(x.system)):'')+'</div>'
        :'<div class="text-sm font-bold text-slate-300">Closing Cash AED '+escHtml(fmt(x.closing!=null?x.closing:x.closingCash))+(x.card!=null?' • Card AED '+escHtml(fmt(x.card)):'')+(x.system!=null?' • System AED '+escHtml(fmt(x.system)):'')+'</div>')
      +((x.diff!=null||x.closeStatus)?'<div class="text-sm font-black mt-1" style="color:'+(Math.abs(Number(x.diff||0))<0.005?'#4ade80':'#fca5a5')+'">Difference AED '+escHtml(fmt(x.diff))+(x.closeStatus?' • '+escHtml(x.closeStatus):'')+'</div>':'')
      +notifPendingHtml(x)+when+btn+'</div>';
  }
  if(x._kind==='supplier'&&type==='day-close'){
    return '<div class="bg-slate-800 border border-sky-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">🌙 DAY CLOSED'+(x.businessDate?' - '+escHtml(x.date||x.businessDate):'')+'</div>'
      +'<div class="text-sm font-bold text-slate-300 mt-1">Physical Main Cash AED '+escHtml(fmt(x.physicalMainCash!=null?x.physicalMainCash:x.physicalCash))
        +' • Counter Change Carry Forward OUT AED '+escHtml(fmt(x.counterChangeCarryForward!=null?x.counterChangeCarryForward:(x.finalCash!=null&&x.cashInHand!=null?Number(x.finalCash)-Number(x.cashInHand):x.counterChange)))
        +' • Total Cash AED '+escHtml(fmt(x.totalCash!=null?x.totalCash:x.finalCash))+'</div>'
      +((x.finalMatch!=null||x.diff!=null)?'<div class="text-sm font-bold text-slate-300">Final Match AED '+escHtml(fmt(x.finalMatch))+(x.diff!=null?' • Difference AED '+escHtml(fmt(x.diff)):'')+(x.closeStatus?' • '+escHtml(x.closeStatus):'')+'</div>':'')
      +((x.addExpensesTotal!=null||x.expectedCash!=null||x.physicalStatus)?'<div class="text-sm font-bold text-slate-300">ADD EXPENSES AED '+escHtml(fmt(x.addExpensesTotal))+' • Physical Main '+(x.physicalStatus?escHtml(x.physicalStatus)+(x.physicalStatus==='MATCHED'?'':' AED '+escHtml(fmt(Math.abs(Number(x.physicalDiff||0))))):'')+' • Opening Petty (Next Day) - Physical Main Cash AED '+escHtml(fmt(x.openingPettyNext!=null?x.openingPettyNext:x.physicalCash))+'</div>':'')
      +(Array.isArray(x.addExpenses)&&x.addExpenses.length?x.addExpenses.map(e=>'<div class="flex justify-between gap-2 text-[12px] font-bold text-slate-400 mt-1"><span>'+escHtml(e.label||e.supplier||'')+'</span><span class="shrink-0">AED '+escHtml(fmt(e.amount))+'</span></div>').join(''):'')
      +(x.detail?'<div class="text-[12px] font-bold text-slate-400 mt-1" style="white-space:pre-wrap">'+escHtml(x.detail)+'</div>':'')
      +notifPendingHtml(x)+when+btn+'</div>';
  }
  if(x._kind==='supplier'){
    return '<div class="bg-slate-800 border border-slate-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">🔔 '+escHtml(String(x.title||type||'NOTIFICATION').toUpperCase())+'</div>'
      +((x.name||x.supplier)?'<div class="font-black mt-1">'+escHtml(x.name||x.supplier)+'</div>':'')
      +(x.amount!=null?'<div class="text-sm font-bold text-slate-300">AED '+escHtml(fmt(x.amount))+'</div>':'')
      +(x.message?'<div class="text-sm font-bold text-slate-300 mt-1" style="white-space:pre-wrap">'+escHtml(x.message)+'</div>':'')
      +notifPendingHtml(x)+when+btn+'</div>';
  }
  const kind=String(x.kind||'FEEDBACK').toUpperCase()==='SUGGESTION'?'💡 SUGGESTION':'💬 FEEDBACK';
  return '<div class="bg-slate-800 border border-sky-500/50 rounded-2xl p-3">'
    +'<div class="font-black text-sm">'+kind+'</div>'
    +'<div class="font-black mt-1">'+escHtml(x.name||'Customer')+(x.mobile?' • '+escHtml(x.mobile):'')+'</div>'
    +(x.message?'<div class="text-sm font-bold text-slate-300 mt-1" style="white-space:pre-wrap">'+escHtml(x.message)+'</div>':'')
    +'<div class="text-[11px] text-slate-400 mt-1">'+escHtml(notifWhen(x.t))+'</div>'
    +btn+'</div>';
}
async function loadNotifications(){
  const el=document.getElementById('notifList'); if(!el) return;
  el.innerHTML='<div class="text-center text-sm font-bold text-slate-400 py-6">LOADING…</div>';
  try{
    const items=await fetchNotificationItems();
    NOTIF_ITEMS=items;
    paintNotifBadge(items.length);
    const dismissCount=items.filter(notifDismissible).length;
    const dismissAll=(dismissCount&&CURRENT_LEVEL!=='Owner')
      ?'<button type="button" onclick="dismissAllNotifs(this)" class="w-full py-3 rounded-full font-black text-xs" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">✖ DISMISS ALL ('+dismissCount+')</button>':'';
    el.innerHTML=items.length?dismissAll+items.map(notifCardHtml).join('')
      :'<div class="text-center font-black text-slate-300 py-10">✅ NO NEW NOTIFICATIONS</div>';
  }catch(e){
    console.error(e);
    el.innerHTML='<div class="text-center font-black text-red-300 py-10">⚠️ COULD NOT LOAD NOTIFICATIONS - CHECK INTERNET</div>';
  }
}
async function markNotifDone(kind,encId,btn){
  if(ownerViewOnly()) return;
  const id=decodeURIComponent(encId||'');
  if(btn) btn.disabled=true;
  try{
    if(!initFirebase()) throw new Error('No connection');
    const ref=DB.collection('pettycash').doc(kind==='supplier'?'notifications':'crm-feedback');
    await DB.runTransaction(async tx=>{
      const doc=await tx.get(ref);
      const data=doc.exists?(doc.data()||{}):{};
      const entries=Array.isArray(data.entries)?data.entries.slice():[];
      let changed=false;
      const next=entries.map(x=>{
        if(x&&String(x.id||'')===id&&x.status!=='DONE'){ changed=true; return {...x,status:'DONE'}; }
        return x;
      });
      if(changed) tx.set(ref,{entries:kind==='supplier'?pruneNotifEntries(next):next},{merge:true});
    });
    showToast(btn&&/DISMISS/.test(btn.textContent)?'✖ DISMISSED':'✅ MARKED DONE');
  }catch(e){
    console.error(e);
    showToast('⚠️ Could not mark done - try again');
    if(btn) btn.disabled=false;
    return;
  }
  await loadNotifications();
}
function dismissAllNotifs(btn){
  if(ownerViewOnly()) return;
  const ids=NOTIF_ITEMS.filter(notifDismissible).map(x=>String(x.id||'')).filter(Boolean);
  if(!ids.length){ showToast('No dismissible notifications'); return; }
  openEdit('DISMISS ALL - '+ids.length+' notification(s) with a DISMISS button will be cleared. MARK DONE and fix-to-clear notifications will stay.',[],async()=>{
    if(btn) btn.disabled=true;
    try{
      if(!initFirebase()) throw new Error('No connection');
      const ref=DB.collection('pettycash').doc('notifications');
      await DB.runTransaction(async tx=>{
        const doc=await tx.get(ref);
        const data=doc.exists?(doc.data()||{}):{};
        const entries=Array.isArray(data.entries)?data.entries.slice():[];
        const idSet=new Set(ids);
        const next=entries.map(x=>{
          if(x&&idSet.has(String(x.id||''))&&x.status!=='DONE'&&notifDismissible({...x,_kind:'supplier'}))
            return {...x,status:'DONE'};
          return x;
        });
        tx.set(ref,{entries:pruneNotifEntries(next)},{merge:true});
      });
      showToast('✖ DISMISSED '+ids.length);
    }catch(e){
      console.error(e);
      showToast('⚠️ Could not dismiss - try again');
      if(btn) btn.disabled=false;
      return;
    }
    await loadNotifications();
  },'DISMISS ALL');
}


// ===== SUPPLIER MASTER (Admin) =====
// Pending custom suppliers (CASH.customSuppliers) + fixed database
// (pettycash/supplier-database suppliersJson + groupsJson NAME->group).
// Past expense entries are never rewritten by rename/merge/delete.
const SUPPLIER_GROUP_OPTIONS=['DIRECT','INDIRECT:RENT','INDIRECT:SALARY','INDIRECT:UTILITY','INDIRECT:MESS','INDIRECT:MAINTENANCE'];
let SUPPLIER_MASTER_BUSY=false;
function supEnc(name){ return encodeURIComponent(String(name||'')).replace(/'/g,'%27'); }
function supDec(enc){ try{ return decodeURIComponent(enc||''); }catch(e){ return String(enc||''); } }
function cleanSupplierMasterName(name){ return String(name||'').trim().replace(/\s+/g,' ').toUpperCase(); }
async function loadSupplierMaster(){
  try{ await loadCash(); }catch(e){ console.error(e); }
  renderSupplierMaster();
}
function openSupplierMaster(encName){
  const name=supDec(encName);
  openSection('admin');
  const adm=document.getElementById('adminScreen');
  if(!adm||adm.classList.contains('hidden')) return;
  ADMIN_OPEN_SECTION='';
  toggleAdminSection('supplier');
  const search=document.getElementById('supplierMasterSearch');
  if(search) search.value=name;
  renderSupplierFixed();
  const sec=document.getElementById('adminSecSupplierBtn');
  if(sec) setTimeout(()=>sec.scrollIntoView({behavior:'smooth',block:'start'}),80);
}
function renderSupplierMaster(){ renderSupplierCustom(); renderSupplierFixed(); }
function renderSupplierCustom(){
  const el=document.getElementById('supplierCustomList'); if(!el) return;
  const list=(CASH.customSuppliers||[]).filter(n=>String(n||'').trim());
  const cnt=document.getElementById('supplierCustomCount'); if(cnt) cnt.textContent='('+list.length+')';
  el.innerHTML=list.length?list.map(name=>{
    const enc=supEnc(name);
    return '<div class="bg-slate-800 border border-amber-500/50 rounded-2xl p-3">'
      +'<div class="font-black text-sm">🆕 '+escHtml(name)+'</div>'
      +'<input data-custom-input="'+enc+'" value="'+escHtml(name)+'" autocomplete="off" class="w-full mt-2 bg-slate-700 rounded-xl px-3 py-2.5 outline-none text-sm font-bold">'
      +'<select data-custom-group="'+enc+'" class="w-full mt-2 bg-slate-700 rounded-xl px-3 py-2.5 outline-none text-sm font-bold">'
      +SUPPLIER_GROUP_OPTIONS.map(g=>'<option value="'+g+'">'+g.replace(':',' - ')+'</option>').join('')+'</select>'
      +'<button type="button" onclick="supplierCustomAdd(\''+enc+'\')" class="w-full mt-2 py-2.5 rounded-full font-black text-xs" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">➕ ADD TO DATABASE</button>'
      +'<div class="grid grid-cols-3 gap-2 mt-2">'
      +'<button type="button" onclick="supplierCustomRename(\''+enc+'\')" class="py-2.5 rounded-full font-black text-[11px]" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">RENAME</button>'
      +'<button type="button" onclick="supplierCustomMerge(\''+enc+'\')" class="py-2.5 rounded-full font-black text-[11px]" style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d">MERGE</button>'
      +'<button type="button" onclick="supplierCustomDelete(\''+enc+'\')" class="py-2.5 rounded-full font-black text-[11px]" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">DELETE</button>'
      +'</div></div>';
  }).join(''):'<div class="text-center text-sm text-slate-400 py-3">No pending new suppliers</div>';
}
function renderSupplierFixed(){
  const el=document.getElementById('supplierFixedList'); if(!el) return;
  const all=[...SUPPLIERS].filter(n=>String(n||'').trim()).sort((a,b)=>String(a).localeCompare(String(b)));
  const cnt=document.getElementById('supplierFixedCount'); if(cnt) cnt.textContent='('+all.length+')';
  const q=(document.getElementById('supplierMasterSearch')?.value||'').trim().toLowerCase();
  const words=q?q.split(/\s+/):[];
  const hits=all.filter(n=>words.every(w=>String(n).toLowerCase().includes(w)));
  const shown=hits.slice(0,100);
  el.innerHTML=(shown.length?shown.map(name=>{
    const enc=supEnc(name), grp=supplierExpenseGroup(name);
    return '<div class="bg-slate-800 border border-slate-700 rounded-2xl px-3 py-2.5 flex items-center gap-2">'
      +'<div class="flex-1 min-w-0"><div class="font-bold text-sm truncate">'+escHtml(name)+'</div>'
      +'<div class="text-[11px] font-black" style="color:'+(grp.indexOf('INDIRECT')===0?'#fcd34d':'#94a3b8')+'">'+escHtml(grp?grp.replace(':',' - '):'NO GROUP SET')+'</div></div>'
      +'<button type="button" onclick="supplierFixedRename(\''+enc+'\')" class="px-3 py-1.5 rounded-full font-black text-[11px] shrink-0" style="background:#e0f2fe;color:#155e86;border:1px solid #7cc4ee">RENAME</button>'
      +'<button type="button" onclick="supplierFixedDelete(\''+enc+'\')" class="px-3 py-1.5 rounded-full font-black text-[11px] shrink-0" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">DELETE</button>'
      +'</div>';
  }).join(''):'<div class="text-center text-sm text-slate-400 py-3">No fixed supplier found</div>')
    +(hits.length>shown.length?'<div class="text-center text-[11px] text-slate-400 py-2">Showing '+shown.length+' of '+hits.length+' - search to narrow</div>':'');
}
// One transaction on supplier-database; mutator(list,groups) edits in
// place or throws Error(message) to abort with that message shown.
// indirectJson and any other fields are preserved (merge).
async function writeSupplierDatabase(mutator){
  if(!initFirebase()) throw new Error('No connection');
  const ref=DB.collection('pettycash').doc('supplier-database');
  let result=null;
  await DB.runTransaction(async tx=>{
    const doc=await tx.get(ref);
    const data=doc.exists?(doc.data()||{}):{};
    let list=[]; try{ list=JSON.parse(data.suppliersJson||'[]'); }catch(e){ list=[]; }
    if(!Array.isArray(list)) list=[];
    list=list.filter(n=>typeof n==='string'&&n.trim());
    // Never wipe the database from an empty/missing doc when this
    // device already holds the loaded list: seed from it instead.
    if(!list.length&&SUPPLIERS.length) list=[...SUPPLIERS];
    let groups={};
    if('groupsJson' in data){ try{ groups=JSON.parse(data.groupsJson||'{}'); }catch(e){ groups={}; } }
    else groups={...SUPPLIER_GROUPS};
    if(!groups||typeof groups!=='object'||Array.isArray(groups)) groups={};
    mutator(list,groups);
    result={list:[...list],groups:{...groups}};
    tx.set(ref,{suppliersJson:JSON.stringify(list),groupsJson:JSON.stringify(groups)},{merge:true});
  });
  SUPPLIERS=result.list; SUPPLIER_GROUPS=result.groups; cacheSupplierDatabase();
  return result;
}
function supplierMasterInput(enc,attr){
  const el=document.querySelector('['+attr+'="'+enc+'"]');
  return el?el.value:'';
}
async function supplierMasterGuard(fn){
  if(SUPPLIER_MASTER_BUSY){ showToast('Please wait…'); return; }
  SUPPLIER_MASTER_BUSY=true;
  try{ await fn(); }
  catch(e){ console.error(e); showToast('⚠️ '+(e&&e.message?e.message:'Supplier change failed - try again')); }
  finally{ SUPPLIER_MASTER_BUSY=false; }
}
function removeCustomSupplier(name){
  const key=supplierNameKey(name);
  CASH.customSuppliers=(CASH.customSuppliers||[]).filter(n=>supplierNameKey(n)!==key);
}
async function supplierCustomAdd(enc){
  const original=supDec(enc);
  const clean=cleanSupplierMasterName(supplierMasterInput(enc,'data-custom-input'));
  const group=supplierMasterInput(enc,'data-custom-group')||'DIRECT';
  if(!clean){ showToast('Enter supplier name'); return; }
  if(isCategorySupplier(clean)||supplierAutoAddExcluded(clean)||/TEAM ENVIRO/i.test(clean)){
    showToast('This name cannot be added to the supplier database'); return;
  }
  await supplierMasterGuard(async()=>{
    await writeSupplierDatabase((list,groups)=>{
      if(list.some(n=>supplierNameKey(n)===supplierNameKey(clean)))
        throw new Error(clean+' is already in the database - use MERGE');
      list.push(clean);
      Object.keys(groups).forEach(k=>{ if(supplierNameKey(k)===supplierNameKey(clean)) delete groups[k]; });
      groups[clean]=group;
    });
    removeCustomSupplier(original);
    try{ await saveCash(); }
    catch(e){
      await loadSupplierDatabase(); renderSupplierMaster();
      throw new Error('Added to database, but custom list save failed - DELETE or MERGE the pending name');
    }
    await markSupplierNotifsDone([original,clean]);
    await loadSupplierDatabase();
    renderSupplierMaster(); refreshNotifBadge();
    showToast('✅ '+clean+' added to supplier database ('+group.replace(':',' - ')+')');
  });
}
async function supplierCustomRename(enc){
  const original=supDec(enc);
  const clean=cleanSupplierMasterName(supplierMasterInput(enc,'data-custom-input'));
  if(!clean){ showToast('Enter supplier name'); return; }
  if(supplierNameKey(clean)===supplierNameKey(original)){ showToast('Name unchanged'); return; }
  if(SUPPLIERS.some(n=>supplierNameKey(n)===supplierNameKey(clean))){
    showToast(clean+' is already in the database - use MERGE'); return;
  }
  if((CASH.customSuppliers||[]).some(n=>supplierNameKey(n)===supplierNameKey(clean))){
    showToast(clean+' is already in the pending list'); return;
  }
  await supplierMasterGuard(async()=>{
    CASH.customSuppliers=(CASH.customSuppliers||[]).map(n=>supplierNameKey(n)===supplierNameKey(original)?clean:n);
    await saveCash();
    await renameSupplierNotifs(original,clean);
    renderSupplierMaster();
    showToast('✅ Renamed to '+clean);
  });
}
function supplierCustomDelete(enc){
  const original=supDec(enc);
  openEdit('Delete pending supplier '+original+'? Past entries keep this name.',[],async()=>{
    await supplierMasterGuard(async()=>{
      removeCustomSupplier(original);
      await saveCash();
      await markSupplierNotifsDone([original]);
      renderSupplierMaster(); refreshNotifBadge();
      showToast('🗑 Pending supplier deleted');
    });
  },'DELETE');
}
let MERGE_CUSTOM_NAME='', MERGE_TARGET_NAME='';
function supplierCustomMerge(enc){
  MERGE_CUSTOM_NAME=supDec(enc); MERGE_TARGET_NAME='';
  const ov=paymentPopup('MERGE SUPPLIER','Merge '+escHtml(MERGE_CUSTOM_NAME)+' into an existing fixed supplier. Past entries keep the old name.',
    '<input id="mergeSupplierSearch" placeholder="Search fixed supplier..." autocomplete="off" oninput="mergeSupplierSearchInput(this.value)" style="width:100%;box-sizing:border-box;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">'
    +'<div id="mergeSupplierList" style="margin-top:10px"></div>');
  document.getElementById('payPopupSave').textContent='MERGE';
  mergeSupplierSearchInput('');
  setTimeout(()=>document.getElementById('mergeSupplierSearch')?.focus(),60);
  document.getElementById('payPopupSave').onclick=async()=>{
    if(!MERGE_TARGET_NAME){
      document.getElementById('payPopupErr').textContent='Select the fixed supplier to merge into'; return;
    }
    const original=MERGE_CUSTOM_NAME, target=MERGE_TARGET_NAME;
    ov.style.display='none';
    await supplierMasterGuard(async()=>{
      removeCustomSupplier(original);
      await saveCash();
      await markSupplierNotifsDone([original]);
      renderSupplierMaster(); refreshNotifBadge();
      showToast('✅ '+original+' merged into '+target);
    });
  };
}
function mergeSupplierSearchInput(q){
  const el=document.getElementById('mergeSupplierList'); if(!el) return;
  const words=String(q||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits=[...SUPPLIERS].filter(n=>words.every(w=>String(n).toLowerCase().includes(w)))
    .sort((a,b)=>String(a).localeCompare(String(b))).slice(0,30);
  el.innerHTML=hits.length?hits.map(name=>{
    const sel=MERGE_TARGET_NAME===name;
    return '<button type="button" onclick="mergeSupplierPick(\''+supEnc(name)+'\')" style="width:100%;text-align:left;margin-bottom:8px;border-radius:16px;padding:12px;font-weight:800;background:'+(sel?'#dcfce7':'#334155')+';color:'+(sel?'#14532d':'#f8fafc')+';border:'+(sel?'2px solid #22c55e':'1px solid #64748b')+'">'+escHtml(name)+'</button>';
  }).join(''):'<div style="text-align:center;color:#94a3b8;font-weight:700;padding:10px">No fixed supplier found</div>';
}
function mergeSupplierPick(enc){
  MERGE_TARGET_NAME=supDec(enc);
  mergeSupplierSearchInput(document.getElementById('mergeSupplierSearch')?.value||'');
}
function supplierFixedRename(enc){
  const original=supDec(enc);
  const curGroup=supplierExpenseGroup(original)||'DIRECT';
  openEdit('RENAME SUPPLIER',[
    {key:'name',label:'Supplier name (past entries keep old name)',value:original,type:'text'},
    {key:'group',label:'Expense group',value:SUPPLIER_GROUP_OPTIONS.includes(curGroup)?curGroup:'DIRECT',type:'select',options:SUPPLIER_GROUP_OPTIONS}
  ],async v=>{
    const clean=cleanSupplierMasterName(v.name);
    if(!clean){ showToast('Enter supplier name'); return; }
    await supplierMasterGuard(async()=>{
      await writeSupplierDatabase((list,groups)=>{
        const idx=list.findIndex(n=>supplierNameKey(n)===supplierNameKey(original));
        if(idx<0) throw new Error(original+' not found in database - reload and try again');
        if(supplierNameKey(clean)!==supplierNameKey(original)
          &&list.some((n,i)=>i!==idx&&supplierNameKey(n)===supplierNameKey(clean)))
          throw new Error(clean+' already exists in the database');
        list[idx]=clean;
        Object.keys(groups).forEach(k=>{ if(supplierNameKey(k)===supplierNameKey(original)||supplierNameKey(k)===supplierNameKey(clean)) delete groups[k]; });
        groups[clean]=v.group||'DIRECT';
      });
      await loadSupplierDatabase();
      renderSupplierMaster();
      showToast('✅ Supplier renamed to '+clean);
    });
  },'SAVE');
}
function supplierFixedDelete(enc){
  const original=supDec(enc);
  openEdit('Delete fixed supplier '+original+' from the database? Past entries keep this name.',[],async()=>{
    await supplierMasterGuard(async()=>{
      await writeSupplierDatabase((list,groups)=>{
        const idx=list.findIndex(n=>supplierNameKey(n)===supplierNameKey(original));
        if(idx<0) throw new Error(original+' not found in database - reload and try again');
        list.splice(idx,1);
        Object.keys(groups).forEach(k=>{ if(supplierNameKey(k)===supplierNameKey(original)) delete groups[k]; });
      });
      await loadSupplierDatabase();
      renderSupplierMaster();
      showToast('🗑 Supplier deleted from database');
    });
  },'DELETE');
}

function paymentPopup(title,sub,bodyHtml){
  let ov=document.getElementById('expSourcePopup');
  if(!ov){ ov=document.createElement('div'); ov.id='expSourcePopup'; document.body.appendChild(ov); }
  ov.style.cssText='position:fixed;inset:0;z-index:120;background:rgba(2,6,23,.72);display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML=`<div style="width:100%;max-width:420px;max-height:88vh;overflow-y:auto;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:24px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.45)">
    <div style="font-weight:900;font-size:18px;text-align:center">${title}</div>
    <div style="text-align:center;color:#cbd5e1;font-size:13px;margin:6px 0 14px">${sub}</div>
    ${bodyHtml}
    <div id="payPopupErr" style="min-height:18px;color:#fca5a5;font-weight:800;font-size:13px;margin:10px 0 2px"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
      <button type="button" id="payPopupCancel" style="height:48px;border-radius:999px;font-weight:900;background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">CANCEL</button>
      <button type="button" id="payPopupSave" style="height:48px;border-radius:999px;font-weight:900;background:#dcfce7;color:#15803d;border:1px solid #86efac">SAVE</button>
    </div></div>`;
  document.getElementById('payPopupCancel').onclick=()=>{ov.style.display='none';};
  ov.onclick=e=>{if(e.target===ov) ov.style.display='none';};
  return ov;
}
function clearPaymentInputs(){ const a=document.getElementById('expSupplier'),b=document.getElementById('expAmount'); if(a)a.value=''; if(b)b.value=''; updateExpStaffField(); }
function openLoanPersonPopup(title,amt,fromLabel,note,onSave,thirdLabel,prefillName){ thirdLabel=thirdLabel||'Person';
  if(CASH_EDIT&&['giveLoan','getLoan'].includes(CASH_EDIT.kind)) return; // edits save in same window, no modal
  const editingLoan=!!(CASH_EDIT&&['giveLoan','getLoan'].includes(CASH_EDIT.kind));
  const ov=paymentPopup(title,title+' • AED '+fmt(amt),`
    <div style="font-weight:900;font-size:12px;color:#cbd5e1;margin-bottom:7px">${fromLabel}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px">
      <button type="button" data-loanto="Tea Counter" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">TEA COUNTER</button>
      <button type="button" data-loanto="Mobile Counter" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">MOBILE COUNTER</button>
      <button type="button" data-loanto="Person" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">${thirdLabel.toUpperCase()}</button>
    </div>
    <input id="loanPersonName" placeholder="${thirdLabel} name (mandatory)" autocomplete="off" style="display:none;width:100%;box-sizing:border-box;margin-top:10px;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
    <div style="font-size:12px;color:#cbd5e1;margin-top:8px">${note}</div>`);
  let to=(prefillName==='Tea Counter'||prefillName==='Mobile Counter')?prefillName:(prefillName?'Person':'Tea Counter');
  if(prefillName&&to==='Person') document.getElementById('loanPersonName').value=prefillName;
  const paint=()=>{ ov.querySelectorAll('[data-loanto]').forEach(b=>{const sel=b.dataset.loanto===to;b.style.background=sel?'#dcfce7':'#e2e8f0';b.style.color=sel?'#15803d':'#334155';b.style.border=sel?'2px solid #22c55e':'1px solid #94a3b8';});
    document.getElementById('loanPersonName').style.display=to==='Person'?'block':'none'; };
  ov.querySelectorAll('[data-loanto]').forEach(b=>b.onclick=()=>{to=b.dataset.loanto;paint();if(to==='Person')document.getElementById('loanPersonName').focus();});
  paint();
  if(editingLoan){
    document.getElementById('payPopupSave').textContent='💾 UPDATE';
    // Popup CANCEL keeps the edit (same as entry): entered name is kept as draft.
    document.getElementById('payPopupCancel').onclick=()=>{
      if(CASH_EDIT) CASH_EDIT.draftName=to==='Person'?document.getElementById('loanPersonName').value.trim():to;
      ov.style.display='none';
    };
  }
  document.getElementById('payPopupSave').onclick=async()=>{
    const saveBtn=document.getElementById('payPopupSave');
    if(saveBtn.disabled) return;
    const err=document.getElementById('payPopupErr');
    const name=to==='Person'?document.getElementById('loanPersonName').value.trim():to;
    if(!name){err.textContent='Enter '+thirdLabel.toLowerCase()+' name';return;}
    const party=to==='Person'?(thirdLabel==='Customer'?'customer':'person'):to==='Tea Counter'?'tea':'mobile';
    saveBtn.disabled=true;
    PENDING_LOAN_NOTIF=null;
    const msg=await onSave(name,party);
    if(msg){PENDING_LOAN_NOTIF=null;saveBtn.disabled=false;err.textContent=msg;return;}
    if(editingLoan) finishCashEdit(); else { clearPaymentInputs(); if(adminDayShiftMode()) clearAdminPayForm(); }
    ov.style.display='none';
    try{ await saveCash(); }catch(e){ PENDING_LOAN_NOTIF=null; throw e; }
    await flushPendingLoanNotif();
    returnToCloseDay('adminpay');
  };
}
function openGetCashLoanPopup(amt){
  const editing=!!(CASH_EDIT&&CASH_EDIT.kind==='getLoan');
  openLoanPersonPopup('Get Cash Loan',amt,'CASH LOAN FROM',
    'Cash taken into the counter. It stays in Loan To Give until repaid.',
    async name=>{
      if(editing){
        const e=cashEditEntry(); if(!e) return 'Entry not found';
        e.name=name; e.amount=amt; markAdminEntry(e); // existing entry only: t/tags/repaid state preserved
        showToast('✅ Cash loan updated - '+name);
        return '';
      }
      CASH.tempLoans=[...(CASH.tempLoans||[]),{name,amount:amt,repaid:false,t:Date.now(),via:'payments',...loanShiftTag()}];
      PENDING_LOAN_NOTIF={event:'get-cash-loan',name:displayCounterName(name),amount:amt,opts:{party:loanPartyForName(name)==='customer'?'person':loanPartyForName(name),method:'cash',via:adminDayShiftMode()?'admin-payments':'payments',adminDayShift:adminDayShiftMode()}};
      showToast('✅ Cash loan taken - '+name);
      return '';
    },'Person',editing?CASH_EDIT.draftName:'');
}
function openGiveLoanPopup(amt){
  const editing=!!(CASH_EDIT&&CASH_EDIT.kind==='giveLoan');
  openLoanPersonPopup('Give Loan',amt,'LOAN TO',
    'Cash given out from the counter (sale cash in counter included). It stays in Loan To Get until given back.',
    async (name,party)=>{
      if(editing){
        const e=cashEditEntry(); if(!e) return 'Entry not found';
        e.name=name; e.amount=amt; e.party=party; markAdminEntry(e); // existing entry only: t/tags/returned state preserved
        showToast('✅ Loan updated - '+loanDisplayName(e));
        return '';
      }
      // Loan/customer names are never added to the supplier database.
      CASH.tempPays=[...(CASH.tempPays||[]),{name,party,amount:amt,returned:false,t:Date.now(),via:'payments',...loanShiftTag()}];
      PENDING_LOAN_NOTIF={event:'give-loan',name:loanDisplayName({name,party}),amount:amt,opts:{party,method:'cash',via:adminDayShiftMode()?'admin-payments':'payments',adminDayShift:adminDayShiftMode()}};
      showToast('✅ Loan given - '+loanDisplayName({name,party}));
      return '';
    },'Customer',editing?CASH_EDIT.draftName:'');
}
// Legacy name kept as alias.
function openTemporaryPaymentPopup(amt){ openGiveLoanPopup(amt); }
function pendingTempList(kind){
  // Repay / Give Back selection: pending in scope only (own shift
  // + carried pending for staff; selected + carried for admin in
  // a user shift; all in Admin Day Shift).
  return scopedPendingLoans(kind==='loan'?CASH.tempLoans:CASH.tempPays,
    kind==='loan'?'repaid':'returned');
}
function openSelectPendingPopup(title,amt,list,emptyMsg,onSave,opts){
  opts=opts||{};
  if(!list.length){ showToast(emptyMsg); return; }
  const nameOf=e=>opts.customerName?(loanDisplayName(e)||title):(displayCounterName(e.name)||title);
  const methodHtml=opts.returnMethod?`<div style="font-weight:900;font-size:12px;color:#cbd5e1;margin:4px 0 7px">RETURNED BY</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-bottom:10px">
      <button type="button" data-retmethod="cash" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CASH</button>
      <button type="button" data-retmethod="magnetic" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CARD - Magnetic (RAK Bank)</button>
      <button type="button" data-retmethod="network" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CARD - Network (Mashreq)</button>
    </div>
    <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px">Card amount is already in that machine's Z report card total at shift close. It is not added again.</div>`:'';
  const ov=paymentPopup(title,'Select • AED '+fmt(amt)+' (partial allowed)',
    methodHtml+list.map(e=>`<button type="button" data-selidx="${e.idx}" style="width:100%;text-align:left;margin-bottom:8px;border-radius:16px;padding:12px;font-weight:800"><span>${escHtml(nameOf(e))}</span><span style="float:right">AED ${fmt(e.amount)}</span><div style="font-size:11px;opacity:.75;font-weight:700">${new Date(e.t).toLocaleString()}</div></button>`).join(''));
  let sel=list[0].idx, method='cash';
  const paint=()=>{ ov.querySelectorAll('[data-selidx]').forEach(b=>{const on=Number(b.dataset.selidx)===sel;b.style.background=on?'#dcfce7':'#334155';b.style.color=on?'#14532d':'#f8fafc';b.style.border=on?'2px solid #22c55e':'1px solid #64748b';});
    ov.querySelectorAll('[data-retmethod]').forEach(b=>{const on=b.dataset.retmethod===method;b.style.background=on?'#dcfce7':'#e2e8f0';b.style.color=on?'#15803d':'#334155';b.style.border=on?'2px solid #22c55e':'1px solid #94a3b8';}); };
  ov.querySelectorAll('[data-selidx]').forEach(b=>b.onclick=()=>{sel=Number(b.dataset.selidx);paint();});
  ov.querySelectorAll('[data-retmethod]').forEach(b=>b.onclick=()=>{method=b.dataset.retmethod;paint();});
  paint();
  document.getElementById('payPopupSave').onclick=async()=>{
    const saveBtn=document.getElementById('payPopupSave');
    if(saveBtn.disabled) return;
    saveBtn.disabled=true;
    const err=document.getElementById('payPopupErr');
    PENDING_LOAN_NOTIF=null;
    const msg=await onSave(sel,method);
    if(msg){PENDING_LOAN_NOTIF=null;saveBtn.disabled=false;err.textContent=msg;return;}
    clearPaymentInputs(); if(adminDayShiftMode()) clearAdminPayForm();
    ov.style.display='none';
    try{ await saveCash(); }catch(e){ PENDING_LOAN_NOTIF=null; throw e; }
    await flushPendingLoanNotif();
    returnToCloseDay('adminpay');
  };
}
// Shared repay / give-back core (Payments form + loan boxes):
// partial allowed, the settled portion keeps the original loan
// date (previous-day carry-forward stays identifiable) and the
// event is attributed to the current user shift, or ADMIN DAY
// SHIFT in Admin Shift - never to the shift the loan came from.
// The unpaid remainder stays pending and carries forward again.
function applyRepayCashLoan(sel,amt){
  amt=round2(amt);
  const e=(CASH.tempLoans||[])[sel];
  if(!e||e.repaid) return 'Select a pending cash loan';
  if(loanSettleBlocked(e,true)) return 'This loan is not in your shift';
  if(!(amt>0)) return 'Enter amount';
  if(amt>Number(e.amount||0)+0.005) return 'Amount is more than this loan (AED '+fmt(e.amount)+')';
  const now=Date.now(), tag=loanShiftTag();
  if(amt>=Number(e.amount||0)-0.005){
    e.repaid=true; e.repaidT=now; e.repaidBy=CURRENT_STAFF||''; markAdminEntry(e);
    if(tag.adminDayShift){ e.repaidAdminDayShift=true; delete e.repaidShift; delete e.repaidShiftStartT; }
    else if(tag.shiftStartT){ e.repaidShift=tag.shift; e.repaidShiftStartT=tag.shiftStartT; delete e.repaidAdminDayShift; }
  } else {
    e.amount=round2(Number(e.amount)-amt); markAdminEntry(e);
    CASH.tempLoans.push({name:e.name,amount:amt,repaid:true,t:e.t,repaidT:now,excludeGiven:true,via:'payments',
      ...(e.adminDayShift?{adminDayShift:true}:{}),
      ...(e.shiftStartT?{shift:e.shift,shiftStartT:e.shiftStartT}:{}),
      by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{}),
      repaidBy:CURRENT_STAFF||'',...(tag.adminDayShift?{repaidAdminDayShift:true}:tag.shiftStartT?{repaidShift:tag.shift,repaidShiftStartT:tag.shiftStartT}:{})});
  }
  PENDING_LOAN_NOTIF={event:'repay-cash-loan',name:displayCounterName(e.name),amount:amt,opts:{party:loanPartyForName(e.name)==='customer'?'person':loanPartyForName(e.name),method:'cash',via:adminDayShiftMode()?'admin-payments':'payments',adminDayShift:adminDayShiftMode()}};
  showToast('✅ Cash loan repaid');
  return '';
}
function openRepayCashLoanPopup(amt){
  openSelectPendingPopup('Repay Cash Loan',amt,pendingTempList('loan'),'No cash loans pending to repay',
    async sel=>applyRepayCashLoan(sel,amt));
}
function openTempLoanRepayPopup(amt){ openRepayCashLoanPopup(amt); }
function applyGiveBackLoan(sel,amt,method){
  amt=round2(amt);
  const e=(CASH.tempPays||[])[sel];
  if(!e||e.returned) return 'Select a pending loan given';
  if(loanSettleBlocked(e,true)) return 'This loan is not in your shift';
  if(!(amt>0)) return 'Enter amount';
  if(amt>Number(e.amount||0)+0.005) return 'Amount is more than this loan (AED '+fmt(e.amount)+')';
  const now=Date.now(), tag=loanShiftTag(), returnedMethod=method||'cash';
  if(amt>=Number(e.amount||0)-0.005){
    e.returned=true; e.returnedT=now; e.returnedBy=CURRENT_STAFF||''; e.returnedMethod=returnedMethod; markAdminEntry(e);
    if(tag.adminDayShift){ e.returnedAdminDayShift=true; delete e.returnedShift; delete e.returnedShiftStartT; }
    else if(tag.shiftStartT){ e.returnedShift=tag.shift; e.returnedShiftStartT=tag.shiftStartT; delete e.returnedAdminDayShift; }
  } else {
    e.amount=round2(Number(e.amount)-amt); markAdminEntry(e);
    CASH.tempPays.push({name:e.name,...(e.party?{party:e.party}:{}),amount:amt,returned:true,returnedMethod,t:e.t,returnedT:now,excludeAddback:true,via:'payments',
      ...(e.adminDayShift?{adminDayShift:true}:{}),
      ...(e.shiftStartT?{shift:e.shift,shiftStartT:e.shiftStartT}:{}),
      by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{}),
      returnedBy:CURRENT_STAFF||'',...(tag.adminDayShift?{returnedAdminDayShift:true}:tag.shiftStartT?{returnedShift:tag.shift,returnedShiftStartT:tag.shiftStartT}:{})});
  }
  PENDING_LOAN_NOTIF={event:'give-back-loan',name:loanDisplayName(e),amount:amt,opts:{party:loanPartyOf(e),method:returnedMethod,via:adminDayShiftMode()?'admin-payments':'payments',adminDayShift:adminDayShiftMode()}};
  showToast('✅ Loan given back - '+loanDisplayName(e)+' • '+returnedMethodLabel(returnedMethod));
  return '';
}
function openGiveBackLoanPopup(amt){
  openSelectPendingPopup('Give Back Loan',amt,pendingTempList('pay'),'No loans given pending to get back',
    async (sel,method)=>applyGiveBackLoan(sel,amt,method),{customerName:true,returnMethod:true});
}
function openReceivePayment(){
  if(adminViewBlocked()) return;
  // Legacy entry point: amount is asked here, then Give Back Loan select.
  const list=pendingTempList('pay');
  if(!list.length){ showToast('No loans given pending to get back'); return; }
  const ov=paymentPopup('Give Back Loan','Loan To Get AED '+fmt(scopedPendingLoanTotal(CASH.tempPays,'returned')),
    `<input id="receiveAmt" type="number" inputmode="decimal" placeholder="Give back amount" style="width:100%;box-sizing:border-box;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">`);
  document.getElementById('payPopupSave').textContent='NEXT';
  document.getElementById('payPopupSave').onclick=()=>{
    const amt=Number(document.getElementById('receiveAmt').value||0);
    if(!(amt>0)){document.getElementById('payPopupErr').textContent='Enter amount';return;}
    ov.style.display='none';
    openGiveBackLoanPopup(amt);
  };
}
function deleteTempLoanRepay(idx){
  if(adminViewBlocked()) return;
  const e=(CASH.tempLoans||[])[idx]; if(!e||!e.repaid) return;
  if(cashEditBlocked(e,'settleRepay')) return;
  confirmEdit('Delete this loan repay? The loan will become pending again.',async()=>{
    if(e.excludeGiven){
      const p=(CASH.tempLoans||[]).find(x=>!x.repaid&&x.name===e.name&&x.t===e.t);
      if(p){ p.amount=Number(p.amount||0)+Number(e.amount||0); markAdminEntry(p); }
      else { e.repaid=false; delete e.repaidT; delete e.excludeGiven; delete e.repaidShift; delete e.repaidShiftStartT; delete e.repaidAdminDayShift; markAdminEntry(e); await saveCash(); showToast('🗑 Repay deleted'); return; }
      CASH.tempLoans.splice(idx,1);
    } else { e.repaid=false; delete e.repaidT; delete e.repaidShift; delete e.repaidShiftStartT; delete e.repaidAdminDayShift; markAdminEntry(e); }
    await saveCash(); showToast('🗑 Repay deleted');
  });
}
// ===== PAYMENTS: OTHER INCOME fixed entry + supplier By Invoice =====
function openSupplierSupportPopup(supplier){
  const ov=paymentPopup(supplier,'Display Rent / Promotion Support? By Invoice only',`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <button type="button" data-support="Display Rent" style="min-height:52px;border-radius:999px;font-weight:900;font-size:13px">DISPLAY RENT</button>
      <button type="button" data-support="Promotion Support" style="min-height:52px;border-radius:999px;font-weight:900;font-size:13px">PROMOTION SUPPORT</button>
    </div>
    <div id="supportAmtBox" style="display:none;margin-top:12px">
      <input id="supportAmount" type="number" inputmode="decimal" placeholder="Amount (By Invoice)" style="width:100%;box-sizing:border-box;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
      <div style="font-size:12px;color:#cbd5e1;margin-top:8px">Income received By Invoice + Supplier Payment shown. Counter cash does not change. By Cash is only via OTHER INCOME in OTHER tab.</div>
    </div>`);
  let supportType='';
  const paint=()=>ov.querySelectorAll('[data-support]').forEach(b=>{
    const sel=b.dataset.support===supportType;
    b.style.background=sel?'#dcfce7':'#e2e8f0'; b.style.color=sel?'#15803d':'#334155';
    b.style.border=sel?'2px solid #22c55e':'1px solid #94a3b8';
  });
  ov.querySelectorAll('[data-support]').forEach(b=>b.onclick=()=>{
    supportType=b.dataset.support; paint();
    document.getElementById('supportAmtBox').style.display='block';
    document.getElementById('supportAmount').focus();
  });
  paint();
  document.getElementById('payPopupSave').onclick=async()=>{
    const err=document.getElementById('payPopupErr');
    if(!supportType){ err.textContent='Select Display Rent / Promotion Support'; return; }
    const amt=Number(document.getElementById('supportAmount').value||0);
    if(!(amt>0)){ err.textContent='Enter amount'; return; }
    const btn=document.getElementById('payPopupSave'); if(btn.disabled) return; btn.disabled=true;
    try{
      await saveSupplierInvoiceIncome(supplier,supportType,amt);
      clearPaymentInputs(); ov.style.display='none';
      showToast('✅ '+supportType+' By Invoice saved - '+supplier+' AED '+fmt(amt));
    }finally{ btn.disabled=false; }
  };
}
function openOtherIncomePaymentsPopup(amt){
  const supplierOpts=supplierListForPicker().map(n=>`<option value="${escHtml(n)}"></option>`).join('');
  const ov=paymentPopup('OTHER INCOME','Other Income • AED '+fmt(amt),`
    <label style="display:block;font-weight:900;font-size:12px;color:#cbd5e1;margin-bottom:6px">CATEGORY (mandatory)</label>
    <select id="payIncCategory" style="width:100%;box-sizing:border-box;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
      <option value="">Select category</option><option value="Rent">Rent</option><option value="Mess Food">Mess Food</option><option value="Supplier">Supplier</option><option value="Other">Other</option>
    </select>
    <div id="payIncSubBox" style="display:none;margin-top:10px">
      <label style="display:block;font-weight:900;font-size:12px;color:#cbd5e1;margin-bottom:6px">RENT TYPE (mandatory)</label>
      <select id="payIncSubcategory" style="width:100%;box-sizing:border-box;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
        <option value="">Select rent type</option>${OTHER_INCOME_RENT_SUBS.map(x=>`<option value="${escHtml(x)}">${escHtml(x)}</option>`).join('')}
      </select>
    </div>
    <div id="payIncSupplierBox" style="display:none;margin-top:10px">
      <label style="display:block;font-weight:900;font-size:12px;color:#cbd5e1;margin-bottom:6px">SUPPLIER (mandatory)</label>
      <input id="payIncSupplier" list="payIncSupplierList" placeholder="Supplier name" autocomplete="off" style="width:100%;box-sizing:border-box;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
      <datalist id="payIncSupplierList">${supplierOpts}</datalist>
      <label style="display:block;font-weight:900;font-size:12px;color:#cbd5e1;margin:10px 0 6px">SUPPLIER INCOME TYPE (mandatory)</label>
      <select id="payIncSupplierType" style="width:100%;box-sizing:border-box;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
        <option value="">Select type</option><option value="Promotion Support">Promotion Support</option><option value="Display Rent">Display Rent</option><option value="Extra">Extra</option>
      </select>
      <input id="payIncExtra" placeholder="Extra detail (mandatory for Extra)" autocomplete="off" style="display:none;width:100%;box-sizing:border-box;margin-top:10px;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
    </div>
    <input id="payIncRemark" placeholder="Remark (mandatory for Other)" autocomplete="off" style="width:100%;box-sizing:border-box;margin-top:10px;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
    <div style="font-weight:900;font-size:12px;color:#cbd5e1;margin:12px 0 7px">RECEIVED BY (mandatory)</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px">
      <button type="button" data-payincmethod="cash" style="min-height:48px;border-radius:999px;font-weight:900;font-size:12px">CASH</button>
      <button type="button" data-payincmethod="invoice" style="min-height:48px;border-radius:999px;font-weight:900;font-size:12px">BY INVOICE</button>
      <button type="button" data-payincmethod="bank" style="min-height:48px;border-radius:999px;font-weight:900;font-size:12px">BANK</button>
    </div>
    <div id="payIncMethodNote" style="font-size:12px;color:#cbd5e1;margin-top:8px"></div>
    <select id="payIncBankAccount" style="display:none;width:100%;box-sizing:border-box;margin-top:10px;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none;font-weight:900">
      <option value="">Select bank account</option><option value="magnetic">Magnetic (RAK Bank)</option><option value="network">Network (Mashreq)</option>
    </select>`);
  let method='';
  const el=id=>document.getElementById(id);
  const allowedMethods=()=>{
    const cat=el('payIncCategory').value, type=el('payIncSupplierType').value;
    const supplierInvoice=cat==='Supplier'&&(type==='Promotion Support'||type==='Display Rent');
    // Counter: Cash / Invoice only. Bank: admin only.
    // Supplier support/display By Cash only via OTHER INCOME (OTHER tab).
    return {cash:!supplierInvoice,invoice:supplierInvoice,bank:adminDayShiftMode()};
  };
  const paint=()=>{
    const cat=el('payIncCategory').value, type=el('payIncSupplierType').value;
    el('payIncSubBox').style.display=cat==='Rent'?'block':'none';
    el('payIncSupplierBox').style.display=cat==='Supplier'?'block':'none';
    el('payIncExtra').style.display=(cat==='Supplier'&&type==='Extra')?'block':'none';
    const allow=allowedMethods();
    if(method&&!allow[method]) method='';
    ov.querySelectorAll('[data-payincmethod]').forEach(b=>{
      const m=b.dataset.payincmethod, on=m===method, ok=allow[m];
      b.style.display=ok?'':'none';
      b.style.background=on?'#dcfce7':'#e2e8f0'; b.style.color=on?'#15803d':'#334155';
      b.style.border=on?'2px solid #22c55e':'1px solid #94a3b8';
    });
    el('payIncBankAccount').style.display=method==='bank'?'block':'none';
    el('payIncMethodNote').textContent=cat==='Supplier'&&(type==='Promotion Support'||type==='Display Rent')
      ?'By Invoice: counter cash does not change. By Cash only via OTHER INCOME in OTHER tab.'
      :(adminDayShiftMode()?'Cash goes to counter. Bank goes to selected bank account.':'Counter: Cash / By Invoice only. Bank is Admin Shift only.');
  };
  ['payIncCategory','payIncSupplierType'].forEach(id=>el(id).onchange=paint);
  ov.querySelectorAll('[data-payincmethod]').forEach(b=>b.onclick=()=>{ method=b.dataset.payincmethod; paint(); });
  paint();
  document.getElementById('payPopupSave').onclick=async()=>{
    const err=document.getElementById('payPopupErr'); err.textContent='';
    const category=el('payIncCategory').value;
    const subcategory=category==='Rent'?el('payIncSubcategory').value:'';
    const supplier=category==='Supplier'?normalizeSupplierName(el('payIncSupplier').value):'';
    const supplierType=category==='Supplier'?el('payIncSupplierType').value:'';
    const extra=category==='Supplier'&&supplierType==='Extra'?el('payIncExtra').value.trim():'';
    const remark=el('payIncRemark').value.trim();
    const account=method==='bank'?el('payIncBankAccount').value:'';
    if(!category){ err.textContent='Select category'; return; }
    if(category==='Rent'&&!subcategory){ err.textContent='Select rent type'; return; }
    if(category==='Supplier'&&!supplier){ err.textContent='Enter supplier name'; return; }
    if(category==='Supplier'&&FIXED_PAYMENT_SUPPLIERS.includes(supplier)){ err.textContent=supplier+' is a loan entry'; return; }
    if(category==='Supplier'&&!supplierType){ err.textContent='Select Promotion Support / Display Rent / Extra'; return; }
    if(category==='Supplier'&&supplierType==='Extra'&&!extra){ err.textContent='Enter Extra detail'; return; }
    if(category==='Other'&&!remark){ err.textContent='Remark is mandatory for Other'; return; }
    if(!method){ err.textContent='Select Cash / By Invoice'+(isAdminLike()?' / Bank':''); return; }
    if(method==='bank'&&!isAdminLike()){ err.textContent='Bank is admin only'; return; }
    if(method==='bank'&&!['magnetic','network'].includes(account)){ err.textContent='Select bank account'; return; }
    const btn=document.getElementById('payPopupSave'); if(btn.disabled) return; btn.disabled=true;
    try{
      const data={category,subcategory,supplier,supplierType,extra,remark,method,account,amount:round2(amt)};
      const entry=await saveOtherIncomeEntry(data);
      clearPaymentInputs(); ov.style.display='none';
      showToast('✅ Other Income saved - '+incomeMethodLabel(entry));
    }finally{ btn.disabled=false; }
  };
}

let EXP_SAVE_BUSY=false;
async function saveExpense(){
  if(adminViewBlocked()) return;
  if(EXP_SAVE_BUSY) return;
  const supplier=normalizeSupplierName(document.getElementById('expSupplier').value);
  const amt=Number(document.getElementById('expAmount').value||0);
  if(!supplier){ showToast('Enter supplier name'); return; }
  const editingExpense=!!(CASH_EDIT&&CASH_EDIT.kind==='expense');
  const editingLoan=!!(CASH_EDIT&&['giveLoan','getLoan'].includes(CASH_EDIT.kind));
  if(!editingExpense&&!editingLoan&&adminDayShiftMode()){
    showToast('ADMIN DAY SHIFT - use ADMIN PAYMENTS above, or EDIT / OPEN a user shift for shift payments'); return; }
  if(!editingExpense&&!editingLoan&&isAdminLike()&&ADMIN_OPEN_FORM&&!ADMIN_WORK){
    showToast('Open the user shift first, or EXIT to return to ADMIN DAY SHIFT'); return; }
  const staffName=(supplier===STAFF_CAT||(editingExpense&&CASH_EDIT.staffPay))?(document.getElementById('expStaff')?.value||'').trim():'';
  if((supplier===STAFF_CAT||(editingExpense&&CASH_EDIT.staffPay))&&!staffName){ showToast('Select staff member'); updateExpStaffField(); document.getElementById('expStaff')?.focus(); return; }
  if(!editingLoan&&adminOnlyPaymentName(supplier)
    &&!(editingExpense&&normalizeSupplierName(cashEditEntry()?.supplier||'')===supplier)){
    showToast(supplier+' is ADMIN SHIFT only - use Admin Shift Payments'); return;
  }
  if(!editingExpense&&!editingLoan&&supplier==='OTHER INCOME'&&!cashTabAllowed('income')){
    showToast('OTHER INCOME is not available for this shift/user'); return;
  }
  if(!editingExpense&&!editingLoan&&supplier==='OTHER INCOME'){
    if(!(amt>0)){ showToast('Enter amount'); return; }
    document.getElementById('expSupplier').value='OTHER INCOME';
    openOtherIncomePaymentsPopup(amt); return;
  }
  if(!(amt>0)){
    // G: direct supplier + NO amount + Save ONLY asks Display Rent /
    // Promotion Support (By Invoice). Blank non-supplier keeps the
    // existing amount validation. Cancel creates no entry.
    if(!editingExpense&&!editingLoan&&supplier&&!FIXED_PAYMENT_SUPPLIERS.includes(supplier)&&!isCategorySupplier(supplier)){
      openSupplierSupportPopup(supplier); return;
    }
    showToast('Enter amount'); return;
  }
  if(editingExpense&&(FIXED_PAYMENT_SUPPLIERS.includes(supplier)||supplier==='OTHER INCOME')){ showToast('Cannot change an expense to '+supplier+' - CANCEL EDIT first'); return; }
  if(editingLoan&&supplier!==CASH_EDIT.supplier){ showToast('Keep supplier as '+CASH_EDIT.supplier+' to update this loan'); return; }
  if(editingLoan){ // same window: party/name/method fields in the PAYMENTS card, no modal
    const e=cashEditEntry(); if(!e){ showToast('Entry not found'); return; }
    if(cashEditBlocked(e,'loanEdit')) return;
    const kind=CASH_EDIT.kind, give=kind==='giveLoan';
    const list=give?(CASH.tempPays||[]):(CASH.tempLoans||[]);
    const typedName=(document.getElementById('expEditLoanName')?.value||'').trim().replace(/\s+/g,' ');
    const party=give?(CASH_EDIT.loanParty||loanPartyOf(e)):'';
    const name=give?(party==='tea'?'Tea Counter':party==='mobile'?'Mobile Counter':typedName)
      :displayCounterName(typedName);
    if(!name){ showToast(give&&party==='customer'?'Enter customer name':'Enter name'); document.getElementById('expEditLoanName')?.focus(); return; }
    // Editing a returned/repaid portion of a split loan: the amount
    // delta adjusts the pending remainder inversely, so the original
    // loan total does not change and pending never goes negative.
    const portions=list.filter(x=>x.t===e.t);
    const isReturnedPortion=give?!!e.returned:!!e.repaid;
    const isSplitPortion=isReturnedPortion&&(!!e.excludeAddback||!!e.excludeGiven||portions.length>1);
    const delta=Math.round((amt-Number(e.amount||0))*100)/100;
    let pending=null;
    if(isSplitPortion&&delta!==0){
      pending=portions.find(x=>x!==e&&!(give?x.returned:x.repaid))||null;
      if(delta>0&&(!pending||delta>Number(pending.amount||0)+0.005)){
        showToast('Amount is more than the pending remainder (AED '+fmt(pending?pending.amount:0)+') - pending cannot go below zero');
        return;
      }
    }
    EXP_SAVE_BUSY=true;
    try{
      if(isSplitPortion&&delta!==0){
        if(pending){
          pending.amount=Math.round((Number(pending.amount||0)-delta)*100)/100;
          if(pending.amount<0.005){ const at=list.indexOf(pending); if(at>=0) list.splice(at,1); }
        }else{ // delta<0, no remainder left: restore the difference as pending
          const restored=give
            ?{name,party,amount:-delta,returned:false,t:e.t,via:e.via||'payments',by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{}),...(e.adminDayShift?{adminDayShift:true}:{}),...(e.shiftStartT?{shift:e.shift,shiftStartT:e.shiftStartT}:{})}
            :{name,amount:-delta,repaid:false,t:e.t,via:e.via||'payments',by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{}),...(e.adminDayShift?{adminDayShift:true}:{}),...(e.shiftStartT?{shift:e.shift,shiftStartT:e.shiftStartT}:{})};
          list.push(restored);
        }
      }
      // Name/party belong to the whole loan: every portion (pending
      // remainder + returned splits) keeps the same identity.
      list.filter(x=>x.t===e.t).forEach(x=>{ x.name=name; if(give) x.party=party; markAdminEntry(x); });
      e.amount=amt; // t/tags/returned/repaid state preserved
      if(give&&e.returned) e.returnedMethod=['cash','magnetic','network'].includes(CASH_EDIT.returnedMethod)?CASH_EDIT.returnedMethod:returnedMethodOf(e);
      finishCashEdit();
      await saveCash(); showToast(give?'✅ Loan updated - '+loanDisplayName(e):'✅ Cash loan updated');
    }finally{ EXP_SAVE_BUSY=false; }
    return;
  }
  if(editingExpense){ // same window: category/cash-source rows in card, no modal
    const e=cashEditEntry(); if(!e){ showToast('Entry not found'); return; }
    if(cashEditBlocked(e)) return;
    const nowCat=isCategorySupplier(supplier);
    const payType=CASH_EDIT.payType||'SHOP BILL';
    const remark=(document.getElementById('expEditRemark')?.value??CASH_EDIT.remark??'').trim();
    if(nowCat&&payType==='CASH PAY'&&!remark){
      showToast('Remark is mandatory for CASH PAY');
      document.getElementById('expEditRemark')?.focus(); return;
    }
    const hasLoan=!!CASH_EDIT.hasLoan;
    let loanName='', loanAmt=0;
    if(hasLoan){
      loanName=(document.getElementById('expEditLoanName')?.value||'').trim();
      loanAmt=Number(document.getElementById('expEditLoanAmount')?.value||0);
      if(!loanName){ showToast('Enter person name'); return; }
      if(!(loanAmt>0)){ showToast('Enter cash loan amount'); return; }
      const loans=CASH.tempLoans||[];
      const pending=(e.loanT?loans.find(x=>x.t===e.loanT&&!x.repaid):null)
        ||(!e.loanT?loans.find(x=>!x.repaid&&x.name===e.loanName&&Number(x.amount||0)===Number(e.loanAmount||0)):null);
      const loanChanged=loanName!==(e.loanName||'')||Math.abs(loanAmt-Number(e.loanAmount||0))>0.005;
      if(loanChanged&&!pending){ showToast('Cash loan already repaid - loan cannot be edited'); return; }
    }
    EXP_SAVE_BUSY=true;
    try{
      updateExpenseEntry(e,supplier,amt,staffName,nowCat?{payType,remark}:{},hasLoan?'loan':'counter',loanName,loanAmt);
      await noteNewSupplier(supplier,amt,expenseGroup(e));
      finishCashEdit();
      await saveCash(); showToast('✅ Expense updated');
    }finally{ EXP_SAVE_BUSY=false; }
    return;
  }
  if(FIXED_PAYMENT_SUPPLIERS.includes(supplier)) document.getElementById('expSupplier').value=supplier; // typed fixed loan name, any case/spacing, canonicalised
  if(supplier==='Get Cash Loan'){ openGetCashLoanPopup(amt); return; }
  if(supplier==='Repay Cash Loan'){ openRepayCashLoanPopup(amt); return; }
  if(supplier==='Give Loan'){ openGiveLoanPopup(amt); return; }
  if(supplier==='Give Back Loan'){ openGiveBackLoanPopup(amt); return; }
  if(isCategorySupplier(supplier)){ openCategoryPayTypePopup(supplier,amt,staffName); return; }
  openCashSourcePopup(supplier,amt,staffName,{});
}
function openCategoryPayTypePopup(supplier,amt,staffName){
  if(CASH_EDIT&&CASH_EDIT.kind==='expense') return; // edits save in same window, no modal
  const ov=paymentPopup(supplier,escHtml(supplier)+(staffName?' - '+escHtml(staffName):'')+' • AED '+fmt(amt),`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <button type="button" data-paytype="SHOP BILL" style="height:52px;border-radius:999px;font-weight:900;font-size:14px">○ SHOP BILL</button>
      <button type="button" data-paytype="CASH PAY" style="height:52px;border-radius:999px;font-weight:900;font-size:14px">○ CASH PAY</button>
    </div>
    <input id="expRemark" placeholder="Remark (mandatory for CASH PAY)" autocomplete="off" style="width:100%;box-sizing:border-box;margin-top:12px;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">`);
  const editingExpense=!!(CASH_EDIT&&CASH_EDIT.kind==='expense');
  const draft=editingExpense?(CASH_EDIT.draft||{}):{};
  let payType=draft.payType||'SHOP BILL';
  if(draft.remark) document.getElementById('expRemark').value=draft.remark;
  const paint=()=>ov.querySelectorAll('[data-paytype]').forEach(b=>{
    const sel=b.dataset.paytype===payType;
    b.textContent=(sel?'● ':'○ ')+b.dataset.paytype;
    b.style.background=sel?'#dcfce7':'#e2e8f0';
    b.style.color=sel?'#15803d':'#334155';
    b.style.border=sel?'2px solid #22c55e':'1px solid #94a3b8';
  });
  ov.querySelectorAll('[data-paytype]').forEach(b=>b.onclick=()=>{
    payType=b.dataset.paytype; paint();
    if(payType==='CASH PAY') document.getElementById('expRemark').focus();
  });
  paint();
  if(editingExpense) document.getElementById('payPopupCancel').onclick=()=>{
    CASH_EDIT.draft={...(CASH_EDIT.draft||{}),payType,remark:document.getElementById('expRemark').value.trim()};
    ov.style.display='none';
  };
  document.getElementById('payPopupSave').textContent='NEXT';
  document.getElementById('payPopupSave').onclick=()=>{
    const remark=document.getElementById('expRemark').value.trim();
    if(payType==='CASH PAY'&&!remark){
      document.getElementById('payPopupErr').textContent='Remark is mandatory for CASH PAY';
      document.getElementById('expRemark').focus(); return;
    }
    if(editingExpense) CASH_EDIT.draft={...(CASH_EDIT.draft||{}),payType,remark};
    ov.style.display='none';
    openCashSourcePopup(supplier,amt,staffName,{payType,remark});
  };
}
function openCashSourcePopup(supplier,amt,staffName,extra){
  if(CASH_EDIT&&CASH_EDIT.kind==='expense') return; // edits save in same window, no modal
  extra=extra||{};
  let ov=document.getElementById('expSourcePopup');
  if(!ov){ ov=document.createElement('div'); ov.id='expSourcePopup'; document.body.appendChild(ov); }
  ov.style.cssText='position:fixed;inset:0;z-index:120;background:rgba(2,6,23,.72);display:flex;align-items:center;justify-content:center;padding:16px';
  ov.innerHTML=`<div style="width:100%;max-width:420px;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:24px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.45)">
    <div style="font-weight:900;font-size:18px;text-align:center">CASH SOURCE</div>
    <div style="text-align:center;color:#cbd5e1;font-size:13px;margin:6px 0 14px">${escHtml(supplier)}${staffName?' - '+escHtml(staffName):''}${extra.payType?' • '+escHtml(extra.payType):''}${extra.remark?' • '+escHtml(extra.remark):''} • AED ${fmt(amt)}</div>
    <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:8px">
      <button type="button" data-src="counter" style="height:48px;border-radius:999px;font-weight:900;background:#dbeafe;color:#1d4ed8;border:2px solid #60a5fa">COUNTER</button>
      <button type="button" data-src="loan" style="height:48px;border-radius:999px;font-weight:900;background:#fef3c7;color:#92400e;border:1px solid #f59e0b">CASH LOAN</button>
    </div>
    <div style="font-size:12px;color:#cbd5e1;margin-top:8px">Full payment from counter cash.</div>
    <div id="expLoanBox" style="display:none;margin-top:14px">
      <div style="font-weight:900;font-size:12px;color:#cbd5e1;margin-bottom:7px">CASH LOAN FROM</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px">
        <button type="button" data-loan="Tea Counter" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px;background:#dcfce7;color:#15803d;border:2px solid #22c55e">TEA COUNTER</button>
        <button type="button" data-loan="Mobile Counter" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px;background:#e2e8f0;color:#334155;border:1px solid #94a3b8">MOBILE COUNTER</button>
        <button type="button" data-loan="Person" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px;background:#e2e8f0;color:#334155;border:1px solid #94a3b8">PERSON</button>
      </div>
      <input id="expLoanPerson" placeholder="Person name" autocomplete="off" style="display:none;width:100%;box-sizing:border-box;margin-top:10px;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
      <input id="expLoanAmount" type="number" inputmode="decimal" placeholder="Cash loan amount" style="width:100%;box-sizing:border-box;margin-top:10px;background:#334155;border:1px solid #64748b;border-radius:14px;padding:12px;color:#fff;outline:none">
      <div style="font-size:12px;color:#cbd5e1;margin-top:8px">Cash loan will be added to counter cash, then this payment is paid in full from counter cash. Any loan amount left after the payment stays in the counter.</div>
    </div>
    <div id="expSourceErr" style="min-height:18px;color:#fca5a5;font-weight:800;font-size:13px;margin:10px 0 2px"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
      <button type="button" id="expSourceCancel" style="height:48px;border-radius:999px;font-weight:900;background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">CANCEL</button>
      <button type="button" id="expSourceSave" style="height:48px;border-radius:999px;font-weight:900;background:#dcfce7;color:#15803d;border:1px solid #86efac">SAVE</button>
    </div></div>`;
  const editingExpense=!!(CASH_EDIT&&CASH_EDIT.kind==='expense');
  const draft=editingExpense?(CASH_EDIT.draft||{}):{};
  let source=draft.source==='loan'?'loan':'counter';
  let loanFrom=(draft.loanName==='Tea Counter'||draft.loanName==='Mobile Counter')?draft.loanName:(draft.loanName?'Person':'Tea Counter');
  if(draft.loanName&&loanFrom==='Person') document.getElementById('expLoanPerson').value=draft.loanName;
  if(source==='loan'&&draft.loanAmount!=null) document.getElementById('expLoanAmount').value=draft.loanAmount;
  const paint=()=>{
    ov.querySelectorAll('[data-src]').forEach(b=>{ const sel=b.dataset.src===source; b.style.border=sel?'3px solid #2563eb':'1px solid #94a3b8'; b.style.opacity=sel?'1':'.72'; });
    ov.querySelectorAll('[data-loan]').forEach(b=>{ const sel=b.dataset.loan===loanFrom; b.style.background=sel?'#dcfce7':'#e2e8f0'; b.style.color=sel?'#15803d':'#334155'; b.style.border=sel?'2px solid #22c55e':'1px solid #94a3b8'; });
    document.getElementById('expLoanBox').style.display=source==='loan'?'block':'none';
    document.getElementById('expLoanPerson').style.display=loanFrom==='Person'?'block':'none';
  };
  ov.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{source=b.dataset.src;paint(); if(source==='loan'){const la=document.getElementById('expLoanAmount'); if(la&&!la.value) la.value=fmt(amt);}});
  ov.querySelectorAll('[data-loan]').forEach(b=>b.onclick=()=>{loanFrom=b.dataset.loan;paint(); if(loanFrom==='Person') document.getElementById('expLoanPerson').focus();});
  const captureDraft=()=>{
    if(!editingExpense||!CASH_EDIT) return;
    CASH_EDIT.draft={...(CASH_EDIT.draft||{}),source,
      loanName:loanFrom==='Person'?document.getElementById('expLoanPerson').value.trim():loanFrom,
      loanAmount:document.getElementById('expLoanAmount').value};
  };
  document.getElementById('expSourceCancel').onclick=()=>{captureDraft(); ov.style.display='none';};
  ov.onclick=e=>{if(e.target===ov){captureDraft(); ov.style.display='none';}};
  paint();
  if(editingExpense) document.getElementById('expSourceSave').textContent='💾 UPDATE';
  document.getElementById('expSourceSave').onclick=async()=>{
    if(EXP_SAVE_BUSY) return;
    const err=document.getElementById('expSourceErr'); err.textContent='';
    let loanName='', loanAmt=0, loanT=0;
    if(source==='loan'){
      loanAmt=Number(document.getElementById('expLoanAmount').value||0);
      loanName=loanFrom==='Person'?document.getElementById('expLoanPerson').value.trim():loanFrom;
      if(!loanName){err.textContent='Enter person name';return;}
      if(!(loanAmt>0)){err.textContent='Enter cash loan amount';return;}
    }
    // PETTY / COUNTER: full payment from counter cash (opening float + counter sales),
    // so it is not blocked by the book balance alone, same as the old COUNTER source.
    EXP_SAVE_BUSY=true;
    const saveBtn=document.getElementById('expSourceSave'); saveBtn.disabled=true; saveBtn.textContent='SAVING…';
    try{
      if(editingExpense){
        const e=cashEditEntry();
        if(!e){ err.textContent='Entry not found'; return; }
        updateExpenseEntry(e,supplier,amt,staffName,extra,source,loanName,loanAmt);
        await noteNewSupplier(supplier,amt,expenseGroup(e));
        finishCashEdit();
        ov.style.display='none';
        await saveCash(); showToast(source==='loan'?'✅ Cash loan and expense updated':'✅ Expense updated');
        return;
      }
      const now=Date.now();
      if(source==='loan'){ loanT=now; CASH.tempLoans=[...(CASH.tempLoans||[]),{name:loanName,amount:loanAmt,repaid:false,t:loanT,via:'supplier-payment',...activeShiftTag()}]; }
      // Native: every payment is PETTY / COUNTER in full, loan-funded
      // included; the loan itself is the tempLoans entry above, counted
      // once as cash given to the counter in the shift window.
      CASH.counter=(CASH.counter||0)+amt;
      const entry={supplier,amount:amt,source:'counter',counterAmount:amt,group:expenseAutoGroup(supplier)||'CASH PURCHASES',t:now+1,...activeShiftTag()};
      if(extra.payType) entry.payType=extra.payType;
      if(extra.remark) entry.remark=extra.remark;
      if(staffName){ entry.staffName=staffName; entry.group=STAFF_CAT; }
      if(source==='loan'){entry.loanName=loanName;entry.loanAmount=loanAmt;entry.loanT=loanT;}
      CASH.expenses=[...(CASH.expenses||[]),entry];
      await noteNewSupplier(supplier,amt,entry.group);
      document.getElementById('expSupplier').value=''; document.getElementById('expAmount').value=''; updateExpStaffField();
      ov.style.display='none';
      await saveCash();
      if(source==='loan') await notifyLoanEvent('get-cash-loan',displayCounterName(loanName),loanAmt,{party:loanPartyForName(loanName)==='customer'?'person':loanPartyForName(loanName),method:'cash',via:'supplier-payment',supplier});
      showToast(source==='loan'?'✅ Cash loan added to counter and expense saved':'✅ Expense saved');
    }finally{ EXP_SAVE_BUSY=false; saveBtn.disabled=false; saveBtn.textContent=(CASH_EDIT&&CASH_EDIT.kind==='expense')?'💾 UPDATE':'SAVE'; }
  };
}
// Update an existing expense from the Payments entry window (same window,
// no modal; Android pcUpdateExpense). Cash source is fixed read-only: the
// linked Get Cash Loan entry, when pending, is updated in place and never
// created/removed by an edit. The expense keeps its t and shift tags.
function updateExpenseEntry(e,supplier,amt,staffName,extra,source,loanName,loanAmt){
  markAdminEntry(e);
  if(e.dayCloseExpense){
    // Never convert a day-close expense to counter source: keep
    // source/counterAmount/expenseClass, CASH.counter untouched.
    e.supplier=supplier; e.amount=amt; e.source='dayclose'; e.counterAmount=0;
    e.group=expenseAutoGroup(supplier)||'CASH PURCHASES';
    if(staffName) e.staffName=staffName; else delete e.staffName;
    if(isCategorySupplier(supplier)){
      e.payType=(extra&&extra.payType)||e.payType||'SHOP BILL';
      const remark=((extra&&extra.remark)||'').trim();
      if(remark) e.remark=remark; else delete e.remark;
    } else delete e.payType;
    delete e.shift; delete e.shiftStartT;
    return;
  }
  const oldGroup=expenseGroup(e);
  CASH.counter=(CASH.counter||0)-expCounterAmt(e)+amt;
  e.supplier=supplier;
  e.source='counter'; e.counterAmount=amt;
  const autoGroup=expenseAutoGroup(e.supplier);
  if(staffName&&(!autoGroup||autoGroup===STAFF_CAT)){
    e.staffName=staffName; e.group=STAFF_CAT;
  }else{
    if(autoGroup!==STAFF_CAT) delete e.staffName;
    const choice=CASH_EDIT?CASH_EDIT.catChoice:'';
    e.group=autoGroup||((choice==='CASH PURCHASES'||choice==='CREDIT BILL PAYMENTS')?choice:oldGroup);
  }
  if(isCategorySupplier(supplier)){
    e.payType=(extra&&extra.payType)||'SHOP BILL';
    const remark=((extra&&extra.remark)||'').trim();
    if(remark) e.remark=remark; else delete e.remark;
  }
  e.amount=amt;
  // Cash source fixed: a loan-funded expense keeps its loan (pending linked
  // entry updated in place, never created/removed by an edit); a counter
  // expense stays counter. Source only changes on a new entry.
  if(source==='loan'){
    const loans=CASH.tempLoans||[];
    const pending=(e.loanT?loans.find(x=>x.t===e.loanT&&!x.repaid):null)
      ||(!e.loanT&&e.loanName?loans.find(x=>!x.repaid&&x.name===e.loanName&&Number(x.amount||0)===Number(e.loanAmount||0)):null);
    e.loanName=loanName; e.loanAmount=loanAmt;
    if(pending){ pending.name=loanName; pending.amount=loanAmt; e.loanT=pending.t; markAdminEntry(pending); }
  }
}
async function editExpense(idx){ if(adminViewBlocked()) return; let e=(CASH.expenses||[])[idx]; if(!e) return;
  if(cashEditBlocked(e)) return;
  if(e.supplierSupportInvoice){ editIncome(e.linkedIncomeT); return; }
  if(e.adminPayment||e.dayCloseExpense){ editAdminPaymentCash(idx); return; }
  const t=e.t;
  await loadStaffConfig(); // latest staff added as users, for the staff select
  e=(CASH.expenses||[]).find(x=>x.t===t)||e;
  idx=(CASH.expenses||[]).indexOf(e);
  const staffPay=expenseGroup(e)===STAFF_CAT||!!e.staffName;
  const catPay=isCategorySupplier(e.supplier)||!!e.payType;
  beginCashEdit({kind:'expense',idx,t:e.t,staffPay,catPay,
    origGroup:expenseGroup(e),autoGroup:expenseAutoGroup(e.supplier),
    catChoice:expenseGroup(e),payType:e.payType||'SHOP BILL',remark:e.remark||'',
    hasLoan:!!(e.loanName||Number(e.loanAmount||0)>0||e.loanT),
    loanName:e.loanName||'',loanAmount:e.loanAmount});
  goCashEntry('main',null,'expSupplier');
  document.getElementById('expSupplier').value=expenseTitle(e);
  document.getElementById('expAmount').value=e.amount;
  updateExpStaffField();
  const sel=document.getElementById('expStaff');
  if(sel){
    sel.innerHTML='<option value="">Select staff member</option>'
      +staffPaymentNames(e.staffName).map(n=>`<option value="${escHtml(n)}">${escHtml(n)}</option>`).join('');
    sel.value=e.staffName||'';
  }
  refreshCashEditUI();
}
async function saveTempPay(){
  const name=document.getElementById('tempPayName').value.trim();
  const amt=Number(document.getElementById('tempPayAmount').value||0);
  if(!name){ showToast('Enter name'); return; }
  if(!(amt>0)){ showToast('Enter amount'); return; }
  const party=loanPartyForName(name);
  CASH.tempPays=[...(CASH.tempPays||[]),{name,party,amount:amt,returned:false,t:Date.now(),...loanShiftTag()}];
  document.getElementById('tempPayName').value=''; document.getElementById('tempPayAmount').value='';
  await saveCash();
  await notifyLoanEvent('give-loan',loanDisplayName({name,party}),amt,{party,method:'cash',via:'legacy'});
  showToast('✅ Loan given - '+loanDisplayName({name,party}));
}
function returnTempPay(idx){
  if(adminViewBlocked()) return;
  const e=(CASH.tempPays||[])[idx]; if(!e||e.returned) return;
  if(loanSettleBlocked(e)) return;
  const ov=paymentPopup('Give Back Loan',loanDisplayName(e)+' • AED '+fmt(e.amount)+' (full amount)',`
    <div style="font-weight:900;font-size:12px;color:#cbd5e1;margin-bottom:7px">RETURNED BY</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px">
      <button type="button" data-retmethod="cash" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CASH</button>
      <button type="button" data-retmethod="magnetic" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CARD - Magnetic (RAK Bank)</button>
      <button type="button" data-retmethod="network" style="min-height:44px;border-radius:999px;font-weight:900;font-size:12px">CARD - Network (Mashreq)</button>
    </div>
    <div style="font-size:12px;color:#cbd5e1;margin-top:8px">Card amount is already in that machine's Z report card total at shift close. It is not added again.</div>`);
  let method='cash';
  const paint=()=>ov.querySelectorAll('[data-retmethod]').forEach(b=>{const on=b.dataset.retmethod===method;b.style.background=on?'#dcfce7':'#e2e8f0';b.style.color=on?'#15803d':'#334155';b.style.border=on?'2px solid #22c55e':'1px solid #94a3b8';});
  ov.querySelectorAll('[data-retmethod]').forEach(b=>b.onclick=()=>{method=b.dataset.retmethod;paint();});
  paint();
  document.getElementById('payPopupSave').onclick=async()=>{
    const cur=(CASH.tempPays||[])[idx]; if(!cur||cur.returned){ ov.style.display='none'; return; }
    const btn=document.getElementById('payPopupSave'); btn.disabled=true;
    try{
      cur.returned=true; cur.returnedT=Date.now(); cur.returnedBy=CURRENT_STAFF||''; cur.returnedMethod=method; markAdminEntry(cur);
      const tag=loanShiftTag(); if(tag.adminDayShift) cur.returnedAdminDayShift=true;
      else if(tag.shiftStartT){ cur.returnedShift=tag.shift; cur.returnedShiftStartT=tag.shiftStartT; }
      ov.style.display='none';
      await saveCash();
      await notifyLoanEvent('give-back-loan',loanDisplayName(cur),Number(cur.amount||0),{party:loanPartyOf(cur),method,via:'legacy'});
      showToast('✅ Loan given back - '+loanDisplayName(cur)+' \u2022 '+returnedMethodLabel(method));
    }finally{ btn.disabled=false; }
  };
}
async function saveTempLoan(){
  const name=document.getElementById('tempLoanName').value.trim();
  const amt=Number(document.getElementById('tempLoanAmount').value||0);
  if(!name){ showToast('Enter name'); return; }
  if(!(amt>0)){ showToast('Enter amount'); return; }
  CASH.tempLoans=[...(CASH.tempLoans||[]),{name,amount:amt,repaid:false,t:Date.now(),...loanShiftTag()}];
  document.getElementById('tempLoanName').value=''; document.getElementById('tempLoanAmount').value='';
  await saveCash();
  await notifyLoanEvent('get-cash-loan',displayCounterName(name),amt,{party:loanPartyForName(name)==='customer'?'person':loanPartyForName(name),method:'cash',via:'legacy'});
  showToast('✅ Cash loan taken');
}
async function repayTempLoan(idx){
  if(adminViewBlocked()) return;
  const e=(CASH.tempLoans||[])[idx]; if(!e||e.repaid) return;
  if(loanSettleBlocked(e)) return;
  e.repaid=true; e.repaidT=Date.now(); e.repaidBy=CURRENT_STAFF||''; markAdminEntry(e);
  const tag=loanShiftTag(); if(tag.adminDayShift) e.repaidAdminDayShift=true;
  else if(tag.shiftStartT){ e.repaidShift=tag.shift; e.repaidShiftStartT=tag.shiftStartT; }
  await saveCash();
  await notifyLoanEvent('repay-cash-loan',displayCounterName(e.name),Number(e.amount||0),{party:loanPartyForName(e.name)==='customer'?'person':loanPartyForName(e.name),method:'cash',via:'legacy'});
  showToast('✅ Cash loan repaid');
}
function setOtherPanel(k){
  // OTHER = Other Income + Opening Balance only. Admin Payments
  // moved to PAYMENTS (ADMIN DAY SHIFT); old calls route there.
  if(k==='adminpay'){ openAdminDayPayments(); return; }
  if(k==='counter') k='income';
  ['income','bankpay','bankmain','bankbal','maincash'].forEach(x=>{
    const el=document.getElementById('otherPanel-'+x); if(el) el.classList.toggle('hidden',x!==k);
  });
  renderCash();
}
async function saveBankPayment(){
  if(adminViewBlocked()) return;
  if(adminOpenPendingBlocked()) return;
  const name=document.getElementById('bankPayName').value.trim();
  const amt=Number(document.getElementById('bankPayAmount').value||0);
  if(!name){ showToast('Enter name'); return; }
  if(!(amt>0)){ showToast('Enter amount'); return; }
  const account=document.getElementById('bankPayAccount')?.value||'magnetic';
  if(CASH_EDIT&&CASH_EDIT.kind==='bankPay'){
    const e=cashEditEntry();
    if(!e){ cancelCashEdit(); showToast('Entry not found'); return; }
    if(cashEditBlocked(e)) return;
    const oldAccount=e.account||'', oldAmt=Number(e.amount||0);
    // Old payment is restored to its account, then the updated payment is
    // taken from the selected account; funds check uses that restored balance.
    if(amt>bankBal(account)+(account===oldAccount?oldAmt:0)){ showToast('Not enough '+bankLabel(account)+' balance'); return; }
    CASH[bankKey(oldAccount)]=bankBal(oldAccount)+oldAmt;
    CASH[bankKey(account)]=bankBal(account)-amt;
    e.name=name; e.amount=amt; e.account=account; markAdminEntry(e);
    finishCashEdit();
    await saveCash(); showToast('✅ Bank payment updated'); return;
  }
  if(amt>bankBal(account)){ showToast('Not enough '+bankLabel(account)+' balance'); return; }
  CASH[bankKey(account)]=bankBal(account)-amt;
  CASH.bankPayments=[...(CASH.bankPayments||[]),{name,amount:amt,account,t:Date.now(),...(isAdminLike()&&!ADMIN_WORK?{by:CURRENT_STAFF||'',adminEntry:true,adminDayShift:true}:activeShiftTag())}];
  document.getElementById('bankPayName').value=''; document.getElementById('bankPayAmount').value='';
  await saveCash(); showToast('✅ Bank payment saved');
}
async function saveBankBalance(){
  if(adminViewBlocked()) return;
  if(adminOpenPendingBlocked()) return;
  const magEl=document.getElementById('bankBalMagInput'), netEl=document.getElementById('bankBalNetInput');
  const magRaw=magEl?magEl.value.trim():'', netRaw=netEl?netEl.value.trim():'';
  if(magRaw===''||netRaw===''||!Number.isFinite(Number(magRaw))||!Number.isFinite(Number(netRaw))){
    showToast('Enter both Magnetic (RAK Bank) and Network (Mashreq) current balance'); return;
  }
  const mag=Number(magRaw), net=Number(netRaw);
  await loadCash();
  CASH.bankMagBalance=mag; CASH.bankNetBalance=net;
  await saveCash(); showToast('✅ Bank balance saved');
}
// ===== OTHER INCOME (OTHER tab) + ADMIN PAYMENTS (PAYMENTS tab, ADMIN DAY SHIFT) forms =====
function setSelectOptions(sel,options,placeholder){
  if(!sel) return;
  const cur=sel.value;
  sel.innerHTML=(placeholder?`<option value="">${escHtml(placeholder)}</option>`:'')
    +options.map(o=>`<option value="${escHtml(o)}">${escHtml(o)}</option>`).join('');
  if(options.includes(cur)) sel.value=cur;
}
function updateIncomeFields(){
  const cat=document.getElementById('incCategory')?.value||'';
  const subBox=document.getElementById('incSubBox'), sub=document.getElementById('incSubcategory');
  const supBox=document.getElementById('incSupplierBox');
  if(subBox) subBox.classList.toggle('hidden',cat!=='Rent');
  if(cat==='Rent') setSelectOptions(sub,OTHER_INCOME_RENT_SUBS,'Select rent type');
  if(supBox) supBox.classList.toggle('hidden',cat!=='Supplier');
  const supType=document.getElementById('incSupplierType')?.value||'';
  const extra=document.getElementById('incExtra');
  if(extra) extra.classList.toggle('hidden',!(cat==='Supplier'&&supType==='Extra'));
  const method=document.getElementById('incMethod');
  if(method){
    const invoiceOk=cat==='Supplier'&&(supType==='Promotion Support'||supType==='Display Rent');
    [...method.options].forEach(o=>{
      if(o.value==='invoice') o.disabled=!invoiceOk;
      if(o.value==='bank') o.disabled=!adminDayShiftMode();
    });
    if((method.value==='invoice'&&!invoiceOk)||(method.value==='bank'&&!adminDayShiftMode())) method.value='';
  }
  const bankBox=document.getElementById('incBankBox');
  if(bankBox) bankBox.classList.toggle('hidden',document.getElementById('incMethod')?.value!=='bank');
}
function clearIncomeForm(){
  ['incCategory','incSubcategory','incSupplier','incSupplierType','incExtra','incRemark','incMethod','incBankAccount','incAmount']
    .forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
  const dd=document.getElementById('incSupplierDropdown'); if(dd) dd.classList.add('hidden');
  updateIncomeFields();
}
function incomeSupplierInput(){ supplierPickerHtml('incSupplier','incSupplierDropdown','pickIncomeSupplier'); }
function pickIncomeSupplier(name){
  const el=document.getElementById('incSupplier'); if(el) el.value=normalizeSupplierName(name);
  const dd=document.getElementById('incSupplierDropdown'); if(dd) dd.classList.add('hidden');
  document.getElementById('incSupplierType')?.focus();
}
function readIncomeForm(){
  const category=document.getElementById('incCategory')?.value||'';
  const subcategory=category==='Rent'?(document.getElementById('incSubcategory')?.value||''):'';
  const supplier=category==='Supplier'?normalizeSupplierName(document.getElementById('incSupplier')?.value||''):'';
  const supplierType=category==='Supplier'?(document.getElementById('incSupplierType')?.value||''):'';
  const extra=category==='Supplier'&&supplierType==='Extra'?(document.getElementById('incExtra')?.value||'').trim():'';
  const remark=(document.getElementById('incRemark')?.value||'').trim();
  const method=document.getElementById('incMethod')?.value||'';
  const account=method==='bank'?(document.getElementById('incBankAccount')?.value||''):'';
  const amount=Number(document.getElementById('incAmount')?.value||0);
  if(!category){ showToast('Select Other Income category'); return null; }
  if(category==='Rent'&&!subcategory){ showToast('Select rent type'); return null; }
  if(category==='Supplier'&&!supplier){ showToast('Enter supplier name'); return null; }
  if(category==='Supplier'&&FIXED_PAYMENT_SUPPLIERS.includes(supplier)){ showToast(supplier+' is a loan entry'); return null; }
  if(category==='Supplier'&&!supplierType){ showToast('Select Promotion Support / Display Rent / Extra'); return null; }
  if(category==='Supplier'&&supplierType==='Extra'&&!extra){ showToast('Enter Extra detail'); return null; }
  if(category==='Other'&&!remark){ showToast('Remark is mandatory for Other'); return null; }
  if(!method){ showToast('Select Cash / Bank'); return null; }
  if(method==='bank'&&!adminDayShiftMode()){ showToast('Bank Other Income is Admin Shift only'); return null; }
  if(method==='bank'&&!['magnetic','network'].includes(account)){ showToast('Select bank account'); return null; }
  if(method==='invoice'&&!(category==='Supplier'&&(supplierType==='Promotion Support'||supplierType==='Display Rent'))){
    showToast('By Invoice is only for Supplier Promotion Support / Display Rent'); return null;
  }
  if(!(amount>0)){ showToast('Enter amount'); return null; }
  return {category,subcategory,supplier,supplierType,extra,remark,method,account,amount:round2(amount)};
}
function reverseIncomeEffects(e){
  if(!e) return;
  if(incomeMethod(e)==='bank'&&['magnetic','network'].includes(e.account))
    CASH[bankKey(e.account)]=round2(bankBal(e.account)-Number(e.amount||0));
  if(incomeMethod(e)==='invoice')
    CASH.expenses=(CASH.expenses||[]).filter(x=>!(x.supplierSupportInvoice&&Number(x.linkedIncomeT)===Number(e.t)));
}
function applyIncomeEffects(e){
  if(incomeMethod(e)==='bank')
    CASH[bankKey(e.account)]=round2(bankBal(e.account)+Number(e.amount||0));
  if(incomeMethod(e)==='invoice'){
    CASH.expenses=[...(CASH.expenses||[]),{
      supplier:e.supplier,amount:Number(e.amount||0),source:'invoice',counterAmount:0,
      group:SUPPLIER_PAYMENTS_GROUP,expenseClass:'DIRECT',category:'Supplier',
      subcategory:e.supplierType,supportType:e.supplierType,supplierSupportInvoice:true,
      linkedIncomeT:e.t,t:Number(e.t)+1,by:e.by||CURRENT_STAFF||'',...(e.adminEntry?{adminEntry:true}:{}),
      ...(e.adminDayShift?{adminDayShift:true}:{}),
      ...(e.shiftStartT?{shift:e.shift,shiftStartT:e.shiftStartT}:{})}];
  }
}
let INCOME_SAVE_BUSY=false;
async function saveIncome(){
  if(adminViewBlocked()) return;
  if(adminOpenPendingBlocked()) return;
  if(INCOME_SAVE_BUSY) return;
  const data=readIncomeForm(); if(!data) return;
  const editing=!!(CASH_EDIT&&CASH_EDIT.kind==='income');
  const editT=editing?CASH_EDIT.t:null;
  INCOME_SAVE_BUSY=true;
  const btn=document.getElementById('incSaveBtn'); if(btn) btn.disabled=true;
  try{
    await loadCash();
    let entry=editing?(CASH.incomes||[]).find(x=>Number(x.t)===Number(editT)):null;
    if(editing&&!entry){ cancelCashEdit(); showToast('Entry not found'); return; }
    if(entry&&cashEditBlocked(entry)) return;
    if(entry) reverseIncomeEffects(entry);
    else { let t=Date.now(); while((CASH.incomes||[]).some(x=>Number(x.t)===t)) t+=2;
      entry={t,...incomeShiftTag()}; CASH.incomes=[...(CASH.incomes||[]),entry]; }
    Object.assign(entry,data);
    if(data.method!=='bank') delete entry.account;
    if(!data.subcategory) delete entry.subcategory;
    if(!data.supplier){ delete entry.supplier; delete entry.supplierType; delete entry.extra; }
    if(!data.remark) delete entry.remark;
    entry.from=incomeTitle(entry);
    markAdminEntry(entry);
    applyIncomeEffects(entry);
    if(data.category==='Supplier') await noteNewSupplier(data.supplier,data.amount,'OTHER INCOME - SUPPLIER');
    if(editing) finishCashEdit(); else clearIncomeForm();
    await saveCash();
    showToast(editing?'✅ Other Income updated':'✅ Other Income saved - '+incomeMethodLabel(entry));
    returnToCloseDay('income');
  }finally{ INCOME_SAVE_BUSY=false; const b=document.getElementById('incSaveBtn'); if(b) b.disabled=false; }
}
function editIncome(t){
  if(adminViewBlocked()) return;
  const e=(CASH.incomes||[]).find(x=>Number(x.t)===Number(t)); if(!e) return;
  if(cashEditBlocked(e)) return;
  if(incomeMethod(e)==='bank'&&!adminDayShiftMode()){ showToast('Bank Other Income is Admin Shift only'); return; }
  beginCashEdit({kind:'income',t:e.t});
  goCashEntry('income','income','incCategory');
  const setVal=(id,v)=>{ const el=document.getElementById(id); if(el) el.value=v==null?'':v; };
  setVal('incCategory',e.category||'Other'); updateIncomeFields();
  setVal('incSubcategory',e.subcategory||'');
  setVal('incSupplier',e.supplier||''); setVal('incSupplierType',e.supplierType||'');
  setVal('incExtra',e.extra||''); setVal('incRemark',e.remark||(e.category? '' : (e.from||'')));
  updateIncomeFields();
  setVal('incMethod',incomeMethod(e)); updateIncomeFields();
  setVal('incBankAccount',e.account||''); setVal('incAmount',e.amount);
  refreshCashEditUI();
}
function deleteIncome(t){
  if(adminViewBlocked()) return;
  const e=(CASH.incomes||[]).find(x=>Number(x.t)===Number(t)); if(!e) return;
  if(cashEditBlocked(e)) return;
  if(incomeMethod(e)==='bank'&&!adminDayShiftMode()){ showToast('Bank Other Income is Admin Shift only'); return; }
  confirmEdit(incomeMethod(e)==='invoice'
    ?'Delete this Other Income? Its linked Supplier Payment will also be deleted.'
    :'Delete this Other Income?',async()=>{
    clearCashEditIf('income',e.t);
    reverseIncomeEffects(e);
    CASH.incomes=(CASH.incomes||[]).filter(x=>Number(x.t)!==Number(e.t));
    await saveCash(); showToast('🗑 Other Income deleted');
  });
}
// Direct supplier support/display By Invoice (Payments blank amount,
// and Payments OTHER INCOME supplier invoice): income + linked
// supplier invoice payment, counter unchanged.
async function saveSupplierInvoiceIncome(supplier,supplierType,amount){
  if(adminViewBlocked()) return;
  let t=Date.now(); while((CASH.incomes||[]).some(x=>Number(x.t)===t)) t+=2;
  const entry={category:'Supplier',supplier,supplierType,method:'invoice',
    amount:round2(amount),t,by:CURRENT_STAFF||'',...incomeShiftTag()};
  entry.from=incomeTitle(entry);
  CASH.incomes=[...(CASH.incomes||[]),entry];
  applyIncomeEffects(entry);
  await noteNewSupplier(supplier,amount,'OTHER INCOME - SUPPLIER');
  await saveCash();
  return entry;
}
async function saveOtherIncomeEntry(data){
  if(adminViewBlocked()) return;
  // Payments OTHER INCOME fixed entry (category already chosen).
  let t=Date.now(); while((CASH.incomes||[]).some(x=>Number(x.t)===t)) t+=2;
  const entry={...data,t,by:CURRENT_STAFF||'',...incomeShiftTag()};
  if(data.method!=='bank') delete entry.account;
  entry.from=incomeTitle(entry);
  CASH.incomes=[...(CASH.incomes||[]),entry];
  applyIncomeEffects(entry);
  if(data.category==='Supplier') await noteNewSupplier(data.supplier,data.amount,'OTHER INCOME - SUPPLIER');
  await saveCash();
  return entry;
}

function refreshAdmStaffOptions(){
  const sel=document.getElementById('admStaff'); if(!sel) return;
  const cur=sel.value;
  sel.innerHTML='<option value="">Select staff member</option>'
    +staffPaymentNames(cur).map(n=>`<option value="${escHtml(n)}">${escHtml(n)}</option>`).join('');
  sel.value=cur;
}
// ADMIN DAY SHIFT expenseClass is AUTO, no dropdown anywhere:
// Supplier category = DIRECT always; every other category =
// INDIRECT (Rent/Staff/Mess/Shop subgroups). This overrides the
// Supplier Master indirect exception for Admin Payments only
// (e.g. TEAM ENVIRO entered as Supplier counts DIRECT here; a
// normal shift payment to it stays indirect as before).
function adminDefaultClass(category,subcategory,supplier){
  if(category==='Supplier') return 'DIRECT';
  if(category==='Rent') return 'INDIRECT:RENT';
  if(category==='Mess') return 'INDIRECT:MESS';
  if(category==='Staff') return 'INDIRECT:SALARY';
  if(category==='Shop') return 'INDIRECT:UTILITY';
  return 'INDIRECT:UTILITY';
}
// Day-edit historical add/edit: category is derived from the
// supplier/category name, same auto rule, no dropdown.
function adminDayEditCategory(supplier){
  const n=normalizeSupplierName(supplier||'');
  if(n===SHOP_CAT) return 'Shop';
  if(n===MESS_CAT) return 'Mess';
  if(n===STAFF_CAT) return 'Staff';
  if(/^RENT\b/i.test(n)) return 'Rent';
  return 'Supplier';
}
function adminAutoClassForSupplier(supplier){
  return adminDefaultClass(adminDayEditCategory(supplier),'',supplier);
}
function ensureAdminLoanCategory(){
  const sel=document.getElementById('admCategory');
  if(sel&&![...sel.options].some(o=>o.value==='Loan')){
    const o=document.createElement('option'); o.value='Loan'; o.textContent='Loan';
    sel.appendChild(o);
  }
}
function updateAdminPayFields(){
  ensureAdminLoanCategory();
  const cat=document.getElementById('admCategory')?.value||'';
  const isLoan=cat==='Loan'
    ||FIXED_PAYMENT_SUPPLIERS.includes(normalizeSupplierName(document.getElementById('admSupplier')?.value||''));
  const subBox=document.getElementById('admSubBox'), sub=document.getElementById('admSubcategory');
  const subs=cat==='Rent'?ADMIN_RENT_SUBS:cat==='Staff'?ADMIN_STAFF_SUBS:[];
  if(subBox) subBox.classList.toggle('hidden',!subs.length);
  if(subs.length) setSelectOptions(sub,subs,'Select sub category');
  const supBox=document.getElementById('admSupplierBox');
  if(supBox) supBox.classList.toggle('hidden',!['Supplier','Loan'].includes(cat));
  const supInput=document.getElementById('admSupplier');
  if(supInput) supInput.placeholder=cat==='Loan'?'Search loan':'Supplier name';
  const supLabel=supBox?supBox.querySelector('label'):null;
  if(supLabel) supLabel.textContent=cat==='Loan'?'LOAN (mandatory) - search "loan"':'SUPPLIER (mandatory)';
  // Loan entries use the same loan popups as staff Payments:
  // Paid By / bank / split / remark do not apply.
  ['admRemark','admMethod'].forEach(id=>{ const el=document.getElementById(id);
    if(el) el.style.display=isLoan?'none':''; });
  const methodEl=document.getElementById('admMethod');
  const methodLabel=methodEl?methodEl.previousElementSibling:null;
  if(methodLabel&&methodLabel.tagName==='LABEL') methodLabel.style.display=isLoan?'none':'';
  const staffBox=document.getElementById('admStaffBox');
  if(staffBox){
    const wasHidden=staffBox.classList.contains('hidden');
    staffBox.classList.toggle('hidden',cat!=='Staff');
    if(cat==='Staff'){ refreshAdmStaffOptions(); if(wasHidden) loadStaffConfig().then(refreshAdmStaffOptions).catch(()=>{}); }
  }
  const payBox=document.getElementById('admPayTypeBox');
  if(payBox) payBox.classList.toggle('hidden',!['Shop','Mess','Staff'].includes(cat));
  const admMethod=document.getElementById('admMethod')?.value||'';
  const bankBox=document.getElementById('admBankBox');
  if(bankBox) bankBox.classList.toggle('hidden',isLoan||!['bank','split'].includes(admMethod));
  const splitBox=document.getElementById('admSplitBox');
  if(splitBox) splitBox.classList.toggle('hidden',isLoan||admMethod!=='split');
  const availEl=document.getElementById('admAvailableLine');
  if(availEl){
    const editing=(CASH_EDIT&&['adminPayCash','adminPayBank'].includes(CASH_EDIT.kind))?cashEditEntry():null;
    availEl.textContent='Available cash: AED '+fmt(availableClosingCash(editing));
  }
  const splitLine=document.getElementById('admSplitLine');
  if(splitLine&&admMethod==='split'){
    const total=Number(document.getElementById('admAmount')?.value||0);
    const c=Number(document.getElementById('admCashAmount')?.value||0);
    const b=Number(document.getElementById('admBankAmount')?.value||0);
    splitLine.textContent='Cash AED '+fmt(c)+' + Bank AED '+fmt(b)+' = AED '+fmt(c+b)
      +(total>0?(Math.abs(c+b-total)<0.005?' ✓ equals total AED '+fmt(total):' - must equal total AED '+fmt(total)):'');
  }
  const clsLine=document.getElementById('admClassLine');
  if(clsLine) clsLine.textContent=isLoan
    ?'LOAN - ADMIN DAY SHIFT (not Shift 1/2 tally, counted once in Day Close)'
    :cat?'DIRECT / INDIRECT: '+adminDefaultClass(cat,sub?.value||'',document.getElementById('admSupplier')?.value||'')+' (auto by category)'
    :'DIRECT / INDIRECT: auto by category (Supplier = DIRECT, all other categories = INDIRECT)';
  const availLine=document.getElementById('admAvailableLine');
  if(availLine&&isLoan) availLine.textContent='';
}
function clearAdminPayForm(){
  ['admCategory','admSubcategory','admSupplier','admStaff','admRemark','admMethod','admBankAccount','admAmount','admCashAmount','admBankAmount']
    .forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
  const pay=document.getElementById('admPayType'); if(pay) pay.value='SHOP BILL';
  const dd=document.getElementById('admSupplierDropdown'); if(dd) dd.classList.add('hidden');
  updateAdminPayFields();
}
function adminSupplierInput(){
  // Admin Shift search: direct + admin-only suppliers, and the
  // four loans exactly like staff Payments (search "loan").
  supplierPickerHtml('admSupplier','admSupplierDropdown','pickAdminSupplier',
    {forAdmin:true,includeLoans:true});
  updateAdminPayFields();
}
function pickAdminSupplier(name){
  const clean=normalizeSupplierName(name);
  const el=document.getElementById('admSupplier'); if(el) el.value=clean;
  const dd=document.getElementById('admSupplierDropdown'); if(dd) dd.classList.add('hidden');
  if(FIXED_PAYMENT_SUPPLIERS.includes(clean)){
    const cat=document.getElementById('admCategory'); if(cat) cat.value='Loan';
  }
  updateAdminPayFields();
  document.getElementById('admAmount')?.focus();
}
function readAdminPayForm(){
  const category=document.getElementById('admCategory')?.value||'';
  const subcategory=['Rent','Staff'].includes(category)?(document.getElementById('admSubcategory')?.value||''):'';
  const supplier=category==='Supplier'?normalizeSupplierName(document.getElementById('admSupplier')?.value||''):'';
  const staffName=category==='Staff'?(document.getElementById('admStaff')?.value||'').trim():'';
  const payType=['Shop','Mess','Staff'].includes(category)?(document.getElementById('admPayType')?.value||'SHOP BILL'):'';
  const remark=(document.getElementById('admRemark')?.value||'').trim();
  const method=document.getElementById('admMethod')?.value||'';
  const account=['bank','split'].includes(method)?(document.getElementById('admBankAccount')?.value||''):'';
  const expenseClass=adminDefaultClass(category,subcategory,supplier); // auto, no dropdown
  const amount=Number(document.getElementById('admAmount')?.value||0);
  if(!category){ showToast('Select Admin Payment category'); return null; }
  if(['Rent','Staff'].includes(category)&&!subcategory){ showToast('Select sub category'); return null; }
  if(category==='Supplier'&&!supplier){ showToast('Enter supplier name'); return null; }
  if(category==='Supplier'&&FIXED_PAYMENT_SUPPLIERS.includes(supplier)){ showToast(supplier+' is a loan entry'); return null; }
  if(category==='Staff'&&!staffName){ showToast('Select staff member'); return null; }
  if(payType==='CASH PAY'&&!remark){ showToast('Remark is mandatory for CASH PAY'); return null; }
  if(!method){ showToast('Select Cash / Bank / Cash + Bank Split'); return null; }
  const cashAmount=method==='split'?Number(document.getElementById('admCashAmount')?.value||0):undefined;
  const bankAmount=method==='split'?Number(document.getElementById('admBankAmount')?.value||0):undefined;
  const v=validateAdminPaymentSplit({amount,source:method,cashAmount,bankAmount,bankChannel:account});
  if(!v.ok){ showToast(v.error); return null; }
  return {category,subcategory,supplier,staffName,payType,remark,method,account:v.bankChannel,
    expenseClass,amount:v.amount,cashAmount:v.cashAmount,bankAmount:v.bankAmount,bankChannel:v.bankChannel};
}
function adminSupplierField(data){
  if(data.category==='Supplier') return data.supplier;
  if(data.category==='Rent') return 'RENT - '+String(data.subcategory||'').toUpperCase();
  if(data.category==='Shop') return SHOP_CAT;
  if(data.category==='Mess') return MESS_CAT;
  if(data.category==='Staff') return STAFF_CAT;
  return data.category;
}
function adminGroupField(data){
  if(data.category==='Shop'||data.category==='Rent') return SHOP_CAT;
  if(data.category==='Mess') return MESS_CAT;
  if(data.category==='Staff') return STAFF_CAT;
  return 'CASH PURCHASES';
}
let ADMIN_PAY_BUSY=false;
async function saveAdminPayment(){
  if(ADMIN_PAY_BUSY) return;
  if(!isAdminLike()){ showToast('ADMIN PAYMENTS is admin only'); return; }
  if(adminViewBlocked()) return;
  if(ADMIN_OPEN_FORM&&!ADMIN_WORK){ showToast('Cancel OPEN first - Admin Payments are ADMIN DAY SHIFT'); return; }
  // Loan in Admin Shift Payments: same four entries, popups,
  // partials, methods, records and notifications as staff shift
  // Payments, attributed to the admin day shift (loanShiftTag).
  const admCat=document.getElementById('admCategory')?.value||'';
  const admSupplier=normalizeSupplierName(document.getElementById('admSupplier')?.value||'');
  if(admCat==='Loan'||FIXED_PAYMENT_SUPPLIERS.includes(admSupplier)){
    if(CASH_EDIT&&['adminPayCash','adminPayBank'].includes(CASH_EDIT.kind)){
      showToast('Cannot change an Admin Payment to a loan - CANCEL EDIT first'); return;
    }
    if(!FIXED_PAYMENT_SUPPLIERS.includes(admSupplier)){
      showToast('Search "loan" and select Get Cash Loan / Repay Cash Loan / Give Loan / Give Back Loan');
      document.getElementById('admSupplier')?.focus(); return;
    }
    const amt=Number(document.getElementById('admAmount')?.value||0);
    if(!(amt>0)){ showToast('Enter amount'); document.getElementById('admAmount')?.focus(); return; }
    if(admSupplier==='Get Cash Loan') openGetCashLoanPopup(amt);
    else if(admSupplier==='Repay Cash Loan') openRepayCashLoanPopup(amt);
    else if(admSupplier==='Give Loan') openGiveLoanPopup(amt);
    else openGiveBackLoanPopup(amt);
    return;
  }
  const data=readAdminPayForm(); if(!data) return;
  if(data.category==='Staff'&&data.subcategory==='Salary'&&!isAdminLike()){ showToast('Salary is admin only'); return; }
  const editKind=CASH_EDIT&&['adminPayCash','adminPayBank'].includes(CASH_EDIT.kind)?CASH_EDIT.kind:null;
  const editT=editKind?CASH_EDIT.t:null;
  ADMIN_PAY_BUSY=true;
  const btn=document.getElementById('admSaveBtn'); if(btn) btn.disabled=true;
  try{
    await loadCash();
    let oldCash=editKind==='adminPayCash'?(CASH.expenses||[]).find(x=>Number(x.t)===Number(editT)):null;
    let oldBank=editKind==='adminPayBank'?(CASH.bankPayments||[]).find(x=>Number(x.t)===Number(editT)):null;
    if(editKind&&!oldCash&&!oldBank){ cancelCashEdit(); showToast('Entry not found'); return; }
    const oldEntry=oldCash||oldBank;
    // Admin Day Shift validation against live figures: cash part limited to
    // available closing cash (old cash part restored on edit), bank
    // part limited to selected bank balance (old bank part restored).
    const bankAvailable=data.bankAmount>0
      ?bankBal(data.bankChannel)+(oldEntry&&adminBankChannel(oldEntry)===data.bankChannel?adminBankAmt(oldEntry):0):null;
    const v=validateAdminPaymentSplit({amount:data.amount,source:data.method,
      cashAmount:data.cashAmount,bankAmount:data.bankAmount,bankChannel:data.bankChannel,
      availableCash:availableClosingCash(oldEntry),bankBalance:bankAvailable});
    if(!v.ok){ showToast(v.error); return; }
    const entryT=oldEntry?oldEntry.t:Date.now();
    // Reverse old exactly first: counter (old counter-source only),
    // bank part to its channel, remove from its list.
    if(oldCash){ CASH.counter=round2(Number(CASH.counter||0)-expCounterAmt(oldCash));
      const oc=adminBankChannel(oldCash);
      if(adminBankAmt(oldCash)>0&&oc) CASH[bankKey(oc)]=round2(bankBal(oc)+adminBankAmt(oldCash));
      CASH.expenses=(CASH.expenses||[]).filter(x=>x!==oldCash); }
    if(oldBank){ CASH[bankKey(oldBank.account)]=round2(bankBal(oldBank.account)+Number(oldBank.amount||0));
      CASH.bankPayments=(CASH.bankPayments||[]).filter(x=>x!==oldBank); }
    // One Admin Day Shift record in expenses[] for cash / bank / split (no shift/shiftStartT tag).
    const entry={adminPayment:true,noShiftAdminPayment:true,dayCloseExpense:true,adminDayShift:true,
      source:v.source,method:v.source,cashAmount:v.cashAmount,bankAmount:v.bankAmount,
      ...(v.bankAmount>0?{bankChannel:v.bankChannel,account:v.bankChannel}:{}),
      category:data.category,subcategory:data.subcategory||undefined,
      supplier:adminSupplierField(data),expenseClass:data.expenseClass,
      amount:v.amount,counterAmount:0,group:adminGroupField(data),
      t:entryT,by:CURRENT_STAFF||'',adminEntry:true};
    if(data.staffName) entry.staffName=data.staffName;
    if(data.payType) entry.payType=data.payType;
    if(data.remark) entry.remark=data.remark;
    if(v.bankAmount>0) CASH[bankKey(v.bankChannel)]=round2(bankBal(v.bankChannel)-v.bankAmount);
    CASH.expenses=[...(CASH.expenses||[]),entry];
    if(data.category==='Supplier') await noteNewSupplier(data.supplier,data.amount,adminGroupField(data));
    if(editKind) finishCashEdit(); else clearAdminPayForm();
    await saveCash();
    showToast((editKind?'✅ Admin Payment updated (ADMIN DAY SHIFT) - ':'✅ Admin Payment saved (ADMIN DAY SHIFT) - ')+adminPaymentSourceLabel(entry));
    returnToCloseDay('adminpay');
  }finally{ ADMIN_PAY_BUSY=false; const b=document.getElementById('admSaveBtn'); if(b) b.disabled=false; }
}
function fillAdminPayForm(e,method){
  const setVal=(id,v)=>{ const el=document.getElementById(id); if(el) el.value=v==null?'':v; };
  setVal('admCategory',adminCategoryOf(e)); updateAdminPayFields();
  setVal('admSubcategory',adminSubcategoryOf(e));
  setVal('admSupplier',adminCategoryOf(e)==='Supplier'?(e.supplier||e.name||''):'');
  refreshAdmStaffOptions(); setVal('admStaff',e.staffName||'');
  setVal('admPayType',e.payType||'SHOP BILL'); setVal('admRemark',e.remark||'');
  setVal('admMethod',adminSourceOf(e)); updateAdminPayFields();
  setVal('admBankAccount',adminBankChannel(e));
  setVal('admCashAmount',adminCashAmt(e)); setVal('admBankAmount',adminBankAmt(e));
  updateAdminPayFields();
  updateAdminPayFields(); // auto class line follows the filled category
  setVal('admAmount',e.amount);
  loadStaffConfig().then(()=>{ const cur=document.getElementById('admStaff')?.value||''; refreshAdmStaffOptions();
    const sel=document.getElementById('admStaff'); if(sel) sel.value=cur||e.staffName||''; }).catch(()=>{});
}
function editAdminPaymentCash(idx){
  if(adminViewBlocked()) return;
  if(!isAdminLike()){ showToast('ADMIN PAYMENTS is admin only'); return; }
  const e=(CASH.expenses||[])[idx]; if(!e||!isAdminPaymentExpense(e)) return;
  beginCashEdit({kind:'adminPayCash',idx,t:e.t});
  goCashEntry('main',null,'admCategory');
  fillAdminPayForm(e,adminSourceOf(e));
  refreshCashEditUI();
}
function editAdminPaymentBank(t){
  if(adminViewBlocked()) return;
  if(!isAdminLike()){ showToast('ADMIN PAYMENTS is admin only'); return; }
  const e=(CASH.bankPayments||[]).find(x=>Number(x.t)===Number(t)); if(!e||!e.adminPayment) return;
  beginCashEdit({kind:'adminPayBank',t:e.t});
  goCashEntry('main',null,'admCategory');
  fillAdminPayForm(e,adminSourceOf(e));
  refreshCashEditUI();
}
function deleteAdminPaymentCash(idx){
  if(adminViewBlocked()) return;
  if(!isAdminLike()){ showToast('ADMIN PAYMENTS is admin only'); return; }
  const e=(CASH.expenses||[])[idx]; if(!e||!isAdminPaymentExpense(e)) return;
  confirmEdit('Delete this Admin Payment? Cash / bank parts will be restored exactly.',async()=>{
    clearCashEditIf('adminPayCash',e.t);
    CASH.counter=round2(Number(CASH.counter||0)-expCounterAmt(e));
    const ch=adminBankChannel(e);
    if(adminBankAmt(e)>0&&ch) CASH[bankKey(ch)]=round2(bankBal(ch)+adminBankAmt(e));
    CASH.expenses=(CASH.expenses||[]).filter(x=>x!==e);
    await saveCash(); showToast('🗑 Admin Payment deleted - restored exactly');
  });
}
function deleteAdminPaymentBank(t){
  if(adminViewBlocked()) return;
  if(!isAdminLike()){ showToast('ADMIN PAYMENTS is admin only'); return; }
  const e=(CASH.bankPayments||[]).find(x=>Number(x.t)===Number(t)); if(!e||!e.adminPayment) return;
  confirmEdit('Delete this Admin Payment? Bank balance will be restored.',async()=>{
    clearCashEditIf('adminPayBank',e.t);
    CASH[bankKey(e.account)]=round2(bankBal(e.account)+Number(e.amount||0));
    CASH.bankPayments=(CASH.bankPayments||[]).filter(x=>x!==e);
    await saveCash(); showToast('🗑 Admin Payment deleted - bank restored');
  });
}

// ===== BANK TO SHOP (CASH): selected account, may go minus =====
// z164 destinations: new/edited bank cash goes to a live shift or
// MAIN / DAY CLOSE CASH (see bankMainTarget), never a closed shift.
// The old closed Shift 1 correction confirm/cascade
// is removed: an entry belonging to a closed shift cannot be edited
// or deleted here, and nothing is silently retargeted. Existing
// entries still display in history/report exactly as before.
let BANK_MAIN_BUSY=false;
async function bankToMain(){
  if(adminViewBlocked()) return;
  if(BANK_MAIN_BUSY) return;
  const editing=!!(CASH_EDIT&&CASH_EDIT.kind==='bankMain');
  const editT=editing?CASH_EDIT.t:null;
  const entryNow=editing?cashEditEntry():null;
  if(editing&&entryNow&&bankMainEntryClosed(entryNow)){ showToast(bankMainClosedEntryMsg(entryNow)); return; }
  const rawTarget=document.getElementById('bankMainShift')?.value??'';
  const pre=bankMainTarget(rawTarget,entryNow);
  if(pre.error){ showToast(pre.error); return; }
  const amt=Number(document.getElementById('bankMainAmt')?.value||0);
  const account=document.getElementById('bankMainAccount')?.value||'';
  if(!(amt>0)){ showToast('Enter amount'); return; }
  if(!['magnetic','network'].includes(account)){ showToast('Select bank account - Magnetic (RAK Bank) / Network (Mashreq)'); return; }
  BANK_MAIN_BUSY=true;
  try{
    await loadCash();
    if(!CASH.dayOpen){ showToast('Open the day first'); return; }
    // Re-validate against fresh data with the target the user saw:
    // if that shift has since closed (or a shift has gone live), block
    // with a message instead of moving the cash somewhere else.
    let entry=editing?(CASH.bankMainEntries||[]).find(x=>Number(x.t)===Number(editT)):null;
    if(editing&&!entry){ cancelCashEdit(); showToast('Entry not found'); return; }
    if(entry&&cashEditBlocked(entry)) return;
    if(entry&&bankMainEntryClosed(entry)){ showToast(bankMainClosedEntryMsg(entry)); renderCash(); return; }
    const target=bankMainTarget(rawTarget,entry);
    if(target.error){ showToast(target.error); renderCash(); return; }
    if(entry){
      const oldAmt=Number(entry.amount||0);
      reverseBankMainEntry(entry); // exact restore, incl. old total split
      CASH.bankToMain=round2(Number(CASH.bankToMain||0)+(amt-oldAmt));
      entry.amount=amt; entry.account=account;
      delete entry.deductMag; delete entry.deductNet; delete entry.deductLegacy;
      if(target.adminDay){
        delete entry.shift; delete entry.shiftStartT; delete entry.adminShiftBank;
        entry.adminDayShift=true; entry.dayCloseBank=true;
      }else{
        entry.shift=target.shift; entry.shiftStartT=target.rec.t; entry.adminShiftBank=true;
        delete entry.adminDayShift; delete entry.dayCloseBank;
      }
      markAdminEntry(entry);
      CASH[bankKey(account)]=round2(bankBal(account)-amt); // may go minus
      finishCashEdit();
      await saveCash();
      showToast('✅ Bank to Shop updated - '+bankLabel(account)+' • '
        +(target.adminDay?'MAIN / DAY CLOSE CASH':bankMainShiftName(target.shift,target.rec)+' (live shift)'));
      returnToCloseDay('bankmain');
      return;
    }
    entry=target.adminDay
      ?{amount:amt,account,adminDayShift:true,dayCloseBank:true,t:Date.now(),by:CURRENT_STAFF||'',adminEntry:true}
      :{amount:amt,account,shift:target.shift,shiftStartT:target.rec.t,t:Date.now(),by:CURRENT_STAFF||'',adminShiftBank:true,...(isAdminLike()?{adminEntry:true}:{})};
    CASH[bankKey(account)]=round2(bankBal(account)-amt); // may go minus
    CASH.bankToMain=round2(Number(CASH.bankToMain||0)+amt);
    CASH.bankMainEntries=[...(CASH.bankMainEntries||[]),entry];
    const amtEl=document.getElementById('bankMainAmt'); if(amtEl) amtEl.value='';
    const accEl=document.getElementById('bankMainAccount'); if(accEl) accEl.value='';
    const sel=document.getElementById('bankMainShift'); if(sel) delete sel.dataset.touched;
    await saveCash();
    showToast(target.adminDay
      ?'✅ Bank cash AED '+fmt(amt)+' from '+bankLabel(account)+' added to MAIN / DAY CLOSE CASH (not a shift)'
      :'✅ Bank cash AED '+fmt(amt)+' from '+bankLabel(account)+' added to '+bankMainShiftName(target.shift,target.rec)+' (live shift)');
    returnToCloseDay('bankmain');
  }finally{ BANK_MAIN_BUSY=false; }
}
function editBankMain(t){
  if(adminViewBlocked()) return;
  if(adminOpenPendingBlocked()) return;
  const e=(CASH.bankMainEntries||[]).find(x=>Number(x.t)===Number(t)); if(!e) return;
  if(cashEditBlocked(e)) return;
  if(bankMainEntryClosed(e)){ showToast(bankMainClosedEntryMsg(e)); return; }
  const ctx=adminShiftContext();
  if(ctx&&e.adminDayShift){
    showToast('This is a MAIN / DAY CLOSE CASH Bank to Shop entry. Edit it in ADMIN SHIFT, not in '
      +bankMainShiftName(ctx.shift,ctx.rec)+'.'); return;
  }
  if(ctx&&!bankMainEntryIsAdminDay(e)){
    const erec=bankMainEntryRec(e);
    if(!erec||Number(erec.t)!==Number(ctx.rec?ctx.rec.t:0)){
      showToast('This Bank to Shop entry is not for selected '
        +bankMainShiftName(ctx.shift,ctx.rec)+'. It will not be moved to this shift.'); return;
    }
  }
  if(!ctx&&e.adminDayShift&&!isAdminLike()){
    showToast('This is a MAIN / DAY CLOSE CASH Bank to Shop entry. Only Admin can edit or delete it.'); return;
  }
  beginCashEdit({kind:'bankMain',t:e.t});
  goCashEntry('bank','bankmain','bankMainAmt');
  renderBankMainShiftOptions();
  const sel=document.getElementById('bankMainShift');
  if(sel){
    // Show the entry's current destination; never default a closed or
    // MAIN / DAY CLOSE CASH entry onto a live shift silently. A legacy
    // untagged entry edited by staff keeps the live shift shown.
    if(bankMainEntryIsAdminDay(e)&&isAdminLike()) sel.value='dayclose';
    else if(!bankMainEntryIsAdminDay(e)) sel.value=String(Number(e.shift)||'');
    sel.dataset.touched='1';
  }
  const acc=document.getElementById('bankMainAccount');
  if(acc) acc.value=['magnetic','network'].includes(e.account)?e.account
    :(Number(e.deductNet||0)>Number(e.deductMag||0)?'network':'magnetic');
  document.getElementById('bankMainAmt').value=e.amount;
  refreshCashEditUI();
  applyAdminModeLock();
}
function deleteBankMain(t){
  if(adminViewBlocked()) return;
  if(adminOpenPendingBlocked()) return;
  const e=(CASH.bankMainEntries||[]).find(x=>Number(x.t)===Number(t)); if(!e) return;
  if(cashEditBlocked(e)) return;
  if(bankMainEntryClosed(e)){ showToast(bankMainClosedEntryMsg(e)); return; }
  const ctx=adminShiftContext();
  if(ctx&&e.adminDayShift){
    showToast('This is a MAIN / DAY CLOSE CASH Bank to Shop entry. Delete it in ADMIN SHIFT, not in '
      +bankMainShiftName(ctx.shift,ctx.rec)+'.'); return;
  }
  if(ctx&&!bankMainEntryIsAdminDay(e)){
    const erec=bankMainEntryRec(e);
    if(!erec||Number(erec.t)!==Number(ctx.rec?ctx.rec.t:0)){
      showToast('This Bank to Shop entry is not for selected '
        +bankMainShiftName(ctx.shift,ctx.rec)+'. It will not be deleted from this shift.'); return;
    }
  }
  if(!ctx&&e.adminDayShift&&!isAdminLike()){
    showToast('This is a MAIN / DAY CLOSE CASH Bank to Shop entry. Only Admin can edit or delete it.'); return;
  }
  confirmEdit('Delete this Bank to Shop entry? Bank balance will be restored exactly.',async()=>{
    // Re-check at confirm time: the shift may have closed meanwhile.
    if(bankMainEntryClosed(e)){ showToast(bankMainClosedEntryMsg(e)); renderCash(); return; }
    clearCashEditIf('bankMain',e.t);
    reverseBankMainEntry(e);
    CASH.bankToMain=round2(Number(CASH.bankToMain||0)-Number(e.amount||0));
    CASH.bankMainEntries=(CASH.bankMainEntries||[]).filter(x=>x!==e);
    await saveCash(); showToast('🗑 Bank to Shop deleted - bank restored');
  });
}

function deleteCounterAdd(t){ const e=(CASH.counterAdds||[]).find(x=>x.t===t); if(!e) return;
  if(cashEditBlocked(e)) return;
  confirmEdit('Delete old Shift 2 cash entry?',async()=>{ clearCashEditIf('counterAdd',t); CASH.counterAdds=(CASH.counterAdds||[]).filter(x=>x.t!==t); await saveCash(); showToast('🗑 Entry deleted'); }); }
function toggleCcChangeEdit(){
  if(ADMIN_VIEW){ showToast('VIEW ONLY - counter change cannot be edited'); return; }
  const el=document.getElementById('ccChange'); if(!el) return;
  el.readOnly=!el.readOnly;
  el.classList.toggle('opacity-70',el.readOnly);
  if(!el.readOnly){ el.focus(); el.select(); }
  renderCash();
}
// Opening edit shared by closed-shift edit and admin-work close:
// name/change/given in the same window, counterAdd kept in step,
// first-started shift opening petty follows the given-cash delta.
function applyShiftOpening(orec,openName,openChange,openGiven){
  if(!orec) return;
  const oldGiven=Number(orec.givenCash||0);
  const firstStarted=isFirstStartedRec(orec);
  orec.name=openName; orec.counterChange=openChange; orec.givenCash=openGiven;
  if(firstStarted){ orec.cashierReceivedOpening=openGiven;
    if(orec.forwardedOpeningPetty==null){
      const od=openingDiffInfo(todayShiftStarts(),true);
      if(od) orec.forwardedOpeningPetty=od.forwarded;
    } }
  if(orec.prevCloseTotal!=null) orec.startDiff=Math.round((openGiven+openChange-Number(orec.prevCloseTotal))*100)/100;
  const add=(CASH.counterAdds||[]).find(e=>e.shiftStartT!=null&&Number(e.shiftStartT)===Number(orec.t))
    ||(CASH.counterAdds||[]).find(e=>Number(e.t)===Number(orec.t));
  if(add){ add.amount=openGiven; add.shift=Number(orec.shift); add.shiftStartT=orec.t; markAdminEntry(add); }
  else if(!firstStarted&&openGiven>0) CASH.counterAdds=[...(CASH.counterAdds||[]),
    {amount:openGiven,shift:Number(orec.shift),shiftStartT:orec.t,by:CURRENT_STAFF||openName,t:orec.t,...(isAdminLike()?{adminEntry:true}:{})}];
  if(firstStarted){ CASH.petty=(CASH.petty||0)+(openGiven-oldGiven); CASH.openingChange=openChange; }
}
// Carryforward from a Shift 1 close: closing main cash (petty for
// Shift 2) + counter change carry forward OUT, against Shift 2
// opening given cash + counter change carry forward IN. The change
// that came in at Shift 1 start is kept separate and goes out as
// carry forward; it is never less-ed in any tally.
function carryGateInfo(form){
  const rec2=shiftStartRec(2); if(!rec2) return null;
  const newChange=round2(Number(form.change||0));
  const newGiven=round2(Number(form.cash||0));
  const oldChange=round2(Number(rec2.counterChange||0));
  const oldGiven=round2(Number(rec2.givenCash||0));
  const diff=round2((newChange+newGiven)-(oldChange+oldGiven));
  return {rec2,oldChange,oldGiven,newChange,newGiven,diff,mismatch:Math.abs(diff)>=0.005};
}
let ADMIN_CLOSE_BUSY=false;
async function applyAdminWorkClose(updateShift2,form,opening){
  if(ADMIN_CLOSE_BUSY) return;
  const aw=ADMIN_WORK; if(!aw) return;
  ADMIN_CLOSE_BUSY=true;
  try{
    const rec=todayShiftStarts().find(r=>Number(r.t)===Number(aw.startT))||null;
    if(!rec){ ADMIN_WORK=null; showToast('Shift '+aw.shift+' not found'); renderCash(); return; }
    if(opening) applyShiftOpening(rec,opening.name,opening.change,opening.given);
    const cash=Number(form.cash||0), cardMag=Number(form.cardMag||0),
      cardNet=Number(form.cardNet||0), card=cardMag+cardNet, sys=Number(form.system||0);
    const counterChange=Number(form.change);
    let d=aw.wasClosed?shiftCloseRec(rec):null;
    const ctx=d?ctxForClose(d,Math.max(0,dayShifts().findIndex(x=>x.t===d.t)),CASH.dayStartT||0)
      :ctxForRec(rec,null);
    const calc=shiftCalc(ctx);
    // Editing/closing always writes main-cash-only semantics now.
    const tally=shiftTally({cash,counterChange,card,payments:calc.payments,tempCredit:calc.tempCredit,
      cashToCounter:calc.cashToCounter,tempLoan:calc.tempLoan,system:sys});
    const total=tally.total, diff=tally.diff;
    const status=Math.abs(diff)<0.005?'✅ MATCHED':diff<0?'🔴 SHORT '+fmt(-diff):'🟡 EXCESS '+fmt(diff);
    const closedBy=(CURRENT_STAFF||'Admin')+' (admin)';
    if(d){
      d.cash=cash; d.cardMag=cardMag; d.cardNet=cardNet; d.card=card; d.system=sys;
      d.counterChange=counterChange;
      Object.assign(d,mainCashFields(cash,counterChange,tally));
      d.paymentsRow=calc.payments; d.tempCredit=calc.tempCredit;
      d.cashToCounterRow=calc.cashToCounter; d.tempLoanRow=calc.tempLoan;
      d.toPetty=calc.addback; d.cashGiven=calc.given;
      d.paymentDetails=paymentDetailsForCtx(ctx);
      d.tempCreditDetails=tempCreditDetailsForCtx(ctx);
      d.total=total; d.diff=diff; d.status=status;
      d.shiftName=rec.name; d.cashier=rec.name;
      d.closedBy=closedBy; d.adminEntry=true; d.by=CURRENT_STAFF||'';
    }else{
      const now=Date.now();
      d={cash,card,cardMag,cardNet,toPetty:calc.addback,cashGiven:calc.given,
        paymentsRow:calc.payments,tempCredit:calc.tempCredit,
        cashToCounterRow:calc.cashToCounter,tempLoanRow:calc.tempLoan,
        paymentDetails:paymentDetailsForCtx(ctx),tempCreditDetails:tempCreditDetailsForCtx(ctx),
        counterChange,...mainCashFields(cash,counterChange,tally),system:sys,total,diff,status,t:now,
        shift:Number(rec.shift),shiftName:rec.name,cashier:rec.name,shiftStartT:rec.t,
        closedBy,adminEntry:true,by:CURRENT_STAFF||''};
      CASH.counterCloses=[...(CASH.counterCloses||[]),d];
    }
    delete rec.adminWork;
    delete rec.paused; delete rec.pausedT; delete rec.pausedBy;
    CASH.lastCounterCloseT=Math.max(Number(CASH.lastCounterCloseT||0),Number(d.t||0));
    // Carryforward gate result (Shift 1 only; Shift 2 carry to next day
    // is the day-close physical cash + finalChange, no opening to move).
    let gateNote='';
    if(Number(rec.shift)===1){
      const info=carryGateInfo(form);
      if(info&&updateShift2){
        const rec2=info.rec2;
        rec2.counterChange=info.newChange; rec2.givenCash=info.newGiven;
        rec2.prevCloseTotal=round2(info.newChange+info.newGiven);
        rec2.prevMainCash=info.newGiven; rec2.startDiff=0;
        const starts=todayShiftStarts();
        if(starts.length&&starts[starts.length-1].t===rec2.t) CASH.openingChange=info.newChange;
        const adds=(CASH.counterAdds||[]).filter(e=>(e.shiftStartT!=null&&Number(e.shiftStartT)===Number(rec2.t))
          ||(Number(e.t)===Number(rec2.t)&&Number(e.shift)===2));
        const add=adds.length?adds[adds.length-1]:null;
        if(add){ add.amount=info.newGiven; add.shift=2; add.shiftStartT=rec2.t; markAdminEntry(add); }
        else if(info.newGiven>0) CASH.counterAdds=[...(CASH.counterAdds||[]),
          {amount:info.newGiven,shift:2,shiftStartT:rec2.t,by:CURRENT_STAFF||'',adminEntry:true,t:rec2.t}];
        delete CASH.carryMismatch;
        gateNote=info.mismatch?' • Shift 2 opening updated':'';
      }else if(info&&!updateShift2){
        CASH.carryMismatch={fromShift:1,toShift:2,oldChange:info.oldChange,oldGiven:info.oldGiven,
          newChange:info.newChange,newGiven:info.newGiven,diff:info.diff,t:Date.now()};
        gateNote=' • ⚠️ Shift 2 opening NOT updated - carryforward mismatch pending';
      }else{
        delete CASH.carryMismatch;
      }
    }
    ADMIN_WORK=null; EDIT_SHIFT_T=null;
    clearCcDraft(true); // closed/updated: draft is now saved, never kept
    const cc=document.getElementById('closeCounterCard');
    if(cc){ delete cc.dataset.editFor; delete cc.dataset.prefilledFor; delete cc.dataset.adminWorkFor; }
    await saveCash();
    await upsertShiftCloseNotification({id:notifId('sc'),t:Date.now(),type:'shift-close',
      shift:Number(rec.shift),shiftStartT:rec.t,businessDate:businessDateStr(),
      cashier:rec.name,closedBy,adminEntry:true,
      closing:cash,mainCash:cash,closingMainCash:cash,mainCashSeparate:true,mainCashOnly:true,drawerChangeMinus:false,
      counterChange,counterChangeIn:rec.counterChange!=null?Number(rec.counterChange):counterChange,
      counterChangeCarryForward:counterChange,mainCashForNextShift:cash,
      totalCash:tally.totalCash,expectedMainCash:tally.expectedMainCash,
      card,cardMag,cardNet,system:sys,total,diff,closeStatus:status,
      ...pendingLoansSnapshot(),by:CURRENT_STAFF||'',status:'NEW'});
    showToast('✅ Shift '+rec.shift+' closed (admin work) - '+status+' • Cashier: '+rec.name+gateNote);
  }finally{ ADMIN_CLOSE_BUSY=false; }
}
async function closeAdminWorkShift(){
  const aw=ADMIN_WORK; if(!aw) return;
  const form={cash:document.getElementById('ccCash')?.value||'',
    cardMag:document.getElementById('ccCardMag')?.value||'',
    cardNet:document.getElementById('ccCardNet')?.value||'',
    system:document.getElementById('ccSystem')?.value||'',
    change:document.getElementById('ccChange')?.value||''};
  let opening=null;
  { // opening group is shown in every ADMIN WORKING mode
    const openName=(document.getElementById('ccOpenName')?.value||'').trim();
    const openChangeEl=document.getElementById('ccOpenChange'), openGivenEl=document.getElementById('ccOpenGiven');
    if(!openName){ showToast('Enter opening name'); return; }
    if(!openChangeEl||openChangeEl.value.trim()===''||Number(openChangeEl.value)<0){ showToast('Enter opening counter change'); return; }
    if(!openGivenEl||openGivenEl.value.trim()===''||Number(openGivenEl.value)<0){ showToast('Enter opening given cash'); return; }
    opening={name:openName,change:Number(openChangeEl.value),given:Number(openGivenEl.value)};
  }
  if(String(form.change).trim()===''||Number(form.change)<0){ showToast('Enter counter change'); return; }
  if(!(Number(form.system||0)>0)){ showToast('Enter system sale'); return; }
  await loadCash();
  const rec=todayShiftStarts().find(r=>Number(r.t)===Number(aw.startT))||null;
  if(!rec){ ADMIN_WORK=null; EDIT_SHIFT_T=null; showToast('Shift '+aw.shift+' not found'); renderCash(); return; }
  if(aw.wasClosed&&!shiftCloseRec(rec)){ showToast('Shift '+aw.shift+' is no longer closed - exit admin work and check'); return; }
  if(!aw.wasClosed&&isShiftClosed(rec)){
    ADMIN_WORK=null; EDIT_SHIFT_T=null;
    showToast('Shift '+aw.shift+' already closed'); renderCash(); return;
  }
  const info=Number(rec.shift)===1?carryGateInfo(form):null;
  if(info&&info.mismatch){
    const ov=paymentPopup('⚠️ CARRYFORWARD MISMATCH','Shift 1 closing vs Shift 2 opening',
      '<div style="font-size:13px;line-height:1.7">'
      +'<div>Old (Shift 2 opening): Counter Change Carry Forward IN <b>AED '+fmt(info.oldChange)+'</b> • Petty (Given Main Cash) <b>AED '+fmt(info.oldGiven)+'</b> = Total Cash <b>AED '+fmt(info.oldChange+info.oldGiven)+'</b></div>'
      +'<div>New (Shift 1 closing): Counter Change Carry Forward OUT <b>AED '+fmt(info.newChange)+'</b> • Main Cash for Next Shift <b>AED '+fmt(info.newGiven)+'</b> = Total Cash <b>AED '+fmt(info.newChange+info.newGiven)+'</b></div>'
      +'<div style="font-weight:900;color:'+(info.diff<0?'#fca5a5':'#fcd34d')+'">Difference: AED '+fmt(Math.abs(info.diff))+' '+(info.diff<0?'SHORT':'EXCESS')+'</div>'
      +'<div>Update Shift 2 opening to the new Shift 1 closing figures?</div>'
      +'<div style="opacity:.8">NO keeps Shift 2 opening unchanged. Shift 1 close is still saved and the mismatch stays pending for EDIT.</div></div>');
    ov.onclick=null; // YES/NO only - no silent dismiss
    const noBtn=document.getElementById('payPopupCancel'), yesBtn=document.getElementById('payPopupSave');
    if(noBtn){ noBtn.textContent='NO - KEEP SHIFT 2'; noBtn.onclick=async()=>{ ov.style.display='none'; await applyAdminWorkClose(false,form,opening); }; }
    if(yesBtn){ yesBtn.textContent='YES - UPDATE SHIFT 2'; yesBtn.onclick=async()=>{ ov.style.display='none'; await applyAdminWorkClose(true,form,opening); }; }
    return;
  }
  await applyAdminWorkClose(true,form,opening);
}

async function closeCounter(){
  if(CLOSE_COUNTER_BUSY) return;
  CLOSE_COUNTER_BUSY=true;
  try{ await closeCounterInner(); } finally { CLOSE_COUNTER_BUSY=false; }
}
async function closeCounterInner(){
  if(ADMIN_VIEW){ showToast('VIEW ONLY - close is disabled'); return; }
  if(ADMIN_WORK){ await closeAdminWorkShift(); return; }
  if(EDIT_SHIFT_T){ const d=(CASH.counterCloses||[]).find(x=>x.t===EDIT_SHIFT_T);
    if(!d){ EDIT_SHIFT_T=null; renderCash(); return; }
    if(!CASH.dayOpen||Number(d.t||0)<=(CASH.dayStartT||0)){
      EDIT_SHIFT_T=null; clearCcDraft(true);
      showToast('👁 VIEW ONLY - edit the last closed day shift in DAY AND SHIFT HISTORY');
      renderCash(); return; }
    const cash=Number(document.getElementById('ccCash').value||0), cardMag=Number(document.getElementById('ccCardMag').value||0), cardNet=Number(document.getElementById('ccCardNet').value||0), card=cardMag+cardNet, sys=Number(document.getElementById('ccSystem').value||0);
    const changeEl=document.getElementById('ccChange');
    if(!changeEl||changeEl.value.trim()===''||Number(changeEl.value)<0){ showToast('Enter counter change'); return; }
    if(!(sys>0)){ showToast('Enter system sale'); return; }
    const counterChange=Number(changeEl.value);
    // Opening shift tab: entered opening details edit in same window.
    const openName=(document.getElementById('ccOpenName')?.value||'').trim();
    const openChangeEl=document.getElementById('ccOpenChange'), openGivenEl=document.getElementById('ccOpenGiven');
    if(!openName){ showToast('Enter opening name'); return; }
    if(!openChangeEl||openChangeEl.value.trim()===''||Number(openChangeEl.value)<0){ showToast('Enter opening counter change'); return; }
    if(!openGivenEl||openGivenEl.value.trim()===''||Number(openGivenEl.value)<0){ showToast('Enter opening given cash'); return; }
    const openChange=Number(openChangeEl.value), openGiven=Number(openGivenEl.value);
    const orec=openingRecForClose(d);
    applyShiftOpening(orec,openName,openChange,openGiven);
    d.shiftName=openName; d.cashier=openName;
    const ctx=ctxForClose(d,Math.max(0,dayShifts().findIndex(x=>x.t===d.t)),CASH.dayStartT||0);
    const calc=shiftCalc(ctx);
    const tally=shiftTally({cash,counterChange,card,payments:calc.payments,tempCredit:calc.tempCredit,
      cashToCounter:calc.cashToCounter,tempLoan:calc.tempLoan,system:sys});
    d.cash=cash; d.cardMag=cardMag; d.cardNet=cardNet; d.card=card; d.system=sys;
    d.counterChange=counterChange;
    Object.assign(d,mainCashFields(cash,counterChange,tally));
    d.paymentsRow=calc.payments; d.tempCredit=calc.tempCredit;
    d.cashToCounterRow=calc.cashToCounter; d.tempLoanRow=calc.tempLoan;
    d.toPetty=calc.addback; d.cashGiven=calc.given;
    d.paymentDetails=paymentDetailsForCtx(ctx);
    d.tempCreditDetails=tempCreditDetailsForCtx(ctx);
    d.total=tally.total; d.diff=tally.diff;
    d.status=Math.abs(d.diff)<0.005?'✅ MATCHED':d.diff<0?'🔴 SHORT '+fmt(-d.diff):'🟡 EXCESS '+fmt(d.diff);
    // Shift 1 edit vs already-started Shift 2: record carryforward
    // mismatch pending (admin banner EDIT re-asks) instead of silently
    // moving Shift 2 opening.
    if(Number(d.shift)===1&&shiftStartRec(2)){
      const info=carryGateInfo({cash,change:counterChange});
      if(info&&info.mismatch) CASH.carryMismatch={fromShift:1,toShift:2,oldChange:info.oldChange,oldGiven:info.oldGiven,
        newChange:info.newChange,newGiven:info.newGiven,diff:info.diff,t:Date.now()};
      else delete CASH.carryMismatch;
    }
    EDIT_SHIFT_T=null;
    clearCcDraft(true); // updated: draft is now saved, never kept
    const cc=document.getElementById('closeCounterCard'); if(cc){delete cc.dataset.editFor; delete cc.dataset.prefilledFor;}
    await saveCash();
    await upsertShiftCloseNotification({id:notifId('sc'),t:Date.now(),type:'shift-close',
      shift:Number(d.shift||1),shiftStartT:d.shiftStartT||null,businessDate:businessDateStr(),
      cashier:d.cashier||openName,closedBy:d.closedBy||'',
      closing:cash,mainCash:cash,closingMainCash:cash,mainCashSeparate:true,mainCashOnly:true,drawerChangeMinus:false,
      counterChange,counterChangeIn:openChange,counterChangeCarryForward:counterChange,
      mainCashForNextShift:cash,totalCash:tally.totalCash,expectedMainCash:tally.expectedMainCash,
      card,cardMag,cardNet,system:sys,total:d.total,diff:d.diff,closeStatus:d.status,
      ...pendingLoansSnapshot(),by:CURRENT_STAFF||'',status:'NEW'});
    showToast('✅ Shift updated - '+d.status); return; }
  const rec0=activeShiftRec()||pausedShiftRecs()[0]||null;
  if(!rec0){ showToast('Start live shift first'); return; }
  const form={cash:document.getElementById('ccCash').value,cardMag:document.getElementById('ccCardMag').value,
    cardNet:document.getElementById('ccCardNet').value,system:document.getElementById('ccSystem').value,
    change:document.getElementById('ccChange')?document.getElementById('ccChange').value:''};
  // First closer wins: reload the ledger and abort if this shift was
  // already closed (owner or admin) or is no longer open.
  await loadCash();
  const rec=todayShiftStarts().find(x=>Number(x.t)===Number(rec0.t))||null;
  if(!rec||isShiftClosed(rec)){ showToast('Shift '+rec0.shift+' already closed'); renderCash(); return; }
  if(!canFullCloseShift(rec)){ showToast('Shift '+rec.shift+' not closed - only '+rec.name+' or Admin can full close it. Use TEMPORARY CLOSE.'); return; }
  if(rec.paused&&activeShiftRec()){ showToast('Shift '+activeShiftRec().shift+' is open - close or temporary close it first'); return; }
  const cash=Number(form.cash||0), cardMag=Number(form.cardMag||0), cardNet=Number(form.cardNet||0), card=cardMag+cardNet, sys=Number(form.system||0);
  if(String(form.change).trim()===''||Number(form.change)<0){ showToast('Enter counter change'); return; }
  if(!(sys>0)){ showToast('Enter system sale'); return; }
  const counterChange=Number(form.change);
  const ctx=ctxForRec(rec,null), calc=shiftCalc(ctx);
  const tally=shiftTally({cash,counterChange,card,payments:calc.payments,tempCredit:calc.tempCredit,
    cashToCounter:calc.cashToCounter,tempLoan:calc.tempLoan,system:sys});
  const total=tally.total, diff=tally.diff;
  const status=Math.abs(diff)<0.005?'✅ MATCHED':diff<0?'🔴 SHORT '+fmt(-diff):'🟡 EXCESS '+fmt(diff);
  const now=Date.now();
  CASH.counterCloses=[...(CASH.counterCloses||[]),{cash,card,cardMag,cardNet,
    toPetty:calc.addback,cashGiven:calc.given,
    paymentsRow:calc.payments,tempCredit:calc.tempCredit,
    cashToCounterRow:calc.cashToCounter,tempLoanRow:calc.tempLoan,
    paymentDetails:paymentDetailsForCtx(ctx),tempCreditDetails:tempCreditDetailsForCtx(ctx),
    counterChange,...mainCashFields(cash,counterChange,tally),system:sys,total,diff,status,t:now,
    shift:Number(rec.shift),shiftName:rec.name,cashier:rec.name,shiftStartT:rec.t,closedBy:(CURRENT_STAFF||'')+(isAdminLike()?' (admin)':''),by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{})}];
  CASH.lastCounterCloseT=now;
  clearCcDraft(true); // closed: draft is now saved, never kept
  const changeEl=document.getElementById('ccChange');
  if(changeEl){ changeEl.readOnly=true; changeEl.classList.add('opacity-70'); changeEl.value=fmt(counterChange); }
  const cc=document.getElementById('closeCounterCard'); if(cc) delete cc.dataset.prefilledFor;
  await saveCash();
  await upsertShiftCloseNotification({id:notifId('sc'),t:Date.now(),type:'shift-close',
    shift:Number(rec.shift),shiftStartT:rec.t,businessDate:businessDateStr(),
    cashier:rec.name,closedBy:(CURRENT_STAFF||'')+(isAdminLike()?' (admin)':''),
    ...(isAdminLike()?{adminEntry:true}:{}),
    closing:cash,mainCash:cash,closingMainCash:cash,mainCashSeparate:true,mainCashOnly:true,drawerChangeMinus:false,
    counterChange,counterChangeIn:rec.counterChange!=null?Number(rec.counterChange):counterChange,
    counterChangeCarryForward:counterChange,mainCashForNextShift:cash,
    totalCash:tally.totalCash,expectedMainCash:tally.expectedMainCash,
    card,cardMag,cardNet,system:sys,total,diff,closeStatus:status,
    ...pendingLoansSnapshot(),by:CURRENT_STAFF||'',status:'NEW'});
  showToast('✅ Counter closed Shift '+rec.shift+' - '+status+' • Cashier: '+rec.name);
}
function closeDay(){
  if(adminViewBlocked()) return;
  if(adminOpenPendingBlocked()) return;
  if(!CASH.dayOpen){ showToast('Day is not open'); return; }
  if(ADMIN_WORK){ showToast('Close or exit ADMIN WORK first - Shift '+ADMIN_WORK.shift+' ('+ADMIN_WORK.userName+')'); return; }
  const awOpen=[1,2].map(n=>anyAdminWorkRec(n)).find(Boolean);
  if(awOpen){ showToast('Shift '+awOpen.shift+' is still ADMIN WORK open ('+(awOpen.name||'')+') - close it in ADMIN > DAILY SALE AND PAYMENTS first'); return; }
  const pst0=physicalCashState();
  if(!pst0.entered){ showToast('Enter physical main cash first'); return; }
  // SHORT / EXCESS physical cash may still close; blank blocks.
  openEdit('Close today? Physical Main Cash AED '+fmt(pst0.phys)+' vs Expected Main Cash AED '+fmt(pst0.book)+' - '+pst0.status+(pst0.status==='MATCHED'?'':' AED '+fmt(Math.abs(pst0.diff)))+'. Counter Change Carry Forward OUT AED '+fmt(pst0.counterChangeCarryForward)+' (separate) • Total Cash AED '+fmt(pst0.totalCash)+'. Opening petty next day (physical main) AED '+fmt(pst0.phys)+'. Income and payments will reset.',[],async()=>{
  const pst=physicalCashState();
  if(!pst.entered){ showToast('Enter physical main cash first'); return; }
  const totalExp=(CASH.expenses||[]).reduce((a,e)=>a+Number(e.amount||0),0);
  const addExpenses=dayCloseExpenses();
  const addExpensesTotal=dayCloseExpensesTotal();
  const closedShifts=dayShifts();
  const dayCard=closedShifts.reduce((a,d)=>a+Number(d.card||0),0);
  const dayCardMag=closedShifts.reduce((a,d)=>a+Number(d.cardMag||0),0);
  const dayCardNet=closedShifts.reduce((a,d)=>a+Number(d.cardNet||0),0);
  const adminCardMag=adminCardLoanReturnsNotInZ('magnetic');
  const adminCardNet=adminCardLoanReturnsNotInZ('network');
  const R=pettyReport();
  const expectedCash=round2(R.cashOffice); // book cash after Admin Payments (day close)
  const physicalDiff=round2(pst.phys-expectedCash);
  const physicalStatus=physicalStatusOf(physicalDiff);
  const carryChange=finalChange();
  const detailLines=[
    'ADMIN PAYMENTS (ADMIN DAY SHIFT) - CASH AED '+fmt(addExpensesTotal)+' • BANK AED '+fmt(dayCloseExpensesBankTotal())+' • TOTAL AED '+fmt(dayCloseExpensesAllTotal()),
    ...addExpenses.map(e=>'  '+expenseLabel(e)+' AED '+fmt(e.amount)),
    ...(R.bankToMainDayClose?['BANK TO SHOP - MAIN / DAY CLOSE CASH AED '+fmt(R.bankToMainDayClose)+' (included once)']:[]),
    'Physical Main Cash AED '+fmt(pst.phys),
    'Counter Change Carry Forward OUT AED '+fmt(carryChange)+' (separate, never less)',
    'Total Cash AED '+fmt(round2(pst.phys+carryChange)),
    physicalStatus+(physicalStatus==='MATCHED'?'':' AED '+fmt(Math.abs(physicalDiff))),
    'Opening Petty (Next Day) - Physical Main Cash AED '+fmt(pst.phys)
  ];
  const dayNotif={id:notifId('dc'),t:Date.now(),type:'day-close',
    businessDate:businessDateStr(),date:fmtBusinessDate(),
    physicalCash:pst.phys,mainCash:pst.phys,physicalMainCash:pst.phys,mainCashSeparate:true,mainCashOnly:true,
    counterChangeIn:Number(CASH.openingChange||0),counterChange:carryChange,
    counterChangeCarryForward:carryChange,totalCash:round2(pst.phys+carryChange),
    finalCash:R.cashTotal,cashInHand:R.cashOffice,expectedMainCash:expectedCash,
    finalMatch:R.reportTotal,expected:R.expected,diff:R.diff,
    closeStatus:Math.abs(R.diff)<0.005?'MATCHED':(R.diff<0?'SHORT':'EXCESS'),
    addExpensesTotal,addExpensesBankTotal:dayCloseExpensesBankTotal(),addExpensesAllTotal:dayCloseExpensesAllTotal(),bankToMain:R.bankToMain,bankToMainDayClose:R.bankToMainDayClose,
    addExpenses:addExpenses.map(e=>({label:expenseLabel(e),supplier:e.supplier,amount:Number(e.amount||0),
      source:adminSourceOf(e),cashAmount:adminCashAmt(e),bankAmount:adminBankAmt(e),bankChannel:adminBankChannel(e),
      expenseClass:e.expenseClass||'DIRECT'})),
    expectedCash,physicalDiff,physicalStatus,openingPettyNext:pst.phys,
    detail:detailLines.join('\n'),
    totalExp,card:dayCard,cardMag:dayCardMag,cardNet:dayCardNet,adminCardReturnMag:adminCardMag,adminCardReturnNet:adminCardNet,
    ...pendingLoansSnapshot(),by:CURRENT_STAFF||'',...(isAdminLike()?{adminEntry:true}:{}),status:'NEW'};
  CASH.bankMagBalance=(CASH.bankMagBalance||0)+dayCardMag+adminCardMag;
  CASH.bankNetBalance=(CASH.bankNetBalance||0)+dayCardNet+adminCardNet;
  // Deep-copy snapshot arrays/objects so later edits never alias the
  // live entry objects (expenses are reassigned below, objects shared).
  const snapshot=JSON.parse(JSON.stringify({petty:CASH.petty||0,income:incomeCashTotal(),counter:CASH.counter||0,expenses:CASH.expenses||[],incomes:CASH.incomes||[],transfers:CASH.transfers||[],bankToMain:CASH.bankToMain||0,bankMainEntries:CASH.bankMainEntries||[],openingChange:CASH.openingChange||0,counterAdds:CASH.counterAdds||[],shiftStarts:CASH.shiftStarts||[],adminShiftOpenings:CASH.adminShiftOpenings||[],carryMismatch:CASH.carryMismatch||null,businessDate:businessDateStr(),dayStartT:CASH.dayStartT||0,lastCounterCloseT:CASH.lastCounterCloseT||0}));
  CASH.days=[...(CASH.days||[]),{date:fmtBusinessDate(),businessDate:businessDateStr(),businessDayT:businessDayT(),petty:R.openingMain,openingLines:R.openingLines,income:incomeCashTotal(),incomeCash:R.incomeCash,incomeInvoice:R.incomeInvoice,incomeBank:R.incomeBank,incomeGross:R.incomeGross,adminCashTotal:R.adminCashTotal,adminBankTotal:R.adminBankTotal,adminTotal:R.adminTotal,totalExpCash:R.totalExpCash,counter:CASH.counter||0,expense:totalExp,main:cashMain(),physicalCash:pst.phys,physicalMainCash:pst.phys,mainCashSeparate:true,mainCashOnly:true,counterChangeIn:Number(CASH.openingChange||0),counterChangeCarryForward:carryChange,totalCash:round2(pst.phys+carryChange),addExpensesTotal,bankToMain:R.bankToMain,bankToMainDayClose:R.bankToMainDayClose,expectedCash,expectedMainCash:expectedCash,physicalDiff,physicalStatus,openingPettyNext:pst.phys,card:dayCard,cardMag:dayCardMag,cardNet:dayCardNet,adminCardReturnMag:adminCardMag,adminCardReturnNet:adminCardNet,bankMagBalance:CASH.bankMagBalance,bankNetBalance:CASH.bankNetBalance,bankBalance:bankTotal(),openingChange:CASH.openingChange||0,counterChange:carryChange,loanDetails:R.loanDetails,report:{grand:R.grand,totalExp:R.totalExp,totalExpCash:R.totalExpCash,incomeCash:R.incomeCash,incomeInvoice:R.incomeInvoice,incomeBank:R.incomeBank,incomeGross:R.incomeGross,adminCashTotal:R.adminCashTotal,adminBankTotal:R.adminBankTotal,adminTotal:R.adminTotal,cashOffice:R.cashOffice,cashTotal:R.cashTotal,system:R.system,reportTotal:R.reportTotal,expected:R.expected,diff:R.diff,tempCR:R.tempCR,tempDB:R.tempDB,crossDayReturnAddback:R.crossDayReturnAddback,crossDayRepayAdjustment:R.crossDayRepayAdjustment||0,tempCreditTotal:R.tempCreditTotal,addExpensesTotal,bankToMain:R.bankToMain,bankToMainDayClose:R.bankToMainDayClose,expectedCash,expectedMainCash:expectedCash,physicalMainCash:pst.phys,counterChangeCarryForward:carryChange,totalCash:round2(pst.phys+carryChange),physicalDiff,physicalStatus,openingPettyNext:pst.phys},t:Date.now(),snapshot}];
  // Next opening petty = physical MAIN cash; counter change carries
  // forward OUT separately as next day carry forward IN. No drift.
  CASH.petty=pst.phys; CASH.openingChange=carryChange; CASH.dayOpen=false; CASH.income=0; CASH.counter=0; CASH.expenses=[]; CASH.incomes=[]; CASH.transfers=[]; CASH.bankToMain=0; CASH.bankMainEntries=[]; CASH.counterAdds=[]; CASH.shiftStarts=[]; CASH.adminShiftOpenings=[]; CASH.carryMismatch=null; CASH.businessDate=''; CASH.lastCounterCloseT=Date.now();
  clearDcExpForm();
  const pe=document.getElementById('physicalCash'); if(pe) pe.value='';
  clearCcSessionState(); // day close: draft/view/open form all end
  await saveCash();
  await appendNotification(dayNotif);
  showToast('✅ Day closed - '+physicalStatus+(physicalStatus==='MATCHED'?'':' AED '+fmt(Math.abs(physicalDiff)))+' • Opening petty (physical main) AED '+fmt(pst.phys)+' • Counter Change Carry Forward OUT AED '+fmt(carryChange)); },'CLOSE DAY');
}

window.handleSearch=handleSearch;
window.searchEnter=searchEnter;
window.handlePaste=handlePaste;
window.toggleCamera=toggleCamera;
window.stopCamera=stopCamera;
window.closeItemModal=closeItemModal;
window.showSingleByBarcode=showSingleByBarcode;
window.openGroupPopup=openGroupPopup;
window.addToList=addToList;
window.addToListFromSearch=addToListFromSearch;
window.changeQty=changeQty;
window.removeItem=removeItem;
window.clearList=clearList;
window.exportExcel=exportExcel;
window.openManualPopup=openManualPopup;
window.closeManualPopup=closeManualPopup;
window.addManualItem=addManualItem;
window.manualEnter=manualEnter;
window.manualDot=manualDot;
window.onlyNumber=onlyNumber;
window.focusSearch=focusSearch;
window.setMode=setMode;
window.selectItem=selectItem;
window.addFromPopup=addFromPopup;
document.addEventListener('keydown', (e)=>{
  if(e.key==='Escape'){
    const m=document.getElementById('item-modal');
    if(m && !m.classList.contains('hidden')) closeItemModal();
  }
});
setMode(MODE);
window.setListView=setListView;
window.viewListItem=viewListItem;
window.popupChangeQty=popupChangeQty;
setListView(LIST_VIEW);

loadProducts();
// ===== FIREBASE ORDERS =====
const firebaseConfig = {
  apiKey: "AIzaSyDQjoUeDuHPZ6l9zrqCqiqEySB4YEDWgMA",
  authDomain: "wellmart-dffbf.firebaseapp.com",
  projectId: "wellmart-dffbf",
  storageBucket: "wellmart-dffbf.firebasestorage.app",
  messagingSenderId: "995388994039",
  appId: "1:995388994039:web:8c3705dac324fe3ecc3ef2"
};
let DB = null, ORDERS = [], ORDER_FILTER = 'pending', MARKER_FILTER = 'all', ordersUnsub = null;
function initFirebase(){
  if(DB) return DB;
  try{ firebase.initializeApp(firebaseConfig); DB = firebase.firestore(); if(firebase.auth) AUTH=firebase.auth(); }catch(e){ console.error(e); }
  return DB;
}
function escHtml(t){ return String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function startOrders(){
  if(!initFirebase()){ showToast('Could not connect'); return; }
  const tools=document.getElementById('adminTools');
  if(tools) tools.classList.toggle('hidden', !isAdminLike());
  if(ordersUnsub){ expireNoStock(); renderOrders(); renderOrderStatus(); renderOrderHistory(); return; }
  ordersUnsub = DB.collection('orders').orderBy('createdAt','desc').onSnapshot(snap=>{
    ORDERS = snap.docs.map(d=>({id:d.id, ...d.data()}));
    renderOrders(); renderOrderStatus(); renderOrderHistory();
  }, err=>{ console.error(err); ordersUnsub=null; showToast('Could not load orders'); });
}
function setOrderFilter(f){ ORDER_FILTER=f; MARKER_FILTER='all'; renderOrders(); }
function setMarkerFilter(m){ MARKER_FILTER=m; renderOrders(); }
function statusLabel(st){ return st==='pending'?'TO ORDER':st==='ordered'?'PLACED ORDER':(st||'pending').toUpperCase(); }
const NOSTOCK_WAIT=60*60*1000;
function effectiveMarker(o){
  const m=o.marker||'new';
  if(o.status==='pending'&&m==='new'&&o.noStockSince&&Date.now()-o.noStockSince>=NOSTOCK_WAIT) return 'nostock';
  return m;
}
let EXPIRY_SENT={};
function expireNoStock(){
  if(!DB) return;
  ORDERS.forEach(o=>{
    if(o.status==='pending'&&(o.marker||'new')==='new'&&o.noStockSince&&Date.now()-o.noStockSince>=NOSTOCK_WAIT&&!EXPIRY_SENT[o.id]){
      EXPIRY_SENT[o.id]=true;
      DB.collection('orders').doc(o.id).update({marker:'nostock',badge:'nostock',updatedAt:Date.now(),
        history:firebase.firestore.FieldValue.arrayUnion({t:Date.now(),by:'system',action:'no stock after 1 hour'})}).catch(()=>{});
    }
  });
}
setInterval(()=>{ const ps=document.getElementById('pettyScreen'); if(ps&&!ps.classList.contains('hidden')) renderCash(); if(ORDERS.length){ expireNoStock(); const m=document.getElementById('manageScreen'); if(m&&!m.classList.contains('hidden')) renderOrders(); renderOrderStatus(); renderOrderHistory(); } },60000);
function isReordered(o){ return o.reordered===true || (Array.isArray(o.history)&&o.history.some(h=>h&&h.action==='re order')); }
/* Temporary status badge: yellow NO STOCK / red NOT RECEIVED. Carried through
   RE ORDER, removed when placed (ordered), received, or cleared from pending. */
function badgeOf(o){
  if(!o||o.status!=='pending') return '';
  if('badge' in o) return ['nostock','notreceived'].includes(o.badge)?o.badge:'';
  const m=effectiveMarker(o);
  if(m==='nostock'||m==='notreceived') return m;
  if(isReordered(o)&&Array.isArray(o.history)){
    for(let i=o.history.length-1;i>=0;i--){
      const a=String((o.history[i]||{}).action||'');
      if(a==='not received') return 'notreceived';
      if(a.indexOf('no stock')===0) return 'nostock';
      if(a.indexOf('in stock')===0||a==='received') return '';
    }
  }
  return '';
}
function badgePill(o){
  const b=badgeOf(o);
  if(b==='nostock') return '<span class="text-[10px] font-black px-2 py-0.5 rounded-full" style="background:#2e2a20;color:#d3be93;border:1px solid #a68b4b">🟡 NO STOCK</span>';
  if(b==='notreceived') return '<span class="text-[10px] font-black px-2 py-0.5 rounded-full" style="background:#2e2124;color:#d0a8a8;border:1px solid #a04a55">🔴 NOT RECEIVED</span>';
  return '';
}
function markerDot(o){ const b=badgeOf(o); return b==='nostock'?'🟡':b==='notreceived'?'🔴':'🟢'; }
let OM_SORT='newest', OM_STAFF_FILTER='', OM_ORDERNO_FILTER='', OM_FS_GROUP='sort';
function omFsGroups(){ const g=[['sort','Sort By']]; if(isAdminLike()) g.push(['staff','Staff']); g.push(['orderNo','Order Number']); return g; }
function omFsOptions(key){
  if(key==='sort') return [['Newest first','newest'],['Oldest first','oldest'],['Order number ↑','orderAsc'],['Order number ↓','orderDesc'],['Staff A–Z','staff'],['Item name A–Z','name']];
  if(key==='staff') return [['All Staff','']].concat([...new Set(ORDERS.map(o=>o.staff).filter(Boolean))].sort().map(n=>[n,n]));
  if(key==='orderNo'){
    const seen=new Map();
    ORDERS.forEach(o=>{ if(CURRENT_ROLE==='staff'&&(o.staff||'').toLowerCase()!==(CURRENT_STAFF||'').toLowerCase()) return; const no=Number(o.orderNo||0); if(no>0&&!seen.has(no)) seen.set(no,orderLabelOf(o)||String(no).padStart(5,'0')); });
    return [['All','']].concat([...seen.entries()].sort((a,b)=>b[0]-a[0]).map(([no,label])=>[label,String(no).padStart(5,'0')]));
  }
  return [];
}
function omFsValue(key){ return key==='sort'?OM_SORT:key==='staff'?OM_STAFF_FILTER:OM_ORDERNO_FILTER; }
function omFsActive(key){ return key==='sort'?OM_SORT!=='newest':!!omFsValue(key); }
function omFsResultCount(){
  let rows=ORDERS.slice();
  if(ORDER_FILTER==='pending'){ rows=rows.filter(o=>o.status==='pending'); if(MARKER_FILTER==='new') rows=rows.filter(o=>!badgeOf(o)); else if(MARKER_FILTER==='reorder') rows=rows.filter(o=>!!badgeOf(o)); }
  else rows=MARKER_FILTER==='notreceived'?rows.filter(o=>o.status==='pending'&&badgeOf(o)==='notreceived'):rows.filter(o=>o.status==='ordered');
  if(CURRENT_ROLE==='staff') rows=rows.filter(o=>(o.staff||'').toLowerCase()===(CURRENT_STAFF||'').toLowerCase());
  if(isAdminLike()&&OM_STAFF_FILTER) rows=rows.filter(o=>o.staff===OM_STAFF_FILTER);
  if(OM_ORDERNO_FILTER) rows=rows.filter(o=>String(o.orderNo||'').padStart(5,'0')===OM_ORDERNO_FILTER);
  return rows.length;
}
function renderOmFs(){
  const groups=omFsGroups();
  if(!groups.some(g=>g[0]===OM_FS_GROUP)) OM_FS_GROUP='sort';
  const g=groups.find(x=>x[0]===OM_FS_GROUP);
  const cur=omFsValue(OM_FS_GROUP);
  const rail=groups.map(x=>`<button type="button" class="omfs-rail-btn${x[0]===OM_FS_GROUP?' sel':''}" onclick="setOmFsGroup('${x[0]}')"><span>${x[1]}</span>${omFsActive(x[0])?'<span class="omfs-dot"></span>':''}</button>`).join('');
  const opts=omFsOptions(OM_FS_GROUP).map(x=>`<button type="button" class="omfs-chip${cur===x[1]?' sel':''}" data-v="${escHtml(x[1])}" onclick="setOmFsValue('${OM_FS_GROUP}',this.dataset.v)">${escHtml(x[0])}</button>`).join('');
  const body=document.getElementById('omFsBody'); if(body) body.innerHTML=`<div class="omfs-rail">${rail}</div><div class="omfs-pane"><div class="omfs-pane-title">${g[1]}</div><div class="omfs-opts">${opts}</div></div>`;
  const foot=document.getElementById('omFsFoot'); if(foot) foot.innerHTML=`<button type="button" class="omfs-clear" onclick="clearOmFilter()">Clear All</button><button type="button" class="omfs-show" onclick="closeOmFs()">Show ${omFsResultCount()} results</button>`;
}
function openOmFs(){ renderOmFs(); const m=document.getElementById('omFsModal'); if(m){ m.classList.remove('hidden'); m.classList.add('flex'); } }
function closeOmFs(){ const m=document.getElementById('omFsModal'); if(m){ m.classList.add('hidden'); m.classList.remove('flex'); } renderOrders(); }
function setOmFsGroup(g){ OM_FS_GROUP=g; renderOmFs(); }
function setOmFsValue(k,v){ if(k==='sort') OM_SORT=v; else if(k==='staff') OM_STAFF_FILTER=v; else OM_ORDERNO_FILTER=v; renderOrders(); renderOmFs(); }
function toggleOmFilter(){ openOmFs(); }
function setOmSort(v){ OM_SORT=v; renderOrders(); }
function clearOmFilter(){ OM_SORT='newest'; OM_STAFF_FILTER=''; OM_ORDERNO_FILTER=''; renderOrders(); renderOmFs(); }
function omSortRows(rows){
  const no=o=>Number(o.orderNo||0), t=o=>Number(o.createdAt||0);
  const by={newest:(a,b)=>t(b)-t(a),oldest:(a,b)=>t(a)-t(b),
    orderAsc:(a,b)=>no(a)-no(b)||t(a)-t(b),orderDesc:(a,b)=>no(b)-no(a)||t(b)-t(a),
    staff:(a,b)=>String(a.staff||'').localeCompare(String(b.staff||''))||t(b)-t(a),
    name:(a,b)=>String(a.name||'').localeCompare(String(b.name||''))};
  return rows.sort(by[OM_SORT]||by.newest);
}
function statusBadge(st){
  const map={pending:'background:#2e2a20;color:#d3be93;border:1px solid #6b5d3f',ordered:'background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a',received:'background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a'};
  return `<span class="text-[10px] font-black px-2 py-0.5 rounded-full" style="${map[st]||map.pending}">${statusLabel(st)}</span>`;
}
function renderOrders(){
  expireNoStock();
  const box=document.getElementById('ordersList'); if(!box) return;
  document.querySelectorAll('#statusFilters button').forEach(b=>{
    b.className='flex-1 py-2.5 rounded-full font-black text-xs'; const sel=b.dataset.f===ORDER_FILTER; b.setAttribute('style',b.dataset.f==='pending'?(sel?'background:#6b5726;color:#fff3d6;border:2px solid #d9b45c;box-shadow:inset 0 0 0 2px #d9b45c,0 0 0 1px #d9b45c':'background:#2e2a20;color:#d3be93;border:1px solid #6b5d3f'):(sel?'background:#2f6b45;color:#e6f7ec;border:2px solid #7fc79a;box-shadow:inset 0 0 0 2px #7fc79a,0 0 0 1px #7fc79a':'background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a'));
  });
  const mf=document.getElementById('markerFilters');
  if(mf){
    mf.style.display='flex';
    const subs=ORDER_FILTER==='pending'
      ? [['all','ALL'],['new','🟢 NEW'],['reorder','🟡 RE ORDER']]
      : [['all','ALL'],['notreceived','🔴 NOT RECVD']];
    const fActive=OM_SORT!=='newest'||OM_ORDERNO_FILTER||(isAdminLike()&&OM_STAFF_FILTER);
    mf.innerHTML=subs.map(([m,label])=>`<button data-m="${m}" onclick="setMarkerFilter('${m}')" class="flex-1 py-1 px-1 rounded-full font-bold text-[10px] whitespace-nowrap" style="${MARKER_FILTER===m?'background:#2c5a73;color:#eaf6fb;border:2px solid #8fc3dd;box-shadow:inset 0 0 0 2px #8fc3dd':'background:#1a2027;color:#8b96a1;border:1px solid #2c353e'}">${label}</button>`).join('')
      +`<button onclick="toggleOmFilter()" class="flex-none px-3 py-1 rounded-full font-black text-[10px] whitespace-nowrap" style="${fActive?'background:#2c5a73;color:#eaf6fb;border:2px solid #8fc3dd;box-shadow:inset 0 0 0 2px #8fc3dd':'background:#1a2027;color:#8b96a1;border:1px solid #2c353e'}">⚙ FILTER</button>`;
  }
  const counts={new:0,placed:0,nostock:0,notreceived:0};
  ORDERS.forEach(o=>{
    if(CURRENT_ROLE==='staff'&&(o.staff||'').toLowerCase()!==(CURRENT_STAFF||'').toLowerCase()) return;
    if(o.status==='ordered') counts.placed++;
    else if(o.status==='pending'){
      const b=badgeOf(o);
      if(b==='nostock') counts.nostock++;
      else if(b==='notreceived') counts.notreceived++;
      else counts.new++;
    }
  });
  const sum=document.getElementById('manageSummary');
  if(sum) sum.innerHTML=[['new','🟢 NEW'],['placed','PLACED'],['nostock','🟡 NO STOCK'],['notreceived','🔴 NOT RECVD']].map(([k,label])=>
    `<div class="bg-slate-800 border border-slate-700 rounded-xl py-1.5 px-0.5"><div class="font-black text-base leading-tight">${counts[k]}</div><div class="text-[8px] tracking-wide text-slate-400 whitespace-nowrap">${label}</div></div>`).join('');
  const staffF=isAdminLike()?OM_STAFF_FILTER:'';
  const myName=(CURRENT_STAFF||'').toLowerCase();
  let rows;
  if(ORDER_FILTER==='pending'){
    rows=ORDERS.filter(o=>o.status==='pending');
    if(MARKER_FILTER==='new') rows=rows.filter(o=>!badgeOf(o));
    else if(MARKER_FILTER==='reorder') rows=rows.filter(o=>!!badgeOf(o));
  }else{
    rows=MARKER_FILTER==='notreceived'
      ? ORDERS.filter(o=>o.status==='pending'&&badgeOf(o)==='notreceived')
      : ORDERS.filter(o=>o.status==='ordered');
  }
  if(CURRENT_ROLE==='staff') rows=rows.filter(o=>(o.staff||'').toLowerCase()===myName);
  if(staffF) rows=rows.filter(o=>o.staff===staffF);
  if(OM_ORDERNO_FILTER) rows=rows.filter(o=>String(o.orderNo||'').padStart(5,'0')===OM_ORDERNO_FILTER);
  rows=omSortRows(rows);
  VISIBLE_PENDING=rows.filter(o=>o.status==='pending'&&effectiveMarker(o)==='new').map(o=>o.id);
  updateAssignBtn();
  if(!rows.length){ box.innerHTML='<div class="text-center text-slate-400 text-sm py-8">No orders</div>'; return; }
  box.innerHTML=rows.map(o=>{
    const dup = isActiveOrder(o) && ORDERS.some(x=>x.id!==o.id && sameItem(x,o) && isActiveOrder(x));
    const canEdit = isAdminLike() || o.status==='pending';
    return `<div class="border ${o.escalated?'border-emerald-400':dup?'border-red-500':'border-slate-700'} rounded-2xl p-3" style="background:${o.escalated?'#1e2e24':'#1a2027'}">
      <div class="flex gap-2 items-start">
        <div class="flex-1 min-w-0">
          <div class="text-[13px] leading-tight">${o.status==='pending'?markerDot(o)+' ':''}${escHtml(o.name)} ${dup?'<span class="text-red-400 font-black text-[10px]">⚠ DUPLICATE</span>':''}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">${orderLabelOf(o)?'<b class="text-amber-300">'+escHtml(orderLabelOf(o))+'</b> • ':''}${escHtml(o.staff||'')}${o.barcode?' • '+escHtml(o.barcode):''}${o.cf?' • CF '+escHtml(o.cf):''}</div>
          <div class="flex gap-1.5 items-center mt-1.5 flex-wrap">${statusBadge(o.status)}${badgePill(o)}${o.escalated?'<span class="text-[10px] font-black px-2 py-0.5 rounded-full" style="background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a">⬆ ESCALATED</span>':''}${o.supplier?`<span class="text-[11px] font-bold" style="color:#a9c3cf">🏢 ${escHtml(o.supplier)}</span>`:''}${isAdminLike()&&o.cost?`<span class="text-[11px] text-slate-400">Cost ${Number(o.cost).toFixed(2)}</span>`:''}</div>
        </div>
        <div class="flex gap-1 items-center shrink-0">
          ${canEdit?`<button onclick="orderQty('${o.id}',-1)" class="w-7 h-7 rounded-full font-bold text-sm" style="background:#2e2124;color:#d0a8a8;border:1px solid #6a454c">-</button>`:''}
          <b class="w-6 text-center text-sm">${o.qty||1}</b>
          ${canEdit?`<button onclick="orderQty('${o.id}',1)" class="w-7 h-7 rounded-full font-bold text-sm" style="background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a">+</button>`:''}
        </div>
      </div>
      <div class="flex gap-2 mt-2">
        ${o.status==='pending'&&isAdminLike()&&effectiveMarker(o)==='new'?`<button onclick="setStockSel('${o.id}','in')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a${STOCK_SEL[o.id]==='in'?';box-shadow:inset 0 0 0 2px #5d8a6a':''}">✓ IN STOCK</button><button onclick="setStockSel('${o.id}','no')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="background:#2e2a20;color:#d3be93;border:1px solid #6b5d3f${STOCK_SEL[o.id]==='no'?';box-shadow:inset 0 0 0 2px #a68b4b':''}">🟡 NO STOCK</button>`:''}
        ${o.status==='pending'&&((CURRENT_ROLE==='staff'&&['nostock','notreceived'].includes(effectiveMarker(o)))||(CURRENT_ROLE==='admin'&&effectiveMarker(o)==='notreceived'))?`<button onclick="reOrderItem('${o.id}')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a">↻ RE ORDER</button>`:''}
        ${o.status==='ordered'?`<button onclick="receivedItem('${o.id}')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="background:#1e2e24;color:#a9c7b2;border:1px solid #3f5d4a">✓ RECEIVED</button><button onclick="notReceivedItem('${o.id}')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="background:#2e2124;color:#d0a8a8;border:1px solid #6a454c">🔴 NOT RECEIVED</button>`:''}
        ${canEdit?`<button onclick="deleteOrder('${o.id}')" class="w-10 py-2 rounded-full font-bold text-[11px] shrink-0" style="background:#2e2124;color:#d0a8a8;border:1px solid #6a454c">🗑</button>`:''}
      </div>
    </div>`;
  }).join('');
}
function loggedOrderer(){ return CURRENT_STAFF||(CURRENT_ROLE==='admin'?'Muhsin':''); }
async function openPlaceOrder(){
  if(ownerViewOnly()) return;
  if(!LIST.length){ showToast('List is empty'); return; }
  if(!loggedOrderer()){ showToast('Login first'); return; }
  document.getElementById('poSupplier').value='';
  const m=document.getElementById('placeOrderModal'); m.classList.remove('hidden'); m.classList.add('flex');
}
function closePlaceOrder(){
  const m=document.getElementById('placeOrderModal'); m.classList.add('hidden'); m.classList.remove('flex');
}
function orderLabelOf(o){
  if(o&&o.orderLabel) return o.orderLabel;
  if(o&&o.orderNo) return String(o.orderNo).padStart(5,'0')+(o.supplier?'.('+o.supplier+')':'');
  return '';
}
async function confirmPlaceOrder(){
  const name=loggedOrderer();
  const supplier=(document.getElementById('poSupplier').value||'').trim();
  if(!name){ showToast('Login first'); return; }
  closePlaceOrder();
  await saveListOnline(name,supplier);
}
let PENDING_ORDER=null, PLACING=false;
function sameItem(a,b){
  const ba=String(a.barcode||'').trim(), bb=String(b.barcode||'').trim();
  if(ba&&bb) return ba===bb;
  return String(a.name||'').trim().toLowerCase()===String(b.name||'').trim().toLowerCase() && !!String(a.name||'').trim();
}
function isActiveOrder(o){ return o.status==='ordered' || (o.status==='pending' && effectiveMarker(o)!=='notreceived'); }
async function saveListOnline(nameArg,supplierArg){
  if(ownerViewOnly()) return;
  if(PLACING) return; PLACING=true;
  try{ await saveListOnlineInner(nameArg,supplierArg); } finally { PLACING=false; }
}
async function saveListOnlineInner(nameArg,supplierArg){
  const name=(nameArg||'').trim();
  const supplier=(supplierArg||'').trim();
  if(!name){ showToast('Login first'); return; }
  if(!LIST.length){ showToast('List is empty'); return; }
  localStorage.setItem('wellmart_staff_name',name);
  if(!initFirebase()) return;
  try{
    const snap=await DB.collection('orders').get();
    const allOrders=snap.docs.map(d=>({id:d.id,...d.data()}));
    const pend=LIST.find(it=>!it.badge&&allOrders.some(o=>o.status==='pending'&&['nostock','notreceived'].includes(effectiveMarker(o))&&sameItem(o,it)));
    if(pend){ showToast('⚠ '+pend.name+' is already in pending list as RE ORDER. ADD TO LIST from ORDER STATUS, or CLEAR it there first'); return; }
    const existing=allOrders.filter(isActiveOrder);
    const dupIdx=LIST.map((it,i)=>existing.some(o=>sameItem(o,it))?i:-1).filter(i=>i>=0);
    const dups=dupIdx.map(i=>LIST[i]);
    if(dups.length){
      PENDING_ORDER={name,supplier,dupIdx,existingIds:[...new Set(dups.flatMap(d=>existing.filter(o=>sameItem(o,d)).map(o=>o.id)))]};
      document.getElementById('dupList').innerHTML=dups.map(d=>{
        const ex=existing.find(o=>sameItem(o,d));
        return `<div class="bg-slate-700/70 rounded-xl px-3 py-2.5"><div class="font-black text-sm text-white">${escHtml(d.name)}</div><div class="text-[11px] text-slate-300 mt-0.5">Qty ${d.qty||1} • Already: ${escHtml(ex.staff||'')} • ${statusLabel(ex.status)}</div></div>`;
      }).join('');
      const m=document.getElementById('dupModal'); m.classList.remove('hidden'); m.classList.add('flex');
      return;
    }
  }catch(e){ console.error(e); }
  await writeOrder(name,supplier);
}
function closeDup(){ const m=document.getElementById('dupModal'); m.classList.add('hidden'); m.classList.remove('flex'); PENDING_ORDER=null; }
async function dupChoice(mode){
  if(ownerViewOnly()) return;
  if(!PENDING_ORDER) return;
  const {name,supplier,dupIdx,existingIds}=PENDING_ORDER;
  closeDup();
  if(mode==='remove'){
    LIST=LIST.filter((it,i)=>!dupIdx.includes(i));
    if(!LIST.length){ saveList(); renderList(); showToast('Duplicate items removed. Nothing to order'); return; }
    await writeOrder(name,supplier);
  }else{
    // Escalate: only colour the existing card green, do not add the item again
    try{
      const batch=DB.batch();
      (existingIds||[]).forEach(id=>batch.update(DB.collection('orders').doc(id),{escalated:true,updatedAt:Date.now(),
        history:firebase.firestore.FieldValue.arrayUnion({t:Date.now(),by:name,action:'escalated'})}));
      await batch.commit();
    }catch(e){ console.error(e); }
    LIST=LIST.filter((it,i)=>!dupIdx.includes(i));
    if(!LIST.length){ saveList(); renderList(); showToast('⬆ Escalated'); return; }
    await writeOrder(name,supplier);
  }
}
async function writeOrder(name,supplier){
  if(ownerViewOnly()) return;
  supplier=(supplier||'').trim();
  try{
    const counterRef=DB.collection('pettycash').doc('order-counter');
    const items=LIST.slice();
    let label='';
    await DB.runTransaction(async tx=>{
      const snap=await tx.get(counterRef);
      const next=snap.exists?Number(snap.data().next||1):1;
      const orderNo=next;
      label=String(orderNo).padStart(5,'0')+(supplier?'.('+supplier+')':'');
      tx.set(counterRef,{next:next+1,updatedAt:Date.now()},{merge:true});
      items.forEach(it=>{
        const ref=DB.collection('orders').doc();
        tx.set(ref,{barcode:it.barcode,name:it.name,qty:it.qty||1,cf:it.cf||'',cost:Number(it.cost||0),mrp:Number(it.mrp||0),
          staff:name,orderNo:orderNo,orderLabel:label,status:'pending',marker:'new',badge:['nostock','notreceived'].includes(it.badge)?it.badge:'',reordered:['nostock','notreceived'].includes(it.badge),escalated:false,supplier:supplier,createdAt:Date.now(),updatedAt:Date.now(),
          history:[{t:Date.now(),by:name,action:'added'}]});
      });
    });
    showToast('✅ Order '+label+' placed! '+items.length+' items');
    LIST=[]; saveList(); renderList(); saveMyListCloud(false);
  }catch(e){ console.error(e); showToast('Could not save. Try again'); }
}
function orderQty(id,delta){
  if(ownerViewOnly()) return;
  const o=ORDERS.find(x=>x.id===id); if(!o) return;
  const qty=(o.qty||1)+delta;
  if(qty<=0){ deleteOrder(id); return; }
  DB.collection('orders').doc(id).update({qty,updatedAt:Date.now()});
}
function setStockSel(id,val){ STOCK_SEL[id]=val; renderOrders(); }
function reOrderItem(id){
  if(ownerViewOnly()) return;
  const cur=ORDERS.find(x=>x.id===id);
  DB.collection('orders').doc(id).update({status:'pending',marker:'new',badge:cur?badgeOf(cur):'',reordered:true,noStockSince:0,escalated:false,supplier:'',updatedAt:Date.now(),
    history:firebase.firestore.FieldValue.arrayUnion({t:Date.now(),by:CURRENT_STAFF||CURRENT_ROLE,action:'re order'})});
  showToast('✅ Re-ordered as new');
}
function receivedItem(id){
  if(ownerViewOnly()) return;
  DB.collection('orders').doc(id).update({status:'received',marker:'',badge:'',reordered:false,noStockSince:0,escalated:false,receivedAt:Date.now(),updatedAt:Date.now(),
    history:firebase.firestore.FieldValue.arrayUnion({t:Date.now(),by:loggedOrderer()||CURRENT_ROLE,action:'received'})});
  showToast('✅ Received');
}
function notReceivedItem(id){
  if(ownerViewOnly()) return;
  DB.collection('orders').doc(id).update({status:'pending',marker:'notreceived',badge:'notreceived',noStockSince:0,escalated:false,supplier:'',updatedAt:Date.now(),
    history:firebase.firestore.FieldValue.arrayUnion({t:Date.now(),by:loggedOrderer()||CURRENT_ROLE,action:'not received'})});
  showToast('🔴 Marked as not received');
}
function deleteOrder(id){
  if(ownerViewOnly()) return;
  confirmEdit('Delete this item?',async()=>{ DB.collection('orders').doc(id).delete(); });
}
/* ===== ORDER STATUS (Item View, below MY LIST) + ORDER HISTORY (Utility) ===== */
let ORDER_STATUS_OPEN=false, ORDER_STATUS_TAB='pending';
let OS_PENDING_SCOPE='my', OS_PLACED_SCOPE='my', ORDER_HISTORY_SCOPE='my';
const OS_BTN_GREEN='background:#dcfce7;color:#166534;border:1px solid #86efac';
const OS_BTN_RED='background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5';
const OS_BTN_NEUTRAL='background:#e2e8f0;color:#334155;border:1px solid #cbd5e1';
const OS_BTN_BLUE='background:#e0f2fe;color:#075985;border:1px solid #7dd3fc';
function osIsMine(o){ const me=(loggedOrderer()||'').trim().toLowerCase(); return !!me && (o.staff||'').trim().toLowerCase()===me; }
function osInScope(o,scope){ return scope==='others' ? !osIsMine(o) : osIsMine(o); }
function osPendingRows(){ return ORDERS.filter(o=>o.status==='pending'&&['nostock','notreceived'].includes(effectiveMarker(o))); }
function osPlacedRows(){ return ORDERS.filter(o=>o.status==='ordered'); }
function osScope(){ return ORDER_STATUS_TAB==='placed' ? OS_PLACED_SCOPE : OS_PENDING_SCOPE; }
function osToggleStyle(sel){ return sel ? OS_BTN_BLUE+';box-shadow:inset 0 0 0 2px #0284c7' : OS_BTN_NEUTRAL; }
function toggleOrderStatus(){
  ORDER_STATUS_OPEN=!ORDER_STATUS_OPEN;
  const b=document.getElementById('orderStatusBody'); if(b) b.classList.toggle('hidden',!ORDER_STATUS_OPEN);
  const c=document.getElementById('orderStatusEye'); if(c) c.textContent=ORDER_STATUS_OPEN?'🙈':'👁';
  if(ORDER_STATUS_OPEN){ startOrders(); renderOrderStatus(); }
}
function setOrderStatusTab(tab){ ORDER_STATUS_TAB=tab==='placed'?'placed':'pending'; renderOrderStatus(); }
function setOrderStatusScope(scope){
  if(ORDER_STATUS_TAB==='placed') OS_PLACED_SCOPE=scope==='others'?'others':'my';
  else OS_PENDING_SCOPE=scope==='others'?'others':'my';
  renderOrderStatus();
}
function osRowHtml(o){
  const pending=ORDER_STATUS_TAB!=='placed';
  const m=effectiveMarker(o);
  const label=pending
    ? (m==='notreceived'
        ? '<span class="text-[10px] font-black px-2 py-0.5 rounded-full" style="'+OS_BTN_RED+'">NOT RECEIVED</span>'
        : '<span class="text-[10px] font-black px-2 py-0.5 rounded-full" style="background:#fef3c7;color:#b45309;border:1px solid #fcd34d">NO STOCK</span>')
    : (o.supplier?'<span class="text-[11px] font-bold text-sky-300">🏢 '+escHtml(o.supplier)+'</span>':'');
  const buttons=pending
    ? '<button onclick="addPendingToList(\''+escHtml(o.id)+'\')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="'+OS_BTN_GREEN+'">ADD TO LIST</button>'
      +'<button onclick="clearPendingItem(\''+escHtml(o.id)+'\')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="'+OS_BTN_RED+'">CLEAR</button>'
    : '<button onclick="receivedItem(\''+escHtml(o.id)+'\')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="'+OS_BTN_GREEN+'">RECEIVED</button>'
      +'<button onclick="notReceivedItem(\''+escHtml(o.id)+'\')" class="flex-1 py-2 rounded-full font-black text-[11px]" style="'+OS_BTN_RED+'">NOT RECEIVED</button>';
  return '<div class="border border-slate-700 rounded-2xl px-3 py-2" style="background:#1e293b">'
    +'<div class="flex gap-2 items-start"><div class="flex-1 min-w-0">'
    +'<div class="text-[13px] leading-tight font-bold">'+escHtml((o.name||'').toUpperCase())+'</div>'
    +'<div class="text-[11px] text-slate-400 mt-0.5">'+(orderLabelOf(o)?'<b class="text-amber-300">'+escHtml(orderLabelOf(o))+'</b> • ':'')+escHtml(o.staff||'')+(o.barcode?' • '+escHtml(o.barcode):'')+(o.cf?' • CF '+escHtml(o.cf):'')+'</div>'
    +(label?'<div class="mt-1">'+label+'</div>':'')
    +'</div><b class="text-sm shrink-0">× '+(o.qty||1)+'</b></div>'
    +'<div class="flex gap-2 mt-2">'+buttons+'</div></div>';
}
function renderOrderStatus(){
  const list=document.getElementById('orderStatusList'); if(!list) return;
  const pendingAll=osPendingRows(), placedAll=osPlacedRows();
  const cnt=document.getElementById('orderStatusCount');
  if(cnt) cnt.textContent='('+(pendingAll.length+placedAll.length)+')';
  const tp=document.getElementById('osTabPending'), tl=document.getElementById('osTabPlaced');
  if(tp){ tp.textContent='PENDING ITEMS ('+pendingAll.length+')'; tp.setAttribute('style','background:#fef3c7;color:#92400e;border:1px solid #fcd34d'+(ORDER_STATUS_TAB==='pending'?';box-shadow:inset 0 0 0 2px #d97706':'')); }
  if(tl){ tl.textContent='PLACED ITEMS ('+placedAll.length+')'; tl.setAttribute('style','background:#dcfce7;color:#166534;border:1px solid #86efac'+(ORDER_STATUS_TAB==='placed'?';box-shadow:inset 0 0 0 2px #16a34a':'')); }
  const scope=osScope();
  const sm=document.getElementById('osScopeMy'), so=document.getElementById('osScopeOthers');
  if(sm) sm.classList.toggle('sel',scope==='my');
  if(so) so.classList.toggle('sel',scope==='others');
  const rows=(ORDER_STATUS_TAB==='placed'?placedAll:pendingAll).filter(o=>osInScope(o,scope));
  list.innerHTML=(rows.length?rows.map(osRowHtml).join('')
      :'<div class="text-center text-slate-400 text-sm py-6">No '+(ORDER_STATUS_TAB==='placed'?'placed':'pending')+' items</div>');
}
async function addPendingToList(id){
  if(ownerViewOnly()) return;
  const o=ORDERS.find(x=>x.id===id); if(!o||!DB) return;
  const qty=Number(o.qty)||1;
  const bc=String(o.barcode||'').trim(), nm=String(o.name||'').trim().toUpperCase();
  const ex=LIST.find(x=>(bc&&String(x.barcode||'').trim()===bc)||(nm&&String(x.name||'').trim().toUpperCase()===nm));
  if(ex){
    ex.qty=(Number(ex.qty)||0)+qty; ex.touched=Date.now(); ex.badge=badgeOf(o);
    if(!ex.barcode&&bc) ex.barcode=bc;
    if(!ex.cf&&o.cf) ex.cf=o.cf;
    if(!Number(ex.cost)&&Number(o.cost)) ex.cost=Number(o.cost);
    if(!Number(ex.mrp)&&Number(o.mrp)) ex.mrp=Number(o.mrp);
  }else{
    LIST.push({barcode:bc,name:nm,mrp:Number(o.mrp||0),cost:Number(o.cost||0),stock:o.stock||'',cf:o.cf||'',qty:qty,isManual:false,badge:badgeOf(o),seq:nextSeq(),touched:Date.now()});
  }
  setListVisible(true); saveList(); renderList();
  const card=document.getElementById('myListCard');
  if(card) card.scrollIntoView({behavior:'smooth',block:'start'});
  try{ await DB.collection('orders').doc(id).delete();  }
  catch(e){ console.error(e); showToast('Added to MY LIST, but pending item could not be cleared'); }
}
function clearPendingItem(id){
  if(ownerViewOnly()) return;
  const o=ORDERS.find(x=>x.id===id); if(!o||!DB) return;
  confirmEdit('Clear this item? '+(o.name||''),async()=>{
    try{ await DB.collection('orders').doc(id).delete();
      let changed=false; LIST.forEach(x=>{ if(x.badge&&sameItem(o,x)){ delete x.badge; changed=true; } });
      if(changed){ saveList(); renderList(); }
      showToast('Cleared: '+(o.name||'')); }
    catch(e){ console.error(e); showToast('Could not clear. Try again'); }
  });
}
function openOrderHistory(){ startOrders(); showScreen('orderHistoryScreen'); renderOrderHistory(); }
function setOrderHistoryScope(scope){ ORDER_HISTORY_SCOPE=scope==='others'?'others':'my'; renderOrderHistory(); }
function renderOrderHistory(){
  const list=document.getElementById('orderHistoryList'); if(!list) return;
  const bm=document.getElementById('ohScopeMy'), bo=document.getElementById('ohScopeOthers');
  if(bm) bm.classList.toggle('sel',ORDER_HISTORY_SCOPE==='my');
  if(bo) bo.classList.toggle('sel',ORDER_HISTORY_SCOPE==='others');
  const rows=ORDERS.filter(o=>o.status==='received'&&osInScope(o,ORDER_HISTORY_SCOPE))
    .sort((a,b)=>((b.receivedAt||b.updatedAt||b.createdAt||0)-(a.receivedAt||a.updatedAt||a.createdAt||0)));
  list.innerHTML=rows.length?rows.map(o=>{
    const t=o.receivedAt||o.updatedAt||o.createdAt||0;
    const when=t?new Date(t).toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
    return '<div class="border border-slate-700 rounded-2xl px-3 py-2" style="background:#1e293b">'
      +'<div class="flex gap-2 items-start"><div class="flex-1 min-w-0">'
      +'<div class="text-[13px] leading-tight font-bold">'+escHtml((o.name||'').toUpperCase())+'</div>'
      +'<div class="text-[11px] text-slate-400 mt-0.5">'+(orderLabelOf(o)?'<b class="text-amber-300">'+escHtml(orderLabelOf(o))+'</b> • ':'')+escHtml(o.staff||'')+(o.barcode?' • '+escHtml(o.barcode):'')+'</div>'
      +'<div class="text-[11px] text-emerald-300 mt-0.5">RECEIVED'+(when?' • '+escHtml(when):'')+'</div>'
      +'</div><b class="text-sm shrink-0">× '+(o.qty||1)+'</b></div></div>';
  }).join(''):'<div class="text-center text-slate-400 text-sm py-8">No received items</div>';
}

function singleNoStockId(){
  return VISIBLE_PENDING.length===1&&STOCK_SEL[VISIBLE_PENDING[0]]==='no'
    ? VISIBLE_PENDING[0] : null;
}
function updateAssignBtn(){
  const b=document.getElementById('assignBtn'); if(!b) return;
  const upd=!!singleNoStockId();
  b.textContent=upd?'UPDATE':'PLACE ORDER';
  b.setAttribute('style',upd
    ? 'background:#2e2a20;color:#d3be93;border:1px solid #a68b4b'
    : 'background:#dcfce7;color:#166534;border:1px solid #86efac');
}
async function assignSelected(){
  if(ownerViewOnly()) return;
  if(CURRENT_ROLE!=='admin'){ showToast('Admin only'); return; }
  const supplier=(document.getElementById('supplierName').value||'').trim();
  const singleId=singleNoStockId();
  if(singleId){
    delete STOCK_SEL[singleId];
    await DB.collection('orders').doc(singleId).update({status:'pending',marker:'nostock',badge:'nostock',noStockSince:Date.now(),supplier:'',updatedAt:Date.now(),
      history:firebase.firestore.FieldValue.arrayUnion({t:Date.now(),by:'admin',action:'no stock'+(supplier?' at '+supplier:'')})});
    showToast('🟡 NO STOCK tag updated');
    return;
  }
  if(!supplier){ showToast('Enter supplier name'); return; }
  const ids=VISIBLE_PENDING.filter(id=>ORDERS.some(o=>o.id===id&&o.status==='pending'));
  if(!ids.length){ showToast('No items in TO ORDER'); return; }
  const missing=ids.filter(id=>!STOCK_SEL[id]);
  if(missing.length){ showToast('Select IN STOCK / NO STOCK for all items ('+missing.length+' left)'); return; }
  const batch=DB.batch(); let inCount=0,noCount=0;
  ids.forEach(id=>{
    if(STOCK_SEL[id]==='in'){ inCount++; batch.update(DB.collection('orders').doc(id),{status:'ordered',marker:'',badge:'',reordered:false,noStockSince:0,escalated:false,supplier,updatedAt:Date.now(),
      history:firebase.firestore.FieldValue.arrayUnion({t:Date.now(),by:'admin',action:'in stock, ordered to '+supplier})}); }
    else { noCount++; batch.update(DB.collection('orders').doc(id),{status:'pending',marker:'new',noStockSince:Date.now(),supplier:'',updatedAt:Date.now(),
      history:firebase.firestore.FieldValue.arrayUnion({t:Date.now(),by:'admin',action:'no stock at '+supplier+', waiting 1 hour'})}); }
    delete STOCK_SEL[id];
  });
  await batch.commit();
  showToast('✅ '+inCount+' placed, '+noCount+' waiting (1 hour)');
}

/* ITEM CHECK */
let CHECK_ITEMS=null, CHECK_BY_CODE=null, CHECK_BY_ID=null, CHECK_TIMER=null, CHECK_CURRENT=null;
let CHECK_ACTIVE=false, CHECK_LEAVING=false, CHECK_POINTER_AT=0;
let CHECK_UNLOCK=null, CHECK_SCANS=null, CHECK_SYNC_STARTED=false, CHECK_DIRTY=false, CHECK_WRITING=false, CHECK_WRITE_TIMER=null, CHECK_LAST_WRITTEN='', CHECK_CLEARED_AT=0;
try{ CHECK_CLEARED_AT=Number(localStorage.getItem('wellmart_check_cleared_at')||0)||0; }catch(e){}
function stopItemCheck(){
  CHECK_ACTIVE=false; CHECK_LEAVING=true;
  if(CHECK_TIMER){ clearInterval(CHECK_TIMER); CHECK_TIMER=null; }
  const inp=document.getElementById('checkInput');
  if(inp && document.activeElement===inp) inp.blur();
}
function focusCheckInput(){
  const doFocus=()=>{
    if(!CHECK_ACTIVE || CHECK_LEAVING) return;
    if(Date.now()-CHECK_POINTER_AT<700) return; // a button tap is in progress; never steal it
    const inp=document.getElementById('checkInput');
    const scr=document.getElementById('checkScreen');
    const ae=document.activeElement;
    if(ae && ae.tagName==='BUTTON') return; // user is pressing a button (e.g. Home)
    if(inp && scr && !scr.classList.contains('hidden') && ae!==inp){
      try{ inp.focus({preventScroll:true}); }catch(e){ inp.focus(); }
    }
  };
  doFocus();
  setTimeout(doFocus,60);
  setTimeout(doFocus,250);
}
// Safety net: if focus is ever lost on the ITEM CHECK screen, scanner
// keystrokes (digits + Enter) are captured into the barcode box anyway,
// so a scan is never lost.
document.addEventListener('keydown',e=>{
  const scr=document.getElementById('checkScreen');
  const inp=document.getElementById('checkInput');
  if(!CHECK_ACTIVE||CHECK_LEAVING||!scr||!inp||scr.classList.contains('hidden')) return;
  if(document.activeElement===inp) return;
  const tag=(e.target&&e.target.tagName)||'';
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return;
  if(e.key==='Enter'){
    if(tag==='BUTTON') return; // let a focused button activate normally
    e.preventDefault(); focusCheckInput(); checkLookup();
  }else if(/^[0-9A-Za-z]$/.test(e.key)){
    e.preventDefault();
    inp.value=(inp.value||'')+e.key;
    focusCheckInput();
  }
},true);

function checkKey(code){ return String(code==null?'':code).replace(/^0+/,'')||'0'; }
function loadCheckScans(){
  if(CHECK_SCANS) return CHECK_SCANS;
  try{ CHECK_SCANS=JSON.parse(localStorage.getItem('wellmart_check_scans')||'[]'); }catch(e){ CHECK_SCANS=[]; }
  if(!Array.isArray(CHECK_SCANS)) CHECK_SCANS=[];
  return CHECK_SCANS;
}
function setCheckSyncStatus(txt,color){
  const el=document.getElementById('checkSyncStatus'); if(!el) return;
  el.textContent=txt; el.className='text-center text-[11px] font-black '+(color||'text-slate-500');
}
function saveCheckScans(a){
  CHECK_SCANS=a;
  try{ localStorage.setItem('wellmart_check_scans',JSON.stringify(a)); localStorage.setItem('wellmart_check_cleared_at',String(CHECK_CLEARED_AT||0)); }catch(e){}
  queueCheckSync();
}
function mergeCheckScans(a,b){
  const map={};
  (a||[]).concat(b||[]).forEach(r=>{
    if(!r||r.code==null) return;
    if(CHECK_CLEARED_AT && !r.mistake && (r.t||0)<=CHECK_CLEARED_AT) return;
    const k=checkKey(r.code), cur=map[k];
    if(!cur){ map[k]={code:String(r.code),name:r.name||'',t:r.t||0,count:r.count||1,mistake:!!r.mistake,found:!!r.found}; return; }
    if(String(r.code).length>cur.code.length) cur.code=String(r.code);
    if(r.name && (!cur.name || (r.t||0)>=cur.t)) cur.name=r.name;
    cur.t=Math.max(cur.t,r.t||0);
    cur.count=Math.max(cur.count||1,r.count||1);
    cur.mistake=cur.mistake||!!r.mistake;
    cur.found=cur.found||!!r.found;
  });
  return Object.values(map).sort((x,y)=>y.t-x.t);
}
function queueCheckSync(){
  CHECK_DIRTY=true;
  setCheckSyncStatus('Saving…','text-amber-400');
  if(CHECK_WRITE_TIMER) clearTimeout(CHECK_WRITE_TIMER);
  CHECK_WRITE_TIMER=setTimeout(writeCheckScansOnline,600);
}
function writeCheckScansOnline(){
  if(!initFirebase()){ setCheckSyncStatus('Offline - saved on phone','text-red-400'); return; }
  if(CHECK_WRITING){ queueCheckSync(); return; }
  const payload={scans:loadCheckScans(),clearedAt:CHECK_CLEARED_AT||0,updatedAt:Date.now()};
  const sig=JSON.stringify(payload.scans)+'|'+payload.clearedAt;
  CHECK_WRITING=true; CHECK_DIRTY=false;
  DB.collection('pettycash').doc('itemcheck-scans').set(payload).then(()=>{
    CHECK_WRITING=false; CHECK_LAST_WRITTEN=sig;
    if(CHECK_DIRTY) queueCheckSync();
    else setCheckSyncStatus('✅ Saved online','text-emerald-400');
  }).catch(err=>{
    console.error(err); CHECK_WRITING=false; CHECK_DIRTY=true;
    setCheckSyncStatus('Offline - saved on phone','text-red-400');
  });
}
function startCheckSync(){
  if(CHECK_SYNC_STARTED) return;
  if(!initFirebase()){ setCheckSyncStatus('Offline - saved on phone','text-red-400'); return; }
  CHECK_SYNC_STARTED=true;
  setCheckSyncStatus('Saving…','text-amber-400');
  DB.collection('pettycash').doc('itemcheck-scans').onSnapshot(doc=>{
    const data=doc.exists?doc.data():{};
    const remote=Array.isArray(data.scans)?data.scans:[];
    const remoteCleared=Number(data.clearedAt||0)||0;
    if(remoteCleared>CHECK_CLEARED_AT) CHECK_CLEARED_AT=remoteCleared;
    const remoteSig=JSON.stringify(remote)+'|'+remoteCleared;
    if(remoteSig===CHECK_LAST_WRITTEN && !CHECK_DIRTY){
      setCheckSyncStatus(doc.metadata.fromCache?'Offline - saved on phone':'✅ Saved online',doc.metadata.fromCache?'text-red-400':'text-emerald-400');
      return;
    }
    const merged=mergeCheckScans(loadCheckScans(),remote);
    const mergedSig=JSON.stringify(merged)+'|'+CHECK_CLEARED_AT;
    const localSig=JSON.stringify(loadCheckScans())+'|'+CHECK_CLEARED_AT;
    if(mergedSig!==localSig){
      CHECK_SCANS=merged;
      try{ localStorage.setItem('wellmart_check_scans',JSON.stringify(merged)); localStorage.setItem('wellmart_check_cleared_at',String(CHECK_CLEARED_AT||0)); }catch(e){}
      renderCheckScans(); updateMistakeBtn();
    }
    if(mergedSig!==remoteSig || CHECK_DIRTY) queueCheckSync();
    else setCheckSyncStatus(doc.metadata.fromCache?'Offline - saved on phone':'✅ Saved online',doc.metadata.fromCache?'text-red-400':'text-emerald-400');
  },err=>{
    console.error(err);
    setCheckSyncStatus('Offline - saved on phone','text-red-400');
  });
}
function recordCheckScan(code,name,found){
  const scans=loadCheckScans();
  const key=code.replace(/^0+/,'')||'0';
  let r=scans.find(x=>(String(x.code).replace(/^0+/,'')||'0')===key);
  CHECK_UNLOCK=(r&&r.mistake)?r.code:null;
  if(r){ r.count=(r.count||1)+1; r.t=Date.now(); if(name) r.name=name; r.found=!!found; }
  else { r={code:code,name:name||'',t:Date.now(),count:1,mistake:false,found:!!found}; scans.push(r); }
  saveCheckScans(scans);
  CHECK_CURRENT=r.code;
  renderCheckScans(); updateMistakeBtn();
}
function mistakeBtnHtml(){
  return '<button id="checkMistakeBtn" onmousedown="event.preventDefault()" onclick="event.stopPropagation();toggleCheckMistake()" class="px-3 py-1 rounded-full text-[11px] font-black border border-red-500 text-red-400 bg-red-900/20 whitespace-nowrap">⚠️ MISTAKE</button>';
}
function updateMistakeBtn(){
  const btn=document.getElementById('checkMistakeBtn');
  if(!btn||!CHECK_CURRENT) return;
  const r=loadCheckScans().find(x=>x.code===CHECK_CURRENT);
  const base='px-3 py-1 rounded-full text-[11px] font-black border whitespace-nowrap ';
  if(r&&r.mistake&&CHECK_UNLOCK===CHECK_CURRENT){ btn.textContent='⚠️ MISTAKE MARKED'; btn.disabled=false; btn.className=base+'border-red-400 text-white bg-red-600 active:scale-[0.98]'; }
  else if(r&&r.mistake){ btn.textContent='⚠️ MISTAKE MARKED'; btn.disabled=true; btn.className=base+'border-red-500 text-white bg-red-600 opacity-90'; }
  else { btn.textContent='⚠️ MISTAKE'; btn.disabled=false; btn.className=base+'border-red-500 text-red-400 bg-red-900/20 active:scale-[0.98]'; }
}
function toggleCheckMistake(){
  if(!CHECK_CURRENT){ focusCheckInput(); return; }
  const scans=loadCheckScans();
  const r=scans.find(x=>x.code===CHECK_CURRENT);
  if(r&&!r.mistake){ r.mistake=true; CHECK_UNLOCK=null; saveCheckScans(scans); }
  else if(r&&r.mistake&&CHECK_UNLOCK===CHECK_CURRENT){ r.mistake=false; CHECK_UNLOCK=null; saveCheckScans(scans); }
  updateMistakeBtn(); renderCheckScans();
  const btn=document.getElementById('checkMistakeBtn');
  if(btn) btn.blur();
  focusCheckInput();
}
function renderCheckScans(){
  const box=document.getElementById('checkScans'); if(!box) return;
  const scans=loadCheckScans().slice().sort((a,b)=>b.t-a.t);
  const bad=scans.filter(x=>x.mistake), ok=scans.filter(x=>!x.mistake);
  const row=r=>{
    const time=new Date(r.t).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    return '<div onclick="event.stopPropagation();viewCheckScan(\''+escHtml(r.code)+'\')" class="flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer '+(r.mistake?'bg-red-900/50 border-2 border-red-500':'bg-slate-800 border border-slate-700')+'">'
      +(r.mistake?'<span class="shrink-0">⚠️</span>':'')
      +'<span class="min-w-0"><span class="block font-bold text-sm truncate '+(r.mistake?'text-red-200':'')+'">'+escHtml(r.name||'ITEM NOT FOUND')+'</span>'
      +'<span class="block text-xs text-slate-400 font-bold">'+escHtml(r.code)+'</span></span>'
      +'<span class="ml-auto text-right shrink-0"><span class="block text-xs text-slate-400 font-bold">'+time+'</span>'
      +((r.count||1)>1?'<span class="block text-[10px] text-slate-500 font-black">x'+r.count+'</span>':'')
      +'</span></div>';
  };
  let html='<div class="pt-2"><div class="flex items-center gap-2 mb-2"><div class="text-[11px] tracking-widest text-slate-400 font-black">SCANNED ITEMS ('+scans.length+')</div>'
    +(bad.length?'<span class="text-[10px] font-black bg-red-600 text-white px-2 py-0.5 rounded-full">⚠️ '+bad.length+' MISTAKE</span>':'')
    +'</div>';
  if(!scans.length) html+='<div class="text-center text-slate-500 font-bold text-sm py-3">No scans stored yet</div>';
  if(bad.length) html+='<div class="text-[11px] tracking-widest text-red-400 font-black mb-1.5">⚠️ MISTAKE ITEMS</div><div class="space-y-1.5 mb-3">'+bad.map(row).join('')+'</div>';
  if(ok.length) html+='<div class="space-y-1.5">'+ok.map(row).join('')+'</div>';
  html+='</div>';
  box.innerHTML=html;
}
function viewCheckScan(code){
  CHECK_UNLOCK=null;
  const inp=document.getElementById('checkInput'); inp.value=code; checkLookup(false);
}
async function openItemCheck(){
  CHECK_ACTIVE=true; CHECK_LEAVING=false;
  renderCheckScans(); updateMistakeBtn(); startCheckSync();
  focusCheckInput();
  if(CHECK_TIMER) clearInterval(CHECK_TIMER);
  CHECK_TIMER=setInterval(()=>{ if(CHECK_ACTIVE && !CHECK_LEAVING && Date.now()-CHECK_POINTER_AT>=700 && !(document.activeElement&&document.activeElement.tagName==='BUTTON') && document.activeElement!==document.getElementById('checkInput')) focusCheckInput(); },300);
  if(CHECK_ITEMS){ document.getElementById('checkCount').textContent=CHECK_ITEMS.length+' ITEMS'; focusCheckInput(); return; }
  document.getElementById('checkResult').innerHTML='<div class="text-center text-slate-400 font-bold py-8">Loading items...</div>';
  try{
    const res=await fetch(MASTER_URL);
    CHECK_ITEMS=await res.json();
    CHECK_BY_CODE={}; CHECK_BY_ID={};
    CHECK_ITEMS.forEach(it=>{
      CHECK_BY_CODE[String(it[0]).replace(/^0+/,'')||'0']=it;
      (CHECK_BY_ID[it[7]]=CHECK_BY_ID[it[7]]||[]).push(it);
    });
    document.getElementById('checkCount').textContent=CHECK_ITEMS.length+' ITEMS';
    document.getElementById('checkResult').innerHTML='<div class="text-center text-slate-400 font-bold py-8">Scan a barcode</div>';
  }catch(e){
    document.getElementById('checkResult').innerHTML='<div class="text-center text-red-400 font-black py-8">ITEM LIST FAILED TO LOAD</div>';
  }
  focusCheckInput();
}
function checkLookup(record){
  const inp=document.getElementById('checkInput');
  const code=(inp.value||'').trim();
  inp.value='';
  if(!code){ focusCheckInput(); return; }
  document.getElementById('checkLast').textContent='Last scanned: '+code;
  if(!CHECK_ITEMS){
    if(record!==false) recordCheckScan(code,'',false);
    document.getElementById('checkResult').innerHTML='<div class="text-center text-amber-400 font-black py-8">LOADING... SCAN AGAIN</div>';
    focusCheckInput(); return;
  }
  const it=CHECK_BY_CODE[code.replace(/^0+/,'')||'0'];
  const box=document.getElementById('checkResult');
  if(!it){
    if(record!==false) recordCheckScan(code,'',false); else { CHECK_CURRENT=code; updateMistakeBtn(); }
    box.innerHTML='<div class="bg-red-900/40 border-2 border-red-500 rounded-3xl p-6 text-center"><div class="text-red-400 font-black text-2xl tracking-widest">ITEM NOT FOUND</div><div class="text-slate-300 font-bold mt-2">'+escHtml(code)+'</div><div class="mt-3">'+mistakeBtnHtml()+'</div></div>';
    updateMistakeBtn(); focusCheckInput(); return;
  }
  if(record!==false) recordCheckScan(code,it[1],true); else { CHECK_CURRENT=code; updateMistakeBtn(); }
  const money=v=>(v===null||v===undefined||v==='')?'—':Number(v).toFixed(2);
  const group=(CHECK_BY_ID[it[7]]||[]).slice().sort((a,b)=>a[5]-b[5]);
  const badge=it[8]?'<span class="bg-emerald-600 text-white text-[11px] font-black px-3 py-1 rounded-full">MAIN ITEM</span>':'<span class="bg-amber-500 text-slate-900 text-[11px] font-black px-3 py-1 rounded-full">ALTERNATIVE BARCODE</span>';
  let html='<div class="bg-slate-800 border border-slate-700 rounded-3xl p-5 space-y-3">'
    +'<div class="flex items-start justify-between gap-2"><div class="font-black text-2xl leading-tight">'+escHtml(it[1])+'</div><div class="flex flex-col items-end gap-1.5 shrink-0">'+badge+mistakeBtnHtml()+'</div></div>'
    +'<div class="text-slate-400 font-bold text-sm">Barcode: '+escHtml(it[0])+' &nbsp;•&nbsp; '+escHtml(it[9])+'</div>'
    +'<div class="grid grid-cols-3 gap-1.5 text-center">'
    +'<div class="bg-slate-900 rounded-2xl py-3 px-1"><div class="text-[10px] tracking-widest text-slate-400">COST</div><div class="font-black text-lg">'+money(it[2])+'</div></div>'
    +'<div class="bg-slate-900 rounded-2xl py-3 px-1"><div class="text-[10px] tracking-widest text-slate-400">SELLING</div><div class="font-black text-lg">'+money(it[3])+'</div></div>'
    +'<div class="bg-slate-900 rounded-2xl py-3 px-1"><div class="text-[10px] tracking-widest text-slate-400">SELLING INC TAX</div><div class="font-black text-lg text-emerald-400">'+money(it[4])+'</div></div>'
    +'</div>'
    +'<div class="flex gap-1.5 text-center">'
    +'<div class="flex-1 bg-slate-900 rounded-2xl py-2"><span class="text-[10px] tracking-widest text-slate-400">CF </span><span class="font-black">'+escHtml(it[5])+'</span></div>'
    +'<div class="flex-1 bg-slate-900 rounded-2xl py-2"><span class="text-[10px] tracking-widest text-slate-400">UNIT </span><span class="font-black">'+escHtml(it[6]||'')+'</span></div>'
    +'</div>';
  if(group.length>1){
    html+='<div class="pt-1"><div class="text-[11px] tracking-widest text-slate-400 font-black mb-1.5">ALL BARCODES FOR THIS ITEM</div><div class="space-y-1.5">'
      +group.map(g=>{
        const cur=g[0]===it[0];
        return '<div class="flex items-center gap-2 rounded-xl px-3 py-2 '+(cur?'bg-emerald-600/30 border border-emerald-500':'bg-slate-900 border border-slate-700')+'">'
          +'<span class="font-black text-xs shrink-0 '+(g[8]?'text-emerald-400':'text-amber-400')+'">'+(g[8]?'MAIN':'CF '+escHtml(g[5]))+'</span>'
          +'<span class="font-bold text-sm truncate">'+escHtml(g[1])+'</span>'
          +'<span class="ml-auto text-xs text-slate-400 font-bold shrink-0">'+escHtml(g[0])+'</span></div>';
      }).join('')
      +'</div></div>';
  }
  html+='</div>';
  box.innerHTML=html;
  updateMistakeBtn();
  focusCheckInput();
}


/* Password eye toggle: hidden dots by default, eye shows */
function addEyeToggles(){
 document.querySelectorAll('input[type="password"]:not([data-eye])').forEach(function(inp){
  inp.dataset.eye='1';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:relative;width:100%';
  inp.parentNode.insertBefore(wrap,inp); wrap.appendChild(inp);
  inp.style.paddingRight='46px';
  var btn=document.createElement('button');
  btn.type='button'; btn.textContent='👁️'; btn.setAttribute('aria-label','Show password');
  btn.style.cssText='position:absolute;right:6px;top:50%;transform:translateY(-50%);background:transparent;border:0;font-size:18px;padding:6px;cursor:pointer;line-height:1';
  btn.onclick=function(){ var show=inp.type==='password'; inp.type=show?'text':'password'; btn.textContent=show?'🙈':'👁️'; btn.setAttribute('aria-label',show?'Hide password':'Show password'); inp.focus(); };
  wrap.appendChild(btn);
 });
}
try{ new MutationObserver(function(){addEyeToggles();}).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addEyeToggles);else addEyeToggles();

/* ===== PROMOTION (web only, z187 compact row + optimistic) =====
   Shared list for every logged-in level: Firestore
   pettycash/promotion-list {itemsJson, updatedAt, updatedBy}.
   Item: {barcode,name,appName,group,cost,mrp,cf,unit,promo,
   addedBy,addedByEmail,addedAt,order} - item-wise, no qty.
   Owner: view + export/share only (no add/edit/remove/order/clear).
   Remove: only the adder (email match) or Admin level (not Owner).
   Order change: Admin level only (drag, or type the row number).
   Every write reloads the doc fresh inside a transaction and is
   guarded by PROMO_SAVING, so two users cannot overwrite each other. */
let PROMO_ITEMS=[], PROMO_LOADED=false, PROMO_SAVING=false;
let PROMO_QUEUE=[];
let PROMO_MARKED=new Set();
let PROMO_CAM=null, PROMO_CAM_ON=false, PROMO_DRAG_BC='';
let PROMO_DIALOG_BC='', PROMO_PENDING_PRICE=0, PROMO_FROM_SCAN=false;
function promoIsOwner(){ return CURRENT_LEVEL==='Owner'; }
function promoIsAdmin(){ return CURRENT_LEVEL==='Admin'; }
function promoCanRemove(it){
  if(!it||promoIsOwner()) return false;
  if(promoIsAdmin()) return true;
  return !!HOME_EMAIL && String(it.addedByEmail||'').toLowerCase()===String(HOME_EMAIL).toLowerCase();
}
function promoDiscount(it){
  const mrp=Number(it&&it.mrp)||0, promo=Number(it&&it.promo)||0;
  return mrp>0 ? ((mrp-promo)/mrp*100) : 0;
}
function promoFmtDate(ts){
  if(!ts) return '';
  const d=new Date(Number(ts));
  if(isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})
    +' '+d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
}
function promoNormItems(arr){
  if(!Array.isArray(arr)) return [];
  const seen={}, out=[];
  arr.forEach((x,i)=>{
    if(!x||x.barcode==null||String(x.barcode)==='') return;
    const bc=String(x.barcode);
    if(seen[bc]) return; seen[bc]=1;
    out.push({barcode:bc, name:String(x.name||''), appName:String(x.appName||''),
      group:String(x.group||''), cost:Number(x.cost)||0, mrp:Number(x.mrp)||0,
      cf:String(x.cf==null?'':x.cf), unit:String(x.unit||''),
      promo:Number(x.promo)||0, addedBy:String(x.addedBy||''),
      addedByEmail:String(x.addedByEmail||'').toLowerCase(),
      addedAt:Number(x.addedAt)||0,
      order:(x.order==null||isNaN(Number(x.order)))?i+1:Number(x.order)});
  });
  out.sort((a,b)=>(a.order-b.order)||(a.addedAt-b.addedAt));
  out.forEach((x,i)=>{ x.order=i+1; });
  return out;
}
function promoPruneMarked(){
  PROMO_MARKED=new Set([...PROMO_MARKED].filter(bc=>PROMO_ITEMS.some(x=>x.barcode===bc)));
}
async function loadPromotionList(){
  if(!initFirebase()) throw new Error('Could not connect');
  const doc=await DB.collection('pettycash').doc('promotion-list').get();
  let items=[];
  try{ items=JSON.parse((doc.exists&&doc.data().itemsJson)||'[]'); }catch(e){ items=[]; }
  PROMO_ITEMS=promoNormItems(items);
  PROMO_LOADED=true;
  promoPruneMarked();
  return PROMO_ITEMS;
}
async function promoReload(){
  try{ await loadPromotionList(); renderPromotion(); promoSearchRender(); showToast('Promotion list refreshed'); }
  catch(e){ console.error(e); showToast('Could not load promotion list'); }
}
/* One locked transaction: fresh reload inside, mutator(items) edits
   in place or returns {items}; throw Error(msg) to abort with that
   message shown and nothing written. */
async function promoMutate(mutator, successMsg){
  if(promoIsOwner()){ ownerViewOnly(); return false; }
  if(!initFirebase()){ showToast('Could not connect'); return false; }
  /* Optimistic: row shows instantly, Firestore save in background;
     successive adds queue instead of blocking the search. */
  try{
    const local=promoNormItems(JSON.parse(JSON.stringify(PROMO_ITEMS)));
    const r=mutator(local);
    PROMO_ITEMS=promoNormItems((r&&r.items)||local);
    PROMO_LOADED=true; promoPruneMarked();
    renderPromotion(); promoSearchRender();
  }catch(e){ showToast('⚠️ '+(e&&e.message?e.message:'Could not save')); return false; }
  if(PROMO_SAVING){
    return new Promise(res=>PROMO_QUEUE.push(async()=>res(await promoMutateQueued(mutator,successMsg))));
  }
  return promoMutateQueued(mutator,successMsg);
}
async function promoMutateQueued(mutator, successMsg){
  PROMO_SAVING=true; renderPromotion();
  try{
    const ref=DB.collection('pettycash').doc('promotion-list');
    let finalItems=null;
    await DB.runTransaction(async tx=>{
      const doc=await tx.get(ref);
      let items=[];
      try{ items=JSON.parse((doc.exists&&doc.data().itemsJson)||'[]'); }catch(e){ items=[]; }
      items=promoNormItems(items);
      const r=mutator(items);
      items=promoNormItems((r&&r.items)||items);
      finalItems=items;
      tx.set(ref,{itemsJson:JSON.stringify(items),updatedAt:Date.now(),updatedBy:String(HOME_EMAIL||'').toLowerCase()},{merge:true});
    });
    if(!PROMO_QUEUE.length){ PROMO_ITEMS=finalItems; PROMO_LOADED=true; promoPruneMarked(); }
    renderPromotion(); promoSearchRender();
    if(successMsg) showToast(successMsg);
    return true;
  }catch(e){
    console.error(e);
    showToast('⚠️ '+(e&&e.message?e.message:'Could not save. Try again'));
    try{ await loadPromotionList(); renderPromotion(); promoSearchRender(); }catch(e2){}
    return false;
  }finally{
    PROMO_SAVING=false; renderPromotion();
    const next=PROMO_QUEUE.shift(); if(next) next();
  }
}
async function openPromotion(){
  showScreen('promotionScreen');
  renderPromotion();
  try{ await loadPromotionList(); }
  catch(e){ console.error(e); showToast('Could not load promotion list'); }
  renderPromotion(); promoSearchRender();
  const inp=document.getElementById('promoSearch');
  if(inp) setTimeout(()=>{ try{ inp.focus(); }catch(e){} },150);
}
/* ----- search (name / barcode, minimum 3, like Item View/Order) ----- */
function promoSearchRender(){
  const inp=document.getElementById('promoSearch'), box=document.getElementById('promoResults');
  if(!inp||!box) return;
  const raw=inp.value.trim();
  if(raw.length<3){ box.innerHTML=''; box.classList.add('hidden'); return; }
  let hits=[];
  const qNum=cleanBarcode(raw);
  if(/^\d+$/.test(raw)&&qNum.length>=3)
    hits=PRODUCTS.filter(p=>cleanBarcode(p.barcode).includes(qNum));
  if(!hits.length) hits=searchProducts(raw);
  hits=hits.slice(0,50);
  box.classList.remove('hidden');
  if(!hits.length){
    box.innerHTML='<div class="px-3 py-3 text-sm text-slate-400 font-bold">'
      +(PRODUCTS.length?'Item not found':'Items still loading…')+'</div>';
    return;
  }
  const inList={}; PROMO_ITEMS.forEach(x=>{ inList[x.barcode]=x; });
  box.innerHTML=hits.map(p=>{
    const ex=inList[p.barcode];
    return '<div onclick="promoTapResult(\''+supEnc(p.barcode)+'\')" class="px-3 py-2.5 flex items-center gap-2 cursor-pointer active:bg-emerald-900/30">'
      +'<div class="flex-1 min-w-0"><div class="font-bold text-sm leading-tight truncate">'+escHtml(p.name)+'</div>'
      +'<div class="text-xs text-slate-400 truncate">'+escHtml(p.barcode)+' • '+escHtml(p.group||'')
      +' • Cost '+Number(p.cost||0).toFixed(2)+' • MRP '+Number(p.mrp||0).toFixed(2)+'</div></div>'
      +(ex?'<span class="shrink-0 text-[11px] font-black px-2 py-1 rounded-full" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">✓ IN LIST</span>':'')
      +'</div>';
  }).join('');
}
function promoSearchEnter(e){
  if(e.key!=='Enter') return;
  e.preventDefault();
  const inp=document.getElementById('promoSearch');
  const raw=(inp&&inp.value||'').trim();
  const q=cleanBarcode(raw);
  if(q.length>=3){
    const exact=PRODUCTS.find(p=>cleanBarcode(p.barcode)===q);
    if(exact){ promoTapResult(supEnc(exact.barcode)); return; }
  }
  promoSearchRender();
}
/* ----- camera scan (same Html5Qrcode as Item View/Order) ----- */
async function promoToggleCamera(){
  const cont=document.getElementById('promoReaderContainer');
  if(PROMO_CAM_ON){ await promoStopCamera(); return; }
  if(typeof Html5Qrcode==='undefined'){ showToast('Camera scanner failed to load. Check internet'); return; }
  if(cont) cont.classList.remove('hidden');
  PROMO_CAM_ON=true;
  PROMO_CAM=new Html5Qrcode('promoReader');
  try{
    await PROMO_CAM.start({facingMode:'environment'},{fps:10,qrbox:{width:250,height:150}},
      async decoded=>{
        await promoStopCamera();
        const inp=document.getElementById('promoSearch');
        if(inp) inp.value=decoded;
        const exact=PRODUCTS.find(p=>cleanBarcode(p.barcode)===cleanBarcode(decoded));
        if(exact){ PROMO_FROM_SCAN=true; if(inp) inp.value=''; promoTapResult(supEnc(exact.barcode)); }
        else promoSearchRender();
      }, ()=>{});
  }catch(e){ console.error(e); await promoStopCamera(); showToast('Camera could not start'); }
}
async function promoStopCamera(){
  if(PROMO_CAM){
    try{ await PROMO_CAM.stop(); await PROMO_CAM.clear(); }catch(e){}
    PROMO_CAM=null;
  }
  PROMO_CAM_ON=false;
  const cont=document.getElementById('promoReaderContainer');
  if(cont) cont.classList.add('hidden');
}
/* ----- item dialog: details + Promotion Price ----- */
function promoEnsureModal(){
  let m=document.getElementById('promoModal');
  if(m) return m;
  m=document.createElement('div');
  m.id='promoModal';
  m.className='fixed inset-0 z-[95] bg-black/70 hidden items-center justify-center px-4';
  m.innerHTML='<div class="bg-slate-800 border border-slate-600 rounded-3xl p-4 w-full max-w-md max-h-[90vh] overflow-y-auto"><div id="promoModalBody"></div></div>';
  m.addEventListener('click',e=>{ if(e.target===m) promoCloseModal(); });
  document.body.appendChild(m);
  return m;
}
function promoShowModal(html){
  const m=promoEnsureModal();
  document.getElementById('promoModalBody').innerHTML=html;
  m.classList.remove('hidden'); m.classList.add('flex');
}
function promoCancelDialog(){ PROMO_FROM_SCAN=false; promoCloseModal(); }
function promoCloseModal(){
  const m=document.getElementById('promoModal');
  if(m){ m.classList.add('hidden'); m.classList.remove('flex'); }
}
function promoTapResult(enc){
  const bc=supDec(enc);
  const p=PRODUCTS.find(x=>x.barcode===bc)||null;
  const ex=PROMO_ITEMS.find(x=>x.barcode===bc)||null;
  if(!p&&!ex){ showToast('Item not found'); return; }
  promoOpenItemDialog(p,ex);
}
function promoOpenItemDialog(p,ex,presetPrice){
  PROMO_DIALOG_BC=(ex&&ex.barcode)||(p&&p.barcode)||'';
  const name=(p&&p.name)||(ex&&ex.name)||'';
  const appName=(p&&(p.appName||p.name))||(ex&&ex.appName)||'';
  const group=(p&&p.group)||(ex&&ex.group)||'';
  const cost=Number(p?p.cost:(ex&&ex.cost))||0;
  const mrp=Number(p?p.mrp:(ex&&ex.mrp))||0;
  const cf=p?String(p.cf==null?'':p.cf):String((ex&&ex.cf)||'');
  const unit=(p&&p.unit)||(ex&&ex.unit)||'';
  const owner=promoIsOwner();
  const priceVal=(presetPrice!=null&&presetPrice!=='')?presetPrice:(ex?ex.promo:'');
  const box=(label,val)=>'<div class="bg-slate-700 p-2 rounded-xl text-center min-w-0"><div class="text-slate-400 text-[11px]">'+label+'</div><b class="text-sm">'+escHtml(val)+'</b></div>';
  let html='<div class="font-black text-lg leading-tight">'+escHtml(name)+'</div>'
    +'<div class="text-xs text-slate-400 mt-0.5">'+escHtml(PROMO_DIALOG_BC)+(group?' • '+escHtml(group):'')+'</div>'
    +(appName&&appName!==name?'<div class="text-xs text-slate-400">App Name: '+escHtml(appName)+'</div>':'')
    +'<div class="grid grid-cols-4 gap-1.5 mt-3">'
    +box('Cost','AED '+cost.toFixed(2))+box('MRP','AED '+mrp.toFixed(2))
    +box('CF',cf||'-')+box('Unit',unit||'-')+'</div>';
  if(ex) html+='<div class="text-sm text-emerald-400 font-black mt-2">Promo AED '+Number(ex.promo||0).toFixed(2)+' • '+promoDiscount(ex).toFixed(1)+'% OFF</div>'
    +'<div class="text-xs text-emerald-400 font-bold mt-1">✓ IN PROMOTION LIST • Added by '
    +escHtml(ex.addedBy||ex.addedByEmail||'-')+(ex.addedAt?' • '+escHtml(promoFmtDate(ex.addedAt)):'')+'</div>';
  html+='<label class="block text-[11px] tracking-widest text-slate-400 font-bold mt-4 mb-1">PROMOTION PRICE (AED)</label>'
    +'<input id="promoPriceInput" type="number" inputmode="decimal" step="0.01" min="0" '
    +'data-cost="'+cost+'" data-mrp="'+mrp+'" value="'+escHtml(String(priceVal))+'" '
    +(owner?'disabled ':'')+'oninput="promoPricePreview()" onkeydown="if(event.key===\'Enter\'){event.preventDefault();promoSaveFromDialog(false);}" '
    +'placeholder="0.00" class="w-full bg-slate-700 border border-slate-600 rounded-2xl px-4 py-3 text-lg font-black outline-none focus:border-emerald-500 text-white placeholder:text-slate-500">'
    +'<div id="promoPriceHint" class="text-xs font-black mt-1.5 min-h-[16px]"></div>';
  if(owner){
    html+='<div class="w-full py-2.5 rounded-2xl font-black text-center text-sm mt-2" style="background:#fef3c7;color:#92400e;border:2px solid #f59e0b">👁 VIEW ONLY</div>'
      +'<button type="button" onclick="promoCloseModal()" class="w-full mt-2 py-3 rounded-2xl bg-slate-700 font-black">CLOSE</button>';
  }else{
    html+='<div class="flex gap-2 mt-2">'
      +'<button type="button" onclick="promoCancelDialog()" class="flex-1 py-3 rounded-2xl bg-slate-700 font-black">CANCEL</button>'
      +'<button type="button" onclick="promoSaveFromDialog(false)" class="flex-[2] py-3 rounded-2xl font-black" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">'
      +(ex?'UPDATE PROMOTION PRICE':'ADD TO PROMOTION LIST')+'</button></div>'
      +(ex&&promoCanRemove(ex)?'<button type="button" onclick="promoRemove(\''+supEnc(ex.barcode)+'\')" class="w-full mt-2 py-3 rounded-2xl font-black" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">✕ REMOVE FROM LIST</button>':'');
  }
  promoShowModal(html);
  promoPricePreview();
  if(!owner){
    const inp=document.getElementById('promoPriceInput');
    if(inp) setTimeout(()=>{ try{ inp.focus(); inp.select(); }catch(e){} },80);
  }
}
function promoPricePreview(){
  const inp=document.getElementById('promoPriceInput'), out=document.getElementById('promoPriceHint');
  if(!inp||!out) return;
  const promo=Number(inp.value), mrp=Number(inp.dataset.mrp)||0, cost=Number(inp.dataset.cost)||0;
  if(!promo||promo<=0){ out.textContent=''; return; }
  let t=mrp>0?('Discount '+((mrp-promo)/mrp*100).toFixed(1)+'% vs MRP'):'';
  const below=cost>0&&promo<cost;
  if(below) t+=(t?' • ':'')+'⚠ Below cost AED '+cost.toFixed(2);
  out.textContent=t;
  out.style.color=below?'#f87171':'#34d399';
}
function promoReopenDialog(){
  const bc=PROMO_DIALOG_BC;
  const p=PRODUCTS.find(x=>x.barcode===bc)||null;
  const ex=PROMO_ITEMS.find(x=>x.barcode===bc)||null;
  if(p||ex) promoOpenItemDialog(p,ex,PROMO_PENDING_PRICE);
  else promoCloseModal();
}
async function promoSaveFromDialog(ignoreBelowCost){
  if(promoIsOwner()){ ownerViewOnly(); return; }
  const bc=PROMO_DIALOG_BC;
  const p=PRODUCTS.find(x=>x.barcode===bc)||null;
  const ex=PROMO_ITEMS.find(x=>x.barcode===bc)||null;
  let promo;
  if(ignoreBelowCost){ promo=PROMO_PENDING_PRICE; }
  else{
    const inp=document.getElementById('promoPriceInput');
    promo=Number(inp&&inp.value);
    if(!promo||promo<=0){
      showToast('Enter Promotion Price');
      if(inp) inp.focus();
      return;
    }
    const cost=Number(p?p.cost:(ex&&ex.cost))||0;
    if(cost>0&&promo<cost){
      PROMO_PENDING_PRICE=promo;
      promoShowModal('<div class="font-black text-lg">⚠ PROMOTION PRICE BELOW COST</div>'
        +'<div class="text-sm text-slate-300 mt-2">Promotion Price <b class="text-white">AED '+promo.toFixed(2)
        +'</b> is below Cost <b class="text-white">AED '+cost.toFixed(2)+'</b> for '
        +escHtml((p&&p.name)||(ex&&ex.name)||bc)+'.</div>'
        +'<div class="flex gap-2 mt-4">'
        +'<button type="button" onclick="promoReopenDialog()" class="flex-1 py-3 rounded-2xl bg-slate-700 font-black">CANCEL</button>'
        +'<button type="button" onclick="promoSaveFromDialog(true)" class="flex-1 py-3 rounded-2xl font-black" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">IGNORE</button>'
        +'</div>');
      return;
    }
  }
  promoCloseModal();
  const _inp=document.getElementById('promoSearch');
  if(_inp){ _inp.value=''; promoSearchRender(); setTimeout(()=>{try{_inp.focus();}catch(e){}},50); }
  if(PROMO_FROM_SCAN){ PROMO_FROM_SCAN=false; setTimeout(()=>{ if(!PROMO_CAM_ON) promoToggleCamera(); },400); }
  promoMutate(items=>{
    const cur=items.find(x=>x.barcode===bc);
    if(cur){
      cur.promo=promo;
      if(p){ /* refresh master fields, keep adder + order */
        cur.name=p.name; cur.appName=p.appName||p.name||'';
        cur.group=p.group||''; cur.cost=Number(p.cost)||0; cur.mrp=Number(p.mrp)||0;
        cur.cf=String(p.cf==null?'':p.cf); cur.unit=p.unit||'';
      }
    }else{
      if(!p) throw new Error('Item not found - search again');
      items.push({barcode:bc, name:p.name, appName:p.appName||p.name||'',
        group:p.group||'', cost:Number(p.cost)||0, mrp:Number(p.mrp)||0,
        cf:String(p.cf==null?'':p.cf), unit:p.unit||'', promo:promo,
        addedBy:CURRENT_STAFF||HOME_EMAIL,
        addedByEmail:String(HOME_EMAIL||'').toLowerCase(),
        addedAt:Date.now(), order:items.length+1});
    }
  }, ex?'Promotion price updated':'Added to Promotion List');
}
/* ----- shared list ----- */
function renderPromotion(){
  const box=document.getElementById('promoList');
  if(!box) return;
  const owner=promoIsOwner(), admin=promoIsAdmin();
  const cnt=document.getElementById('promoCount');
  if(cnt) cnt.textContent=PROMO_ITEMS.length+' items';
  const note=document.getElementById('promoOwnerNote');
  if(note) note.classList.toggle('hidden',!owner);
  const clearBtn=document.getElementById('promoClearBtn');
  if(clearBtn){
    clearBtn.style.display=owner?'none':'';
    const n=PROMO_MARKED.size;
    clearBtn.textContent='CLEAR MARKED'+(n?' ('+n+')':'');
    clearBtn.disabled=!n;
    clearBtn.style.opacity=clearBtn.disabled?'0.45':'1';
  }
  ['promoExportBtn','promoShareBtn'].forEach(id=>{
    const b=document.getElementById(id);
    if(b){ b.disabled=!PROMO_ITEMS.length; b.style.opacity=b.disabled?'0.45':'1'; }
  });
  if(!PROMO_LOADED){
    box.innerHTML='<div class="text-center text-sm text-slate-400 font-bold py-6">Loading promotion list…</div>';
    return;
  }
  if(!PROMO_ITEMS.length){
    box.innerHTML='<div class="text-center text-sm text-slate-400 font-bold py-6">Promotion list is empty.<br>Search an item above and add it.</div>';
    return;
  }
  box.innerHTML=PROMO_ITEMS.map((it,i)=>{
    const enc=supEnc(it.barcode);
    const canRem=promoCanRemove(it);
    const marked=PROMO_MARKED.has(it.barcode);
    const disc=promoDiscount(it);
    const orderCtl=admin
      ? '<input type="number" inputmode="numeric" min="1" max="'+PROMO_ITEMS.length+'" value="'+(i+1)+'" '
        +'onchange="promoOrderInput(\''+enc+'\',this)" onclick="event.stopPropagation()" title="Order number" aria-label="Order number" '
        +'class="w-10 shrink-0 bg-slate-700 border border-slate-600 rounded-lg px-1 py-1.5 text-center font-black text-sm outline-none focus:border-emerald-500 text-white">'
      : '<span class="w-8 shrink-0 text-center font-black text-slate-300">'+(i+1)+'</span>';
    return '<div '+(admin?'draggable="true" ondragstart="promoDragStart(event,\''+enc+'\')" ondragover="promoDragOver(event)" ondrop="promoDrop(event,\''+enc+'\')" ondragend="PROMO_DRAG_BC=\'\'" ':'')
      +'class="bg-slate-800 border '+(marked?'border-red-400':'border-slate-700')+' rounded-2xl px-2.5 py-1.5 flex items-center gap-1.5">'
      +(owner?'':'<input type="checkbox" '+(marked?'checked ':'')+'onchange="promoToggleMark(\''+enc+'\',this.checked)" title="Mark" aria-label="Mark" class="w-5 h-5 shrink-0 accent-red-500">')
      +orderCtl
      +'<div class="flex-1 min-w-0 cursor-pointer" onclick="promoTapResult(\''+enc+'\')">'
      +'<div class="font-bold text-sm leading-tight truncate">'+escHtml(it.name)+'</div>'
      +'<div class="text-[11px] leading-tight truncate"><span class="text-slate-400">'+escHtml(it.barcode)+'</span>'
      +' <span class="text-emerald-400 font-black">• Promo AED '+Number(it.promo||0).toFixed(2)+'</span></div>'
      +'</div>'
      +'<button type="button" onclick="promoTapResult(\''+enc+'\')" class="shrink-0 px-3 py-1.5 rounded-full font-black text-[11px] bg-slate-700 border border-slate-600">VIEW</button>'
      +(admin?'<span class="shrink-0 text-slate-400 font-black cursor-grab px-1 text-base" title="Drag to change order">≡</span>':'')
      +'</div>';
  }).join('');
}
function promoToggleMark(enc,checked){
  const bc=supDec(enc);
  if(checked) PROMO_MARKED.add(bc); else PROMO_MARKED.delete(bc);
  renderPromotion();
}
function promoRemove(enc){
  const bc=supDec(enc);
  const it=PROMO_ITEMS.find(x=>x.barcode===bc);
  if(!it) return;
  if(!promoCanRemove(it)){
    showToast('Only the person who added this item or Admin can remove it');
    return;
  }
  PROMO_DIALOG_BC=bc;
  promoShowModal('<div class="font-black text-lg">REMOVE FROM PROMOTION LIST?</div>'
    +'<div class="text-sm text-slate-300 mt-2">'+escHtml(it.name)
    +' <span class="text-slate-500">('+escHtml(it.barcode)+')</span></div>'
    +'<div class="flex gap-2 mt-4">'
    +'<button type="button" onclick="promoCloseModal()" class="flex-1 py-3 rounded-2xl bg-slate-700 font-black">CANCEL</button>'
    +'<button type="button" onclick="promoRemoveConfirm()" class="flex-1 py-3 rounded-2xl font-black" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">REMOVE</button>'
    +'</div>');
}
async function promoRemoveConfirm(){
  const bc=PROMO_DIALOG_BC;
  promoCloseModal();
  await promoMutate(items=>{
    const idx=items.findIndex(x=>x.barcode===bc);
    if(idx<0) throw new Error('Item already removed');
    if(!promoCanRemove(items[idx]))
      throw new Error('Only the person who added this item or Admin can remove it');
    items.splice(idx,1);
  },'Removed from Promotion List');
}
function promoClearMarked(){
  if(promoIsOwner()){ ownerViewOnly(); return; }
  const marked=PROMO_ITEMS.filter(x=>PROMO_MARKED.has(x.barcode));
  if(!marked.length){ showToast('Mark items first'); return; }
  const removable=marked.filter(promoCanRemove);
  const excluded=marked.length-removable.length;
  if(!removable.length){
    promoShowModal('<div class="font-black text-lg">CANNOT CLEAR MARKED</div>'
      +'<div class="text-sm text-slate-300 mt-2">All '+marked.length+' marked item(s) were added by others. '
      +'Only the person who added an item, or Admin, can remove it.</div>'
      +'<button type="button" onclick="promoCloseModal()" class="w-full mt-4 py-3 rounded-2xl bg-slate-700 font-black">CLOSE</button>');
    return;
  }
  promoShowModal('<div class="font-black text-lg">CLEAR MARKED ITEMS?</div>'
    +'<div class="text-sm text-slate-300 mt-2">'+removable.length+' marked item(s) will be removed from the Promotion List.</div>'
    +(excluded?'<div class="text-sm font-bold mt-2" style="color:#fbbf24">⚠ '+excluded+' marked item(s) added by others will NOT be cleared.</div>':'')
    +'<div class="flex gap-2 mt-4">'
    +'<button type="button" onclick="promoCloseModal()" class="flex-1 py-3 rounded-2xl bg-slate-700 font-black">CANCEL</button>'
    +'<button type="button" onclick="promoClearMarkedConfirm()" class="flex-1 py-3 rounded-2xl font-black" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">CLEAR MARKED</button>'
    +'</div>');
}
async function promoClearMarkedConfirm(){
  promoCloseModal();
  let removed=0, excluded=0;
  const ok=await promoMutate(items=>{
    removed=0; excluded=0;
    const keep=[];
    items.forEach(it=>{
      if(PROMO_MARKED.has(it.barcode)){
        if(promoCanRemove(it)) removed++;
        else { excluded++; keep.push(it); }
      }else keep.push(it);
    });
    return {items:keep};
  });
  if(ok){
    PROMO_MARKED.clear();
    renderPromotion();
    showToast('Cleared '+removed+' item(s)'
      +(excluded?' • '+excluded+' item(s) added by others not cleared':''));
  }
}
/* ----- order change: Admin level only ----- */
async function promoMoveTo(bc,pos){
  if(!promoIsAdmin()){ showToast('Only Admin can change the order'); renderPromotion(); return; }
  await promoMutate(items=>{
    const idx=items.findIndex(x=>x.barcode===bc);
    if(idx<0) throw new Error('List changed - try again');
    const it=items.splice(idx,1)[0];
    const to=Math.max(0,Math.min(items.length,(Number(pos)||1)-1));
    items.splice(to,0,it);
  },'Order updated');
}
function promoOrderInput(enc,el){
  const pos=parseInt(el&&el.value,10);
  if(isNaN(pos)){ renderPromotion(); return; }
  promoMoveTo(supDec(enc),pos);
}
function promoDragStart(e,enc){
  PROMO_DRAG_BC=supDec(enc);
  try{ e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain',PROMO_DRAG_BC); }catch(err){}
}
function promoDragOver(e){
  e.preventDefault();
  try{ e.dataTransfer.dropEffect='move'; }catch(err){}
}
async function promoDrop(e,enc){
  e.preventDefault();
  const from=PROMO_DRAG_BC||((e.dataTransfer&&e.dataTransfer.getData('text/plain'))||'');
  PROMO_DRAG_BC='';
  const toBc=supDec(enc);
  if(!from||from===toBc) return;
  if(!promoIsAdmin()){ showToast('Only Admin can change the order'); return; }
  await promoMutate(items=>{
    const fi=items.findIndex(x=>x.barcode===from);
    const ti=items.findIndex(x=>x.barcode===toBc);
    if(fi<0||ti<0) throw new Error('List changed - try again');
    const it=items.splice(fi,1)[0];
    items.splice(ti,0,it);
  },'Order updated');
}
/* ----- EXPORT / SHARE: Excel only (Owner allowed) ----- */
function promoMakeExcelBlob(){
  const data=[['Order','Barcode','Item Name','App Name','Group','Cost','MRP','Promotion Price','Discount %','CF','Unit','Added By','Date']];
  PROMO_ITEMS.forEach((it,i)=>{
    data.push([i+1, String(it.barcode), it.name, it.appName, it.group,
      Number(it.cost)||0, Number(it.mrp)||0, Number(it.promo)||0,
      Number(promoDiscount(it).toFixed(2)), it.cf, it.unit,
      it.addedBy, promoFmtDate(it.addedAt)]);
  });
  const ws=XLSX.utils.aoa_to_sheet(data);
  for(let r=1;r<=PROMO_ITEMS.length;r++){
    const ref=XLSX.utils.encode_cell({r:r,c:1});
    if(ws[ref]){ ws[ref].t='s'; ws[ref].z='@'; }
  }
  ws['!cols']=[{wch:8},{wch:18},{wch:35},{wch:35},{wch:20},{wch:10},{wch:10},{wch:16},{wch:12},{wch:8},{wch:8},{wch:16},{wch:20}];
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Promotion List');
  const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
  return new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
async function promoExport(mode){
  if(!window.XLSX){ showToast('Excel failed to load. Check internet'); return; }
  try{ await loadPromotionList(); renderPromotion(); promoSearchRender(); }catch(e){ console.error(e); }
  if(!PROMO_ITEMS.length){ showToast('Promotion list is empty'); return; }
  let blob;
  try{ blob=promoMakeExcelBlob(); }
  catch(e){ console.error(e); showToast('Could not create Excel file. Try again'); return; }
  const name='wellmart-promotion-list-'+new Date().toISOString().slice(0,10)+'.xlsx';
  if(mode==='share') await shareBlob(blob,name);
  else downloadBlob(blob,name);
}
