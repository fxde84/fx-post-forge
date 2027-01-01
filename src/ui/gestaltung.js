// Konturen sind Teil der Gestaltung. Fehlen sie, bleibt das bisherige Stilbild erhalten.
const sideKeys={head:'hideHead',foot:'hideFoot'}
let selectedSide='head'
const rimStyles={plain:0,single:1,double:2,bands:4,offset:4}
function checkBorders(look){
 for(const area of ['head','foot']){
  const r=look.edges?.[area]
  if(!r)continue
  if(!Object.hasOwn(rimStyles,r.style)||!Number.isInteger(r.width)||r.width<1||r.width>30||
   !Number.isInteger(r.count)||r.count<2||r.count>5||!Number.isInteger(r.shift)||Math.abs(r.shift)>32||
   !Array.isArray(r.colors)||r.colors.length!==5||[...r.colors,r.fill].some(c=>c!=null&&!/^#[a-f0-9]{6}$/i.test(c)))throw Error('Ungültiger Rand')
 }
}
function designGeometry(q,look){
 const g=geometry(q)
 if(look.blank){
  // Das Bild wächst bis zum Außenrand, wenn auf dieser Seite keine Fläche liegt.
  g.top=g.wide?q.h/1640:g.top*.83
  g.bottom=g.wide?q.h/1640:g.bottom*.87
  g.sx=q.w/1080;g.left=0;g.w=q.w;g.straight=true
  g.y=look.hideHead?0:Math.floor(g.start*g.top)
  const panel=!look.hideFoot&&['footArc','footFlat'].includes(look.bottom)
  const end=panel?Math.ceil(q.h-(g.h-g.t-1200)*g.bottom):q.h
  g.height=end-g.y
 }else if(!g.wide){
  const end=look.hideFoot?q.h:g.y+g.height
  if(look.hideHead)g.y=0
  g.straight=look.hideFoot
  g.height=end-g.y
 }
 return g
}
function rimDefault(style='single'){
 return {style,width:12,count:4,shift:9,colors:[null,null,null,null,null],fill:null}
}
function rimColors(settings,p){
 return [p[1],p[2],p[3],p[4],p[1]].map((v,i)=>settings.colors[i]||v)
}
function rimCount(r){return ['offset','bands'].includes(r.style)?r.count:rimStyles[r.style]}
function drawRim(c,d,settings,p,area){
 const r=settings||rimDefault(),colors=rimColors(r,p),n=rimCount(r)
 if(!n)return
 c.save();c.lineJoin='round';c.lineCap='round'
 const path=new Path2D(d)
 for(let i=n;i>=1;i--){
  c.save()
  const color=colors[i-1]
  if(r.style==='offset'){
   // Jede Kopie rückt etwas weiter nach außen. Der Fuß spiegelt die Richtung.
   c.translate(i*r.shift,(area==='head'?1:-1)*i*r.width)
   c.fillStyle=color;c.fill(path)
  }else{
   c.strokeStyle=color;c.lineWidth=2*r.width*i;c.stroke(path)
  }
  c.restore()
 }
 c.restore()
}
function areaPalette(side){
 return palette({...draft.look,inks:draft.inks},side,(side==='head'?head:foot)||standardColor())
}
function selectSide(side){
 selectedSide=side
 syncBorders()
}
function setRim(next){
 const look=draft.look
 look.edges??={}
 if(next)look.edges[selectedSide]=next
 else delete look.edges[selectedSide]
 render()
}
function syncBorders(){
 const side=selectedSide,top=side==='head',look=draft.look,hidden=!!look[sideKeys[side]]
 updateButtons(id('sides'),top?0:1)
 id('topShapes').hidden=!top;id('bottomShapes').hidden=top
 id('shapeTitle').textContent=hidden?'Form wählen':'Form · '+(top?tops[look.top]:bottoms[look.bottom])
 id('hideShape').textContent=hidden?'Einblenden':'Ausblenden'
 id('edgeTools').hidden=hidden
 mark(id('blankStyle'),!!look.blank)
 id('beforeDesign').hidden=!draft.previous?.[pixels(x)]
 const original=id('edgeStyle').options[0]
 original.textContent=look.blank?'Grundeinstellung':'Wie in der Stilvorlage'
 const r=look.edges?.[side]
 id('edgeStyle').value=r?.style||'original'
 if(id('edgeColors').contains(document.activeElement)&&id('edgeColors').dataset.side===side)return
 id('edgeColors').dataset.side=side
 id('edgeColors').replaceChildren()
 id('edgeParams').hidden=!r||r.style==='plain'
 id('matchSides').hidden=!r
 if(!r)return
 for(const [key,name] of [['edgeWidth','width'],['edgeCount','count'],['edgeShift','shift']]){
  if(document.activeElement!==id(key))id(key).value=r[name]
 }
 id('edgeCount').parentElement.hidden=!['offset','bands'].includes(r.style)
 id('edgeShift').parentElement.hidden=r.style!=='offset'
 const p=areaPalette(side)
 const colors=[r.fill||p[top?0:5],...rimColors(r,p).slice(0,rimCount(r))]
 colors.forEach((value,i)=>{
  const label=elText('label','');label.append(elText('span',i?'Rand '+i:'Fläche'))
  const input=document.createElement('input')
  input.type='color';input.value=value;input.title=label.textContent+' · '+value
  input.setAttribute('aria-label',label.textContent)
  const hex=document.createElement('input')
  hex.maxLength=7;hex.value=value.toUpperCase();hex.spellcheck=false
  hex.setAttribute('aria-label',label.textContent+' HEX')
  function change(v){
   if(i)r.colors[i-1]=v;else r.fill=v
   input.value=v;hex.value=v.toUpperCase();render(true)
  }
  input.oninput=()=>change(input.value)
  hex.oninput=()=>{if(/^#?[0-9a-f]{6}$/i.test(hex.value))change('#'+hex.value.replace('#',''))}
  hex.onblur=()=>{hex.value=input.value.toUpperCase()}
  label.append(input,hex);id('edgeColors').append(label)
 })
}
function bindBorders(){
 Array.from(id('sides').children).forEach((b,i)=>b.onclick=()=>selectSide(i?'foot':'head'))
 id('hideShape').onclick=()=>{
  const key=sideKeys[selectedSide]
  draft.look[key]=!draft.look[key]
  if(activePiece===selectedSide)choose('')
  render()
 }
 id('edgeStyle').onchange=()=>{
  const style=id('edgeStyle').value
  setRim(style==='original'?null:{...(draft.look.edges?.[selectedSide]||rimDefault()),style})
 }
 for(const [key,name] of [['edgeWidth','width'],['edgeCount','count'],['edgeShift','shift']]){
  const el=id(key)
  el.oninput=()=>{
   if(el.value!==''&&el.validity.valid){
    draft.look.edges[selectedSide][name]=+el.value
    render(true)
   }
  }
  el.onchange=()=>{el.value=draft.look.edges[selectedSide][name]}
 }
 id('matchSides').onclick=()=>{
  const other=selectedSide==='head'?'foot':'head'
  const r=structuredClone(draft.look.edges[selectedSide])
  r.colors=rimColors(r,areaPalette(selectedSide))
  draft.look.edges[other]=r;draft.look[sideKeys[other]]=false;render()
 }
}

// Pro Bibliothek gespeicherte Vorlagen enthalten nur Plakatdaten und ein kleines Vorschaubild.
let presetsLocal=[],presetError='',pickedDesign,previewSeq=0,proposed=null
function readDesigns(collection,error){
 presetsLocal=[];presetError=error||''
 for(const row of collection?.items||[]){
  try{
   const design=JSON.parse(row.payload);validateDesign(design)
   if(!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(row.thumbnail))throw Error('Vorschau')
   presetsLocal.push({...row,design})
  }catch{presetError='Eine Plakatvorlage ist nicht lesbar. Bitte prüfe Plakatvorlagen.json.'}
 }
 id('myStyles').textContent='Eigene Vorlagen · '+presetsLocal.length
 id('saveDesign').disabled=!!presetError
 if(presetError)notice(presetError)
}
function replaceDesign(design){
 const key=pixels(x)
 draft.previous??={}
 draft.previous[key]=snapshot(draft,x)
 switchDesign(current,draft,draft.i,design)
 showPanel(0);updatePoster()
}
function blankDesign(){
 const d=fresh(current)
 poseOf(d,x).photo.mode=3
 d.labels=['','','','',''];d.template='own'
 d.look={...designFor(),blank:true,hideHead:true,hideFoot:true,bottom:'footArc',edges:{head:rimDefault(),foot:rimDefault()}}
 d.fonts=d.fonts.map(()=>({letterCase:'own'}))
 selectedSide='head'
 replaceDesign(snapshot(d,x))
 choose('photo',false)
}
function thumbnailOf(canvas){
 const scale=200/Math.max(canvas.width,canvas.height)
 const ctx=board(Math.round(canvas.width*scale),Math.round(canvas.height*scale))
 ctx.drawImage(canvas,0,0,ctx.canvas.width,ctx.canvas.height)
 return ctx.canvas.toDataURL('image/jpeg',.84)
}
function openSaveDesign(){
 if(presetError||id('saveMix').disabled)return
 id('designName').value=''
 id('designError').textContent=''
 id('designThumb').src=thumbnailOf(id('surface'))
 id('designSize').textContent=sizeLabel(x)+' px · Passt sich beim Anwenden an das gewählte Format an.'
 id('designSave').showModal();id('designName').focus()
}
async function saveDesign(e){
 e.preventDefault()
 const title=id('designName').value.trim()
 if(!title){id('designError').textContent='Bitte gib deiner Vorlage einen Namen.';return}
 const old=presetsLocal.find(v=>v.title.toLocaleLowerCase('de')===title.toLocaleLowerCase('de'))
 if(old&&!confirm('Die vorhandene Plakatvorlage „'+old.title+'“ ersetzen?'))return
 const design=snapshot(draft,x)
 // Die Quellpalette festhalten, auch wenn sie ursprünglich vom Motiv abhängt.
 design.head??=standardColor();design.foot??=standardColor()
 delete design.custom
 id('commitDesign').disabled=true
 try{
  validateDesign(design)
  const data=await rpc('designSave',{title,key:old?.key||'',size:pixels(x),payload:JSON.stringify(design),thumbnail:id('designThumb').src})
  readDesigns(data)
  id('designSave').close();notice('Plakatvorlage „'+title+'“ gespeichert')
 }catch(error){id('designError').textContent=error.message}
 finally{id('commitDesign').disabled=false}
}
function designForTarget(row){
 const from=current.variants.find(q=>pixels(q)===row.size)
 const design=scaleDesign(structuredClone(row.design),from,x)
 if(!id('includeWords').checked){
  design.labels=draft.labels.slice()
  design.template=draft.template
  if(draft.custom)design.custom=draft.custom.slice()
 }
 if(!id('includePhoto').checked){
  design.pose.photo=structuredClone(poseOf(draft,x).photo)
  design.frame={...draft.frame}
 }
 return design
}
async function previewDesign(){
 const token=++previewSeq
 id('useDesign').disabled=true;proposed=null
 if(!pickedDesign)return
 for(const b of id('designList').children)mark(b,b.dataset.key===pickedDesign.key)
 id('previewStatus').textContent='Vorschau wird erstellt …'
 try{
  const d=designForTarget(pickedDesign)
  const layers=await buildLayers(x,current,d.head,d.foot,posterLabels(d),baseLabels(current),d.frame,{...d.look,fonts:d.fonts,inks:d.inks})
  if(token!==previewSeq||!id('designPicker').open)return
  arrange(layers,d.pose,id('designCanvas'))
  proposed=d
  id('useDesign').disabled=false
  id('previewStatus').textContent=current.title+' · '+sizeLabel(x)+' px'
 }catch(e){if(token===previewSeq)id('previewStatus').textContent='Die Vorschau konnte nicht geladen werden.'}
}
function listDesigns(){
 const query=norm(id('findDesign').value.trim()),items=presetsLocal.filter(row=>norm(row.title).includes(query))
 id('noDesigns').hidden=!!items.length
 id('noDesigns').textContent=presetError||(presetsLocal.length?'Kein Treffer. Probiere einen anderen Namen.':'Gestalte ein Plakat und wähle unter „Stil“ die Aktion „Als Vorlage speichern“.')
 id('designWorkspace').hidden=!presetsLocal.length
 id('designOptions').hidden=!items.length
 id('designPreview').hidden=!items.length
 id('deleteDesign').disabled=!!presetError
 id('designList').replaceChildren()
 for(const row of items){
  const b=btn('',()=>{pickedDesign=row;previewDesign()})
  b.dataset.key=row.key
  const img=new Image();img.src=row.thumbnail;img.alt=''
  const desc=elText('span',row.title)
  desc.append(elText('small',row.size.replace('x',' × ')+' px'))
  b.append(img,desc);id('designList').append(b)
 }
 pickedDesign=items[0];return previewDesign()
}
function openDesigns(){
 id('findDesign').value=''
 id('includeWords').checked=false;id('includePhoto').checked=true
 id('designPicker').showModal()
 return listDesigns()
}
function bindPresets(){
 id('blankStyle').onclick=blankDesign
 id('beforeDesign').onclick=()=>{
  const key=pixels(x),prev=draft.previous[key];delete draft.previous[key]
  switchDesign(current,draft,draft.i,prev);updatePoster()
 }
 id('saveDesign').onclick=openSaveDesign
 id('designForm').onsubmit=saveDesign
 id('myStyles').onclick=openDesigns
 id('findDesign').oninput=listDesigns
 id('includeWords').onchange=id('includePhoto').onchange=previewDesign
 id('useDesign').onclick=()=>{
  if(!proposed)return
  id('designPicker').close()
  replaceDesign(proposed)
 }
 id('deleteDesign').onclick=async()=>{
  if(!pickedDesign||!confirm('Vorlage „'+pickedDesign.title+'“ löschen? Gespeicherte Entwürfe bleiben erhalten.'))return
  const data=await rpc('designDelete',{key:pickedDesign.key})
  readDesigns(data);listDesigns()
 }
}
bindBorders();bindPresets()
