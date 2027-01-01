let profile={color:'indigo',examples:true},chosenColor='indigo',seq=0,toastTimer
let topicNames=[],libraryItems=[],selectedTopic='',preview=null,loadSerial=0
let readingImport=false,committing=false
const messages=new Map()
function rpc(action,properties={}){
 return new Promise((resolve,reject)=>{
  const n=++seq
  messages.set(n,{resolve,reject})
  window.chrome.webview.postMessage({seq:n,action,...properties})
 })
}
window.chrome.webview.addEventListener('message',({data:reply})=>{
 const callbacks=messages.get(reply.seq)
 if(!callbacks)return
 messages.delete(reply.seq)
 if(reply.error)callbacks.reject(Error(reply.error))
 else callbacks.resolve(reply.value)
})
function notice(text){
 const box=id('toast')
 const target=Array.from(document.querySelectorAll('dialog[open]')).at(-1)||document.body
 target.append(box);box.textContent=text;box.hidden=false
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,6500)
}
window.addEventListener('unhandledrejection',e=>notice(e.reason.message||String(e.reason)))
function asset(key){return key}
function updateStatus(){
 id('summary').textContent=data.length?data.length+' '+(data.length===1?'Motiv':'Motive')+' · '+data.reduce((sum,v)=>sum+v.sets.length,0)+' Textvorlagen'+(data.every(v=>v.sample)?' · Beispielbibliothek':''):'Deine Bibliothek ist leer. Importiere ein Bild oder ein Motivpaket.'
 id('pack').disabled=!data.length
 id('empty').hidden=(!data.length&&!game)||!!shown.length
 id('empty').firstChild.textContent=game&&!data.some(m=>m.cat===game)?'Hier sind noch keine Motive sichtbar. Mit „Motive importieren“ kannst du diesem Thema Bilder hinzufügen. ':
  id('state').value==='Mit Entwurf'?'Keine gespeicherten Entwürfe für diese Auswahl. ':'Keine Bilder für diese Auswahl. '
}
function withoutChannel(text,link=record.channel.url){
 return link?text.split(/\r?\n/).filter(line=>line.trim()!==link).join('\n'):text
}
function withChannel(text){
 return [withoutChannel(text),record.channel.url].filter(Boolean).join('\n')
}
const captionOnly=text=>text.replace(/(?:^| )Aufschrift „.*“\.$/s,'')
function postingChanged(v,d){
 return d.texts.some((set,i)=>[0,1,3].some(j=>set[j]!==v.sets[i][j])||
  (d.manual?.has(i)&&captionOnly(set[2])!==v.caption))
}
function asSets(m){
 return m.posts.map(([post,short,sticker])=>[withChannel(post),withChannel(short),m.caption||'',sticker])
}
function createMotif(m,index){
 const url='/bilder/'+m.id
 const variants=formats.map(([w,h,ratio,use,...platforms])=>({
  name:m.title+'-'+w+'x'+h+'.png',w,h,ratio,use,platforms,img:url
 }))
 const sets=asSets(m)
 return {...m,n:index+1,sets,texts:sets[0],variants,kind:'raw',gallery:url,state:m.sample?'Beispiel':'Aktiv',
  caption:m.caption||'',palette:Object.hasOwn(record.kit.styles,m.palette)?m.palette:'Allianz'}
}
function populate(state,changeLibrary=false,updatedTexts=new Set()){
 if(changeLibrary){
  leaveStudio()
  drafts.clear();cache.clear();current=null;draft=null;x=null;planning=null
  preview=null;loadSerial++;liveLayers=null;boxes={};past=[];future=[]
  activePiece='';selectedSide='head';proposed=null;pickedDesign=null;previewSeq++
 }
 const editing=!studio.hidden,lastId=current?.id
 const filters=Object.fromEntries(['query','platform','type','state','sort'].map(k=>[k,id(k).value]))
 readStudio(state)
 const oldLink=record.channel.url
 // Auch vorübergehend ausgeblendete Beispiele behalten ihre Arbeitsfassung.
 const previous=new Map(Array.from(drafts,([v,draft])=>[v.id,{labels:baseLabels(v),draft}]))
 profile=state.profile;document.body.dataset.color=profile.color
 libraryItems=state.items
 topicNames=unique([...(state.topics||[]),...state.items.map(m=>m.cat)]).sort(compare)
 record.channel.url=profile.twitch?'https://www.twitch.tv/'+profile.twitch:''
 id('identity').textContent=profile.nick||profile.twitch||'Profil einrichten'
 id('profile').title=id('identity').textContent
 id('profile').setAttribute('aria-label','Profil · '+id('identity').textContent)
 id('avatar').textContent=Array.from(profile.nick||profile.twitch||'P')[0].toLocaleUpperCase('de')
 id('rootPath').textContent=state.root;id('outPath').textContent=state.output
 data.length=0;drafts.clear();current=null;layerCache=null
 for(const m of state.items){
  const hidden=m.sample&&!profile.examples
  if(hidden&&!previous.has(m.id))continue
  const v=createMotif(m,data.length),old=previous.get(m.id)
  if(old?.draft){
   const d=old.draft,defaults=baseLabels(v)
   const adapt=(design,key)=>{
    if(!design||posterFiles.get(v.id)?.has(key))return
    for(const i of [0,4]){
     if(design.look.blank&&!design.labels[i])continue
     if(design.labels[i]===old.labels[i])design.labels[i]=defaults[i]
    }
   }
   adapt(d,pixels(v.variants[d.i]))
   for(const [key,original] of Object.entries(d.baselines)){
    const baseline=JSON.parse(original)
    adapt(baseline,key);adapt(d.layouts[key],key);adapt(d.previous?.[key],key)
    d.baselines[key]=JSON.stringify(baseline)
   }
   if(updatedTexts.has(m.id)){
    d.texts=v.sets.map(row=>row.slice());d.manual=new Set();d.j=0
   }else if(oldLink!==record.channel.url)for(const set of d.texts)for(const j of [0,1]){
    set[j]=withChannel(withoutChannel(set[j],oldLink))
   }
   drafts.set(v,d)
  }
  if(!hidden)data.push(v)
 }
 current=data.find(v=>v.id===lastId)||null
 if(!current||!drafts.has(current)){
  if(editing)leaveStudio()
  current=null;draft=null;x=null
 }
 if(current){
  draft=drafts.get(current);x=current.variants[draft.i]
  id('activeTopic').title=id('activeTopic').textContent=current.cat
  id('linkMix').disabled=!profile.twitch
  originals();showLabels();setupPosting(current);syncTools()
 }
 if(editing&&current){
  options()
  for(const [k,value] of Object.entries(filters))id(k).value=value
  refresh()
  id('prior').disabled=id('after').disabled=shown.length<2
  render()
 }else reset()
}
function swatch(k){
 chosenColor=k;document.body.dataset.color=k
 for(const el of id('swatches').children)mark(el,el.dataset.key===k)
}
function updateLinkHint(){
 const t=twitchName()
 id('urlHint').textContent=t?'https://www.twitch.tv/'+t:'Optional. Die App ergänzt den Link im Post und Kurztext.'
}
function twitchName(){return id('twitch').value.trim().replace(/^(?:https?:\/\/)?(?:www\.)?twitch\.tv\//i,'').replace(/^@/,'').replace(/\/$/,'').toLowerCase()}
async function exportText(payload,title){notice('Gespeichert unter '+await rpc('txt',{title:title.replace(/\.txt$/i,''),payload}))}
async function saveOriginal(m){notice('Gespeichert unter '+await rpc('original',{id:m.id,title:m.title}))}
const cleanName=s=>s.normalize().trim().replace(/\s+/g,' ')
function selectTopic(name){
 game=topicNames.includes(name)?name:''
 refresh()
 const list=id('gameList'),b=list.querySelector('[aria-pressed=true]')
 if(b)list.scrollLeft=b.offsetLeft-list.offsetLeft-(list.clientWidth-b.offsetWidth)/2
}
function paintTopics(name){
 selectedTopic=topicNames.includes(name)?name:topicNames[0]||''

 id('topicGrid').hidden=!selectedTopic
 id('noTopics').hidden=!!selectedTopic
 const list=id('topicList')
 list.replaceChildren()
 for(const t of topicNames){
  const b=btn(t,()=>paintTopics(t)),count=document.createElement('span')
  count.textContent=libraryItems.filter(m=>m.cat===t).length
  b.append(count);mark(b,t===selectedTopic);list.append(b)
 }
 if(!selectedTopic)return
 list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
 const rows=libraryItems.filter(m=>m.cat===selectedTopic)
 id('renameName').value=selectedTopic
 id('memberCount').textContent=rows.length+(rows.length===1?' Motiv':' Motive')
 id('deleteTopic').disabled=!!rows.length
 id('deleteTopic').title=rows.length?'Verschiebe zuerst alle Motive.':'Leeres Thema löschen'
 const others=topicNames.filter(t=>t!==selectedTopic)
 const canMove=!!rows.length&&!!others.length
 id('moveRow').hidden=id('selectAll').hidden=!canMove
 id('moveTo').replaceChildren(new Option('Zielthema wählen …',''),...others.map(t=>new Option(t,t)))
 id('members').replaceChildren(...rows.map(m=>{
  const label=document.createElement('label'),check=document.createElement('input'),im=new Image(),title=document.createElement('span')
  check.type='checkbox';check.value=m.id;check.hidden=!canMove
  im.loading='lazy';im.src='/bilder/'+m.id;im.alt=''
  title.textContent=m.title+(m.sample&&!profile.examples?' (ausgeblendet)':'')
  label.append(check,im,title);return label
 }))
 id('topicInfo').textContent=!rows.length?'Dieses Thema ist leer. Öffne es, um direkt hinein zu importieren.':!canMove?'Lege oben ein weiteres Thema an, um Motive zu verschieben.':'Beim Verschieben bleiben Plakattitel und Texte erhalten.'
 updateMove()
}
const checkedItems=()=>Array.from(id('members').querySelectorAll('input:checked'),box=>box.value)
function updateMove(){
 const n=checkedItems().length
 id('selectAll').textContent=n&&n===id('members').childElementCount?'Auswahl aufheben':'Alle wählen'
 id('moveItems').disabled=!n||!id('moveTo').value
 id('moveItems').textContent=n?n+' verschieben':'Verschieben'
}
async function changeTopic(action,category='',ids=[]){
 const old=selectedTopic,active=game
 const next=await rpc(action,{title:old,category,ids})
 populate(next)
 selectTopic(action==='topicRename'&&active===old?category:active)
 paintTopics(action==='topicRemove'?'':category)
 if(action==='topicAdd')id('topicName').value=''
}
function setupTopics(){
 id('manage').onclick=()=>{
  id('topicName').value='';id('topics').showModal();paintTopics(game)
 }
 id('createTopic').onsubmit=e=>{e.preventDefault();return changeTopic('topicAdd',cleanName(id('topicName').value))}
 id('renameTopic').onsubmit=e=>{e.preventDefault();return changeTopic('topicRename',cleanName(id('renameName').value))}
 id('members').onchange=id('moveTo').onchange=updateMove
 id('selectAll').onclick=()=>{
  const all=id('members').querySelectorAll('input'),select=checkedItems().length!==all.length
  for(const c of all)c.checked=select
  updateMove()
 }
 id('moveItems').onclick=()=>changeTopic('topicMove',id('moveTo').value,checkedItems())
 id('deleteTopic').onclick=()=>{
  if(confirm('Leeres Thema „'+selectedTopic+'“ löschen?'))return changeTopic('topicRemove')
 }
 id('showTopic').onclick=()=>{id('topics').close();reset();selectTopic(selectedTopic)}
}
function destination(){
 const create=!id('newCategory').hidden
 const category=create?cleanName(id('newCategory').value):id('category').value
 const duplicate=create&&topicNames.some(t=>t.toUpperCase()===category.toUpperCase())
 const ready=!create||!!category&&!duplicate
 const hint=id('destinationHint')
 hint.textContent=duplicate?'Dieses Thema gibt es schon. Wähle es in der Liste aus.':
  create?'Das Thema wird beim Übernehmen der neuen Motive angelegt.':
  category?'Alle neuen Motive kommen in das Thema „'+category+'“.':
  'Jedes Bild behält sein Thema aus Texte.json. Fehlt es, gilt der Unterordner, sonst „Allgemein“.'
 hint.classList.toggle('warn',duplicate)
 if(preview){
  for(const {m,label} of preview.labels)label.textContent='→ '+(category||(create?'Neues Thema':m.cat))
  const {rows,updates}=preview
  id('commit').disabled=!preview.ready||(!rows.length&&!id('updateTexts').checked)||(rows.length&&!ready)
  id('commit').textContent=rows.length?'Motive übernehmen':updates.length?'Texte aktualisieren':'Keine neuen Motive'
 }
 return {create,category}
}
function setCreating(create){
 id('newCategory').hidden=!create;id('category').hidden=create
 id('targetLabel').htmlFor=create?'newCategory':'category'
 id('targetLabel').textContent=create?'Neues Thema für diesen Import':'Ziel für neue Motive'
 id('addDuringImport').textContent=create?'Zur Auswahl':'+ Neues Thema'
 if(create)id('newCategory').focus()
 destination()
}
function importBusy(){
 id('zip').disabled=id('folder').disabled=readingImport||committing
 id('load').querySelector('[data-close]').disabled=committing
 id('load').setAttribute('closedby',committing?'none':'closerequest')
}
async function importPreview(mode){
 if(readingImport||committing)return
 const token=++loadSerial
 readingImport=true;importBusy()
 try{await readPreview(mode,token)}
 finally{
  try{if(token!==loadSerial)await rpc('cancel')}
  finally{readingImport=false;importBusy()}
 }
}
async function readPreview(mode,token){
 const rev=id('review')
 preview=null;rev.hidden=true;id('matches').replaceChildren()
 const choice=await rpc(mode)
 if(!choice||token!==loadSerial)return
 const {rows,duplicates,plain,updates}=choice
 preview={rows,updates,labels:[],ready:false}
 const heading=rows.length+' neu'+(duplicates?' · '+duplicates+' schon vorhanden':'')+(plain?' · Allgemeine Vorlagen':'')+(updates.length?' · '+updates.length+' aktualisierbar':'')
 id('match').textContent=heading
 rev.hidden=false;id('commit').disabled=true
 id('updateLine').hidden=!updates.length
 id('updateTexts').checked=false;id('updateTexts').disabled=true
 id('existingHint').hidden=!duplicates&&!updates.length
 for(const m of [...rows,...updates]){
  const line=document.createElement('div'),image=new Image(),label=document.createElement('span')
  image.src='/bilder/'+m.id
  const existing=updates.includes(m),topic=document.createElement('strong')
  label.textContent=(existing?'Aktualisierung · ':'')+m.fileName+' · '+m.posts.length+(m.posts.length===1?' Vorlage':' Vorlagen')
  if(existing)topic.textContent='→ '+libraryItems.find(v=>v.id===m.id).cat
  else{preview.labels.push({m,label:topic});topic.textContent='→ '+(id('newCategory').hidden?id('category').value||m.cat:id('newCategory').value)}
  label.append(topic)
  line.append(image,label);id('matches').append(line)
  try{await image.decode()}catch{if(token!==loadSerial)return;throw Error('Das Bild „'+m.fileName+'“ lässt sich nicht öffnen.')}
  if(token!==loadSerial)return
  if(image.naturalHeight*image.naturalWidth>48000000)throw Error('Bild zu groß: '+m.fileName)
 }
 id('updateTexts').disabled=false
 preview.ready=true;destination()
}
function initApp(){
 setupTopics()
 for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close()
 for(const [k,name,tone] of [['indigo','Flieder','#b1a2ff'],['mint','Minze','#69e4bc'],['gold','Honig','#ffad62'],['berry','Beere','#ff94c7'],['light','Hell','#e2e8ff']]){
  const el=btn(name,()=>swatch(k));el.type='button';el.dataset.key=k
  const dot=document.createElement('i');dot.style.background=tone;el.prepend(dot);id('swatches').append(el)
 }
 id('profile').onclick=()=>{
  id('nickname').value=profile.nick;id('twitch').value=profile.twitch;id('examples').checked=profile.examples
  updateLinkHint();swatch(profile.color);id('prefs').showModal()
 }
 id('prefs').onclose=()=>swatch(profile.color)
 id('twitch').oninput=updateLinkHint
 id('settings').onsubmit=async e=>{
  e.preventDefault()
  const twitch=twitchName()
  if(!/^[a-z0-9_]{0,25}$/.test(twitch))throw Error('Bitte nur Twitch-Kanalname oder Twitch-Kanallink eingeben.')
  const unchanged=id('examples').checked===profile.examples
  populate(await rpc('profile',{nick:id('nickname').value.trim(),twitch,color:chosenColor,examples:id('examples').checked}))
  id('prefs').close();notice(unchanged?'Profil gespeichert':'Bibliothek aktualisiert')
 }
 id('paths').onclick=()=>id('storage').showModal()
 for(const key of ['storagePick','defaultStorage','output','defaultOutput'])id(key).onclick=async()=>{
  const change=['storagePick','defaultStorage'].includes(key)
  if(change&&drafts.size&&!confirm('Beim Wechsel gehen ungesicherte Entwürfe verloren. Bibliothek wechseln?'))return
  const next=await rpc(key==='storagePick'?'storage':key)
  if(next){populate(next,change);notice('Speicherort übernommen')}
 }
 id('import').onclick=()=>{
  id('review').hidden=true;preview=null
  id('category').replaceChildren(new Option('Automatisch aus Paket oder Ordner',''),...topicNames.map(t=>new Option(t,t)))
  id('category').value=game;id('newCategory').value=''
  setCreating(false);id('load').showModal()
 }
 id('category').onchange=id('updateTexts').onchange=id('newCategory').oninput=destination
 id('addDuringImport').onclick=()=>setCreating(id('newCategory').hidden)
 id('load').oncancel=e=>{if(committing)e.preventDefault()}
 id('load').onclose=()=>{
  loadSerial++;preview=null;id('matches').replaceChildren()
  if(!readingImport&&id('load').returnValue!=='ok')rpc('cancel')
  id('load').returnValue=''
 }
 for(const src of ['zip','folder'])id(src).onclick=()=>importPreview(src)
 id('commit').onclick=async()=>{
  const update=id('updateTexts').checked,{rows,updates}=preview
  const target=destination()
  if(id('commit').disabled||readingImport||committing)return
  const replaced=new Set(update?updates.map(m=>m.id):[])
  if([...drafts].some(([m,d])=>replaced.has(m.id)&&postingChanged(m,d))&&
     !confirm('Ungesicherte Posting-Texte für diese Motive durch den Import ersetzen? Die Plakatgestaltung bleibt erhalten.'))return
  committing=true;importBusy();id('commit').disabled=true
  let result
  try{result=await rpc('commit',{...target,update})}
  finally{committing=false;importBusy();destination()}
  populate(result,false,replaced);id('load').close('ok')
  const added=unique(result.items.slice(result.items.length-rows.length).map(m=>m.cat))
  if(added.length===1)selectTopic(added[0])
  notice(rows.length?rows.length+' neu · '+(added.length===1?added[0]:added.length+' Themen'):'Vorlagen aktualisiert')
 }
 id('pack').onclick=async()=>{
  if(confirm('Alle eingeblendeten Bibliotheksmotive samt gespeicherten Textvorlagen exportieren? Suchfilter werden ignoriert. Prüfe eigene Texte vor der Weitergabe.'))
   notice('ZIP gespeichert unter '+await rpc('pack'))
 }
 id('saveMix').onclick=()=>showTargets(current,true)
 id('saveTemplates').onclick=async()=>{
  const m=current,d=draft
  const sent=d.texts.map(row=>row.slice())
  const posts=sent.map(([p,s,alt,st])=>[withoutChannel(p),withoutChannel(s),st])
  const manual=d.manual?.has(d.j)?d.j:d.manual?.values().next().value
  const caption=manual==null?m.caption:captionOnly(sent[manual][2])
  if([...d.manual||[]].some(i=>captionOnly(sent[i][2])!==caption)&&
     !confirm('Die Alt-Texte unterscheiden sich. Die Bildbeschreibung aus Vorlage '+(manual+1)+' für alle Varianten übernehmen?'))return
  id('saveTemplates').disabled=true
  try{await rpc('texts',{id:m.id,posts,caption})}
  finally{id('saveTemplates').disabled=false}
  if(drafts.get(m)!==d)return
  m.posts=posts;m.caption=caption;m.sets=asSets(m);m.texts=m.sets[0]
  // Während des Schreibens kann die nächste Änderung schon eingetippt sein.
  d.texts.forEach((row,i)=>{
   for(let j=0;j<row.length;j++){
    if(row[j]!==sent[i][j])continue
    row[j]=m.sets[i][j]
    if(j===2)d.manual?.delete(i)
   }
  })
  if(m===current){
   adjustCaption(m,posterLabels(d))
   if(id('post').value!==d.texts[d.j][tab])showCopy()
   notice('Vorlagen am Motiv gespeichert')
  }
  if(studio.hidden)refresh()
 }
 id('downloadtext').onclick=e=>{
  e.preventDefault();exportText(data.map(m=>m.title+'\n'+m.sets.map(row=>row.join('\n\n')).join('\n\n')).join('\n\n\n'),'Alle-Texte')
 }
 return rpc('init').then(populate).then(loadFonts).then(initUpdates)
}
