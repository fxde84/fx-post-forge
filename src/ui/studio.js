// Bearbeitbare Plakate bleiben von Posting-Vorlagen und Motivpaketen getrennt.
const destDefaults={Instagram:0,Facebook:1,TikTok:2,X:4,WhatsApp:2}
const pixels=q=>q.w+'x'+q.h
const sizeLabel=q=>q.w+' × '+q.h
const localTime=iso=>new Date(iso).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})
const platformLabel=name=>name==='X'?'X (Twitter)':name==='PNG'?'Einzelbild':name
const elText=(name,text,cls='')=>{
 const el=document.createElement(name);el.className=cls;el.textContent=text;return el
}
let posterFiles=new Map(),historyRows=[],byMotif=new Map(),studioProblem=''
function readStudio(state){
 readDesigns(state.designs,state.designError)
 posterFiles=new Map();byMotif=new Map();historyRows=[]
 studioProblem=state.studioError||''
 for(const row of state.studio?.drafts||[]){
  try{
   const design=JSON.parse(row.payload)
   validateDesign(design)
   storeVersion({...row,design})
  }catch{studioProblem='Ein Entwurf ist beschädigt. Bitte prüfe Plakatstudio.json vor dem Speichern.'}
 }
 for(const row of state.studio?.exports||[])recordExport(row)
 if(studioProblem)notice(studioProblem)
}
function validateDesign(d){
 if(d?.schema!==1||!Object.hasOwn(themes,d.look.theme)||!Object.hasOwn(tops,d.look.top)||!Object.hasOwn(bottoms,d.look.bottom)||
   [d.head,d.foot].some(v=>v!=null&&!Object.hasOwn(kit.styles,v))||
   !Array.isArray(d.labels)||d.labels.length!==5||d.labels.some(s=>typeof s!=='string'||s.length>200)||
   !Array.isArray(d.fonts)||d.fonts.length!==5||!d.frame||!d.inks)throw Error('Entwurfsformat')
 checkBorders(d.look)
 for(const f of d.fonts){
  if(!f||typeof f!=='object'||(f.family!=null&&typeof f.family!=='string'))throw Error('Schrift')
  for(const k of ['fontSize','stroke','spacing','leading'])if(f[k]!=null&&(!Number.isFinite(f[k])||Math.abs(f[k])>600))throw Error('Schriftgröße')
 }
 for(const k of poseNames){
  const s=d.pose[k]
  if(!s||['a','b','c','d','dx','dy','amount'].some(f=>!Number.isFinite(s[f]))||Math.abs(s.amount)>100)throw Error('Position')
 }
}
function storeVersion(row){
 if(!posterFiles.has(row.id))posterFiles.set(row.id,new Map())
 posterFiles.get(row.id).set(row.size,row)
}
function recordExport(row){
 historyRows.push(row)
 if(!byMotif.has(row.id))byMotif.set(row.id,[])
 byMotif.get(row.id).push(row)
}
const savedFor=v=>Array.from(posterFiles.get(v.id)?.values()||[]).sort((a,b)=>b.saved.localeCompare(a.saved))
const savedVersion=(v,q)=>posterFiles.get(v.id)?.get(pixels(q))
const exportedFor=v=>byMotif.get(v.id)||[]
function matchesStudio(v,status){
 const rows=exportedFor(v)
 return status==='Mit Entwurf'?!!savedFor(v).length:status==='Exportiert'?!!rows.length:
  status==='Noch nicht exportiert'?!rows.length&&!studioProblem:status==='Gepostet'&&rows.some(r=>r.posted)
}
function studioBadge(b,v){
 const rows=exportedFor(v),saved=savedFor(v).length
 const posted=rows.filter(r=>r.posted).length
 const text=[saved?'Entwurf':'',rows.length?rows.length+'× exportiert':'',posted?posted+'× gepostet':''].filter(Boolean).join(' · ')
 if(text){b.append(elText('span',text,'studioBadge'));b.title+=' · '+text;b.setAttribute('aria-label',b.title)}
}
function snapshot(d,q){
 const {look,labels,template,custom,frame,fonts,inks}=d
 return structuredClone({schema:1,look,labels,template,custom,frame,fonts,inks,head:d.head??null,foot:d.foot??null,pose:poseOf(d,q)})
}
function rememberDesign(d,q){
 d.layouts[pixels(q)]=snapshot(d,q)
}
function adaptDesign(d,from,to){
 return scaleDesign(snapshot(d,from),from,to)
}
function scaleDesign(copy,from,to){
 const a=designGeometry(from,copy.look),b=designGeometry(to,copy.look)
 for(const [k,s] of Object.entries(copy.pose)){
  if(k==='photo'&&s.mode===3){
   s.dx*=to.w/from.w;s.dy*=to.h/from.h
   continue
  }
  const top=k==='head'||+k<3
  s.dx*=k==='photo'?b.w/a.w:b.sx/a.sx
  s.dy*=k==='photo'?b.height/a.height:top?b.top/a.top:b.bottom/a.bottom
 }
 return copy
}
function workingCopy(v){
 if(drafts.has(v))return drafts.get(v)
 const d=fresh(v)
 d.layouts={};d.baselines={};d.plan=[]
 for(const row of savedFor(v))d.layouts[row.size]=row.design
 const latest=savedFor(v)[0]
 if(latest)d.i=Math.max(0,v.variants.findIndex(q=>pixels(q)===latest.size))
 drafts.set(v,d);return d
}
function switchDesign(v,d,i,override){
 const q=v.variants[i],from=v.variants[d.i]
 const layout=override||d.layouts[pixels(q)]||adaptDesign(d,from,q)
 const {pose,schema,...fields}=structuredClone(layout)
 delete d.custom
 Object.assign(d,fields)
 d.positions={[q.h]:pose};d.i=i;d.loaded=true
 head=d.head;foot=d.foot
 // Die automatisch angepasste Erstansicht ist noch keine Bearbeitung.
 d.baselines[pixels(q)]??=JSON.stringify(snapshot(d,q))
}
function hasUnsavedChanges(){
 for(const [v,d] of drafts){
  if(postingChanged(v,d))return true
  for(const [key,original] of Object.entries(d.baselines)){
   const q=v.variants[d.i]
   const design=key===pixels(q)?snapshot(d,q):d.layouts[key]
   if(design&&JSON.stringify(design)!==original)return true
  }
 }
 return false
}
function draftButtons(v,container,open){
 container.replaceChildren()
 for(const q of v.variants){
  const file=savedVersion(v,q);if(!file)continue
  const b=btn(q.ratio+' · '+q.h,()=>open(v.variants.indexOf(q)))
  b.title='Gespeichert am '+localTime(file.saved)
  mark(b,!studio.hidden&&current===v&&q===x)
  container.append(b)
 }
}
function updateDraftPanel(){
 const saved=savedVersion(current,x)
 const same=saved&&JSON.stringify(snapshot(draft,x))===saved.payload
 id('reloadDraft').disabled=!saved||same
 id('keepDraft').disabled=!!studioProblem||!!same
 id('draftState').textContent=x.ratio+' · '+(same?'Gespeichert':saved?'Geändert':'Nicht gespeichert')
 id('draftState').title=saved?localTime(saved.saved):''
 id('draftState').classList.toggle('saved',!!same)
 id('keepDraft').textContent=same?'Gespeichert ✓':'Entwurf speichern'
 draftButtons(current,id('draftChoices'),selectFormat)
}
async function keepDraft(){
 const v=current,q=x,d=draft,design=snapshot(d,q)
 validateDesign(design)
 id('keepDraft').disabled=true
 try{
  const row=await rpc('draft',{id:v.id,size:pixels(q),payload:JSON.stringify(design)})
  if(drafts.get(v)!==d)return
  storeVersion({...row,design})
  d.baselines[row.size]=row.payload
  if(studio.hidden)refresh()
  if(current===v&&draft===d){
   if(!studio.hidden)showFormats()
   notice('Entwurf gespeichert · '+sizeLabel(q)+' px')
  }
 }finally{if(!studio.hidden)updateDraftPanel()}
}
id('keepDraft').onclick=keepDraft
id('reloadDraft').onclick=()=>{
 const file=savedVersion(current,x)
 if(file&&confirm('Ungespeicherte Änderungen für dieses Format verwerfen und den gespeicherten Stand laden?')){
  switchDesign(current,draft,draft.i,file.design);updatePoster()
 }
}
const exportCaption=()=>draft.plan.length?'Exportieren · '+draft.plan.length+(draft.plan.length===1?' Ziel':' Ziele'):'Exportieren'
let planning=null,exporting=false
function targets(){
 const results=[]
 for(const row of id('targetRows').children){
  if(!row.querySelector('input').checked)continue
  for(const chip of row.querySelectorAll('[aria-pressed=true]'))results.push({platform:row.dataset.platform,i:+chip.dataset.i})
 }
 return results
}
function showTargets(v,deliver=false){
 if(!v)return
 const d=drafts.get(v),rows=exportedFor(v),saved=savedFor(v)
 const platform=id('platform').value
 const plan=d?.plan?.length?d.plan:!deliver&&platform?[{platform,i:v.variants.findIndex(matching)}]:[]
 planning={v,deliver}
 id('destTitle').textContent=deliver?'PNG exportieren':'Plattformen wählen'
 id('destLabel').textContent=rows.length?'Plattformen · ✓ schon exportiert':'Wo möchtest du posten?'
 id('destImage').src=v.gallery;id('destName').textContent=v.title
 id('destHistory').textContent=[v.cat,rows.length?rows.length+'× exportiert · zuletzt '+localTime(rows.at(-1).time):'Kein Export im Archiv',rows.some(r=>r.posted)?'Bereits gepostet':''].filter(Boolean).join(' · ')
 id('prepare').hidden=deliver;id('deliver').hidden=!deliver
 id('savedList').hidden=deliver||!saved.length
 draftButtons(v,id('savedList'),i=>beginEditing(i))
 if(saved.length)id('savedList').prepend(elText('span','Entwurf öffnen'))
 id('sizeHelp').textContent='Der Feed ist die Liste der Beiträge beim Scrollen. 3:4 und 4:5 eignen sich beide für Fotos darin. Die Beispiele helfen bei der Wahl. Zeige auf ein Format für weitere Tipps.'
 id('targetRows').replaceChildren()
 for(const [name,best] of Object.entries(destDefaults)){
  const line=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input')
  line.dataset.platform=name
  check.type='checkbox';check.checked=plan.some(t=>t.platform===name)
  label.append(check,platformLabel(name));line.append(label)
  const list=document.createElement('div')
  v.variants.forEach((q,i)=>{
   if(!q.platforms.includes(name))return
   const b=btn(q.ratio,()=>{
    if(!check.checked){check.checked=true;for(const c of list.children)mark(c,false)}
    mark(b,b.getAttribute('aria-pressed')!=='true')
    if(!list.querySelector('[aria-pressed=true]'))check.checked=false
    updateTargets()
   })
   b.dataset.i=i;describeFormat(b,q,name,id('sizeHelp'))
   const used=rows.filter(r=>r.platform===name&&r.size===pixels(q))
   if(used.length){
    b.append(elText('b','✓'))
    b.title+=' · '+used.length+'× exportiert'+(used.some(r=>r.posted)?' · gepostet':'')
   }
   mark(b,plan.some(t=>t.platform===name&&t.i===i))
   list.append(b)
  })
  check.onchange=()=>{
   const prefer=deliver&&x.platforms.includes(name)?draft.i:best
   if(check.checked&&!list.querySelector('[aria-pressed=true]'))mark(list.querySelector('[data-i="'+prefer+'"]'),true)
   updateTargets()
  }
  line.append(list);id('targetRows').append(line)
 }
 id('fileStem').value=d?.stem??v.title.slice(0,52)
 id('addDate').checked=d?.dated??false
 id('sameDesign').checked=false
 id('exportProgress').textContent=''
 id('repeatOK').checked=false
 updateTargets()
 id('destinations').showModal();id('destinations').scrollTop=0
}
function beginEditing(index){
 const {v}=planning,d=workingCopy(v)
 d.plan=targets()
 id('destinations').close()
 openEditor(v,index??d.plan[0]?.i)
}
id('startEditing').onclick=()=>beginEditing()
id('clearTargets').onclick=()=>{
 for(const box of id('targetRows').querySelectorAll('input'))box.checked=false
 for(const chip of id('targetRows').querySelectorAll('button'))mark(chip,false)
 updateTargets()
}
function jobsForExport(){
 const plan=targets()
 if(!plan.length)plan.push({platform:'PNG',i:draft.i})
 const date=new Date(),datePart=[date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
 const stem=id('fileStem').value.replace(/[^\p{L}\p{N}._ -]/gu,'-').replace(/^[. ]+|[. ]+$/g,'')||'Plakat'
 return plan.map(({platform,i})=>{
  const q=current.variants[i],size=pixels(q)
  const title=[id('addDate').checked?datePart:'',stem,platform==='PNG'?'':platform,size].filter(Boolean).join('-')
  const last=exportedFor(current).filter(r=>r.platform===platform&&r.size===size).at(-1)
  return {platform,i,q,size,title,last}
 })
}
function updateTargets(reset=true){
 if(!planning)return
 const n=targets().length
 id('clearTargets').disabled=!n
 id('startEditing').textContent=n?'Im Editor öffnen · '+n+(n===1?' Ziel':' Ziele'):'Ohne Auswahl öffnen'
 if(!planning.deliver)return
 if(reset===true){id('repeatOK').checked=false;id('exportProgress').textContent=''}
 const jobs=jobsForExport(),repeated=jobs.some(j=>j.last)
 id('sameDesignLine').hidden=!jobs.some(j=>j.i!==draft.i&&draft.layouts[j.size])
 id('filePreview').replaceChildren()
 for(const job of jobs){
  const line=document.createElement('div')
  const origin=job.i===draft.i?'Aktuell':!id('sameDesign').checked&&draft.layouts[job.size]?'Eigene Fassung':'Automatisch angepasst'
  line.append(elText('span',job.title+'.png'),elText('small',job.last?'Schon exportiert · '+localTime(job.last.time):origin,job.last?'repeat':''))
  id('filePreview').append(line)
 }
 id('repeatRow').hidden=!repeated
 id('runExport').disabled=exporting||!!studioProblem||(repeated&&!id('repeatOK').checked)
 id('runExport').textContent=jobs.length===1?'1 PNG speichern':jobs.length+' PNGs speichern'
 id('exportHint').textContent=studioProblem||((n?'':'Ohne Auswahl wird nur das aktuelle Format gespeichert. ')+'Gleiche Dateinamen erhalten eine Nummer. Zielordner: '+id('outPath').textContent)
}
id('fileStem').oninput=id('addDate').onchange=id('sameDesign').onchange=()=>updateTargets(false)
id('repeatOK').onchange=()=>updateTargets(false)
id('targetRows').onkeydown=e=>{if(e.key==='Enter')e.stopPropagation()}
id('destinations').oncancel=e=>{if(exporting)e.preventDefault()}
function exportSource(){
 const copy=document.createElement('canvas')
 copy.width=x.w;copy.height=x.h
 copy.getContext('2d').drawImage(id('surface'),0,0)
 return {v:current,d:structuredClone(draft),active:x,image:copy,same:id('sameDesign').checked,defaults:baseLabels(current)}
}
async function exportCanvas(q,source=exportSource()){
 const {v,d,active,image,same,defaults}=source
 if(q===active)return image
 const design=(!same&&d.layouts[pixels(q)])||adaptDesign(d,active,q)
 const fallback=standardColor(design,v)
 const look={...design.look,fonts:design.fonts,inks:design.inks}
 const layers=await buildLayers(q,v,design.head||fallback,design.foot||fallback,posterLabels(design),defaults,design.frame,look)
 return arrange(layers,design.pose,document.createElement('canvas'))
}
async function runExport(){
 if(exporting||id('runExport').disabled)return
 const jobs=jobsForExport(),box=id('destinations'),progress=id('exportProgress')
 if(jobs.some(j=>j.last)&&!id('repeatOK').checked)return
 draft.plan=targets();draft.stem=id('fileStem').value;draft.dated=id('addDate').checked
 showFormats()
 id('saveMix').textContent=exportCaption()
 const source=exportSource()
 exporting=true;box.setAttribute('closedby','none')
 const enabled=Array.from(box.querySelectorAll('input:enabled,button:enabled'))
 enabled.forEach(el=>el.disabled=true)
 const finished=[]
 try{
  for(const job of jobs){
   progress.textContent='Speichere '+(finished.length+1)+' von '+jobs.length+' …'
   const blob=await poseBlob(await exportCanvas(job.q,source))
   const payload=await new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(Error('PNG kann nicht gelesen werden.'));reader.readAsDataURL(blob)
   })
   const entry=await rpc('png',{id:source.v.id,size:job.size,platform:job.platform,title:job.title,payload})
   recordExport(entry);finished.push(entry)
  }
  box.close()
  notice((finished.length===1?finished[0].filename:finished.length+' PNGs')+' gespeichert · '+id('outPath').textContent)
 }catch(e){
  updateTargets()
  progress.textContent=finished.length+' von '+jobs.length+' gespeichert. '+e.message
 }finally{
  exporting=false;box.removeAttribute('closedby')
  enabled.forEach(el=>el.disabled=false)
  if(box.open)updateTargets(false)
 }
}
id('runExport').onclick=runExport
function paintArchive(){
 const query=norm(id('archiveQuery').value.trim()),net=id('archivePlatform').value,status=id('archiveStatus').value
 const visible=new Map(data.map(v=>[v.id,v]))
 const rows=historyRows.filter(r=>{
  const v=visible.get(r.id)
  return v&&(!net||net===r.platform)&&(!status||(status==='posted')===!!r.posted)&&norm([v.title,v.cat,r.filename,r.size,r.platform].join(' ')).includes(query)
 }).reverse()
 const list=id('archiveRows');list.replaceChildren()
 const count=new Set(rows.map(r=>r.id)).size
 id('archiveCount').textContent=studioProblem||(rows.length?rows.length+(rows.length===1?' Datei · ':' Dateien · ')+count+(count===1?' Motiv':' Motive')+' · Neueste zuerst':'Keine passenden Exporte in dieser Bibliothek.')
 let offset=0
 function page(){
  for(const r of rows.slice(offset,offset+60)){
   const v=visible.get(r.id),article=document.createElement('article')
   const info=document.createElement('div')
   info.append(elText('strong',v.title),elText('span',platformLabel(r.platform)+' · '+r.size.replace('x',' × ')+' px · '+localTime(r.time)),elText('small',r.filename))
   const label=document.createElement('label'),check=document.createElement('input')
   label.className='toggle';check.type='checkbox';check.checked=!!r.posted
   label.title=r.posted?'Markiert am '+localTime(r.posted):'Als gepostet markieren'
   check.onchange=async()=>{
    check.disabled=true
    try{
     Object.assign(r,await rpc('posted',{key:r.key,posted:check.checked}))
     paintArchive()
    }catch(e){check.checked=!!r.posted;notice(e.message)}
    finally{check.disabled=false}
   }
   label.append(check,'Gepostet')
   const thumbnail=btn('',()=>{
    id('archImage').src=img.src
    id('archName').textContent=r.filename+(img.dataset.original?' · Originalmotiv':'')
    id('archPhoto').showModal()
   },'thumbnail')
   thumbnail.title='Vorschau öffnen'
   const img=new Image()
   img.alt=v.title;img.loading='lazy'
   const original=()=>{img.onerror=null;img.dataset.original='true';img.src=v.gallery;thumbnail.title='Originalmotiv ansehen'}
   if(r.preview){img.onerror=original;img.src='/vorschau/'+r.key}
   else original()
   thumbnail.append(img);article.append(thumbnail,info,label);list.append(article)
  }
  offset+=60
  if(rows.length>offset){
   const more=btn('Weitere anzeigen',()=>{more.remove();page()},'under');list.append(more)
  }
 }
 page()
}
for(const name of ['',...Object.keys(destDefaults),'PNG'])id('archivePlatform').add(new Option(name?platformLabel(name):'Alle Plattformen',name))
id('archiveQuery').oninput=id('archivePlatform').onchange=id('archiveStatus').onchange=paintArchive
id('goarchive').onclick=()=>{
 id('archiveQuery').value=id('archivePlatform').value=id('archiveStatus').value=''
 paintArchive();id('archive').showModal();id('archiveRows').scrollTop=0
}
id('archive').onclose=()=>{if(studio.hidden)refresh()}

id('archPhoto').onclick=()=>id('archPhoto').close()
