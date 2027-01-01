// Ausgabemaße für Bildbeiträge und Storys, keine Upload-Beschränkungen.
const formats=[
 [1080,1440,'3:4','Hoher Beitrag','Instagram'],
 [1080,1350,'4:5','Beitrag','Instagram','Facebook'],
 [1080,1920,'9:16','Story / Vollbild','Instagram','Facebook','TikTok','WhatsApp'],
 [1080,1080,'1:1','Quadrat','Instagram','Facebook','X'],
 [1600,900,'16:9','Querformat','X'],
 [1080,566,'1,91:1','Querformat','Instagram'],
 [1200,630,'1,91:1','Linkbild','Facebook']
]
// Verwendungszweck und Erklärung sind im Editor und im Export identisch.
function formatHelp(q,network){
 const feed='Im Feed, der Liste der Beiträge beim Scrollen, '
 switch(q.h){
  case 1440:return ['Porträt',feed+'zeigt dieses hohe Foto viel von einer stehenden Person. Es lässt mehr Platz über und unter dem Motiv als 4:5.']
  case 1350:return ['Ankündigung',feed+'wirkt das Bild etwas breiter als bei 3:4. Praktisch für eine Ankündigung mit Titel und Motiv auf Instagram und Facebook.']
  case 1920:
   if(network==='WhatsApp')return ['Status','Für den WhatsApp-Status im Hochformat. Lass am oberen und unteren Rand Luft für die Bedienelemente.']
   if(network==='TikTok')return ['Vollbildfoto','Ein hochkant gezeigtes Foto für TikTok. Halte wichtige Texte von den Symbolen rechts und der Beschreibung unten fern.']
   return [network?'Story':'Story / Vollbild','Für eine Story im Hochformat auf dem Handy. Halte Titel und Adresse von den Bedienelementen oben und unten fern.']
  case 1080:return ['Quadrat','Für einen Beitrag mit einem mittigen Motiv, etwa einem Logo oder einem einzelnen Gegenstand. Gleiche Breite und Höhe lassen sich gut auf mehreren Plattformen verwenden.']
  case 900:return ['Querformat','Für einen breiten Bildbeitrag auf X, zum Beispiel ein Gruppenbild oder eine Spielszene. Im Plakat stehen Text und Bild nebeneinander.']
  case 566:return ['Panorama','Ein besonders breiter Instagram-Beitrag für Landschaften oder Gruppen. Der Text steht links, das Bild rechts. Für ein durchgehendes Panorama wähle „Blanko“.']
  case 630:return ['Linkvorschau','Ein Vorschaubild für eine verlinkte Webseite. Die Webseite muss dieses Bild für den Link hinterlegen. Ein normaler Foto-Upload ändert die Linkvorschau nicht.']
 }
}
function describeFormat(b,q,net,dest){
 const [name,info]=formatHelp(q,net)
 const example={1440:'Hoher Beitrag',1350:'Bild mit Titel',1080:'Logo, Produkt',900:'Spielszene',566:'Gruppenbild',630:'Webseite',1920:'Handy-Vollbild'}[q.h]
 const line=q.ratio+' · '+q.w+'×'+q.h
 b.replaceChildren(elText('span',name),elText('small',example),elText('small',line))
 b.title=info
 b.setAttribute('aria-label',[platformLabel(net),name,example,line,info].filter(Boolean).join(' · '))
 const explain=()=>{dest.textContent=name+' ('+q.ratio+') – '+info}
 b.onpointerenter=b.onfocus=explain
}

function selectFormat(i){
 if(i===draft.i)return
 rememberDesign(draft,x)
 switchDesign(current,draft,i)
 updatePoster(activePiece)
}
function formatIndices(){
 return draft.plan.length?unique(draft.plan.map(t=>t.i)).sort((a,b)=>a-b):current.variants.map((_,i)=>i)
}
function cycleFormat(delta){
 const options=formatIndices(),at=options.indexOf(draft.i)
 selectFormat(options[at<0?(delta>0?0:options.length-1):(at+delta+options.length)%options.length])
}
id('previousFormat').onclick=()=>cycleFormat(-1)
id('nextFormat').onclick=()=>cycleFormat(1)
id('formatBar').onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey)return
 e.preventDefault();e.stopPropagation()
 if(e.key==='Home'||e.key==='End')selectFormat(formatIndices().at(e.key==='Home'?0:-1))
 else cycleFormat(e.key==='ArrowRight'?1:-1)
}
function revealFormat(){
 const list=id('sizes'),button=list.querySelector('[aria-pressed=true]')
 if(list.hidden||!list.clientWidth)return
 // Erst die Leiste verdichten, bevor bei vielen Zielen gescrollt werden muss.
 list.classList.remove('dense','compact','short')
 if(list.scrollWidth>list.clientWidth)list.classList.add('dense')
 if(list.scrollWidth>list.clientWidth)list.classList.add('compact')
 if(list.scrollWidth>list.clientWidth)list.classList.add('short')
 if(!button||list.scrollWidth<=list.clientWidth)return
 const r=button.getBoundingClientRect(),area=list.getBoundingClientRect()
 if(r.left<area.left||r.right>area.right)list.scrollLeft+=r.left-area.left+(r.width-area.width)/2
}
new ResizeObserver(revealFormat).observe(id('formatBar'))
function showFormats(){
 const list=id('sizes'),info=id('formatInfo'),indices=formatIndices()
 const namesFor=i=>draft.plan.filter(t=>t.i===i).map(t=>platformLabel(t.platform)).join(', ')
 const selected=indices.includes(draft.i),single=indices.length===1&&selected
 const refocus=list.contains(document.activeElement)
 id('previousFormat').hidden=id('nextFormat').hidden=indices.length===1
 info.hidden=selected&&!single
 info.textContent=selected?namesFor(draft.i)+' · '+x.ratio+' · '+sizeLabel(x)+' px':'Außerhalb der Auswahl · '+x.ratio+' · '+sizeLabel(x)+' px'
 list.hidden=single
 list.replaceChildren()
 if(single)return
 for(const i of indices){
  const q=current.variants[i],saved=savedVersion(current,q)
  const [name,tip]=formatHelp(q,draft.plan.find(t=>t.i===i)?.platform)
  const label=namesFor(i)||name,details=q.ratio+' · '+sizeLabel(q)+' px'
  const b=btn('',()=>selectFormat(i)),shape=elText('i','')
  const scale=22/Math.max(q.w,q.h)
  shape.style.width=Math.round(q.w*scale)+'px';shape.style.height=Math.round(q.h*scale)+'px'
  const metrics=elText('small',q.ratio)
  metrics.append(elText('em',' · '+sizeLabel(q)+' px'))
  const caption=elText('span',label)
  caption.dataset.short=namesFor(i)?draft.plan.filter(t=>t.i===i).map(t=>t.platform==='X'?'X':t.platform.slice(0,2)).join(' · '):['Hoch','Post','Story','Quadrat','Quer','Pano','Link'][i]
  b.append(shape,caption,metrics)
  b.dataset.h=q.h
  b.title=label+' · '+details+(saved?' · Entwurf vorhanden':'')+'\n'+tip
  b.setAttribute('aria-label',b.title)
  mark(b,q===x)
  if(saved)b.classList.add('stored')
  list.append(b)
 }
 if(refocus)list.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 revealFormat()
}
const normalPhoto=()=>({brightness:100,contrast:100,saturation:100,warmth:0})
const filterNames={brightness:'Helligkeit',contrast:'Kontrast',saturation:'Sättigung',warmth:'Sepia'}
function bindPhoto(){
 for(const [key,name] of Object.entries(filterNames)){
  const row=document.createElement('label')
  row.className='filter';row.textContent=name
  const input=document.createElement('input'),value=document.createElement('output')
  input.type='range';input.min=0;input.max=key==='warmth'?100:200;input.id=key
  input.oninput=()=>{
   value.textContent=input.value+' %';draft.frame[key]=+input.value
   refreshPhoto()
  }
  row.append(input,value);id('filters').append(row)
 }
 function set(b=100,c=100,s=100,w=0){
  Object.assign(draft.frame,{brightness:b,contrast:c,saturation:s,warmth:w})
  syncTools();refreshPhoto()
 }
 id('resetFilters').onclick=()=>set()
 for(const [title,...args] of [['Klar',104,115,112],['Warm',103,106,108,28],['Sanft',107,87,86],['S/W',100,115,0]]){
  id('filterLooks').append(btn(title,()=>set(...args)))
 }
 choices(id('photoMode'),['Frei','Im Rahmen','Ganzes Bild','Original 1:1'],0,mode=>{
  checkpoint();poseOf(draft,x).photo={...neutral,mode};choose('photo',false);render()
 })
 const zoom=id('photoZoom')
 let scaling=false
 zoom.oninput=()=>{
  if(!scaling){checkpoint();scaling=true}
  const s=poseOf(draft,x).photo
  const scale=Math.hypot(s.a,s.b)
  if(!scale)return
  const factor=+zoom.value/100/scale
  for(const key of ['a','b','c','d'])s[key]*=factor
  syncZoom(s);refreshPhoto()
 }
 zoom.onchange=zoom.onblur=()=>{scaling=false}
}
function syncZoom(s){
 id('zoomRow').hidden=s.mode!==3
 if(s.mode!==3)return
 const percent=Math.round(100*Math.hypot(s.a,s.b))
 id('photoZoom').max=Math.max(300,Math.ceil(percent/100)*100)
 id('photoZoom').value=percent
 id('zoomValue').textContent=percent+' %'
}
function refreshPhoto(){
 if(liveLayers){liveLayers.parts.photo.frame={...draft.frame};repaint()}
 render(true)
}
// Echte Schriftgrößen nutzen eine eigene Textfläche, damit die Plakatkante keine Buchstaben abschneidet.
function customText(c,word,cx,cy,w,h,font,fill,edge,stroke,skew,spacing){
 if(!c.format)return false
 const f=c.format
 const ink=typeof fill==='string'?fill:c.ink[4]
 c.defaults={font,fill:ink,edge:edge||c.ink[1],stroke}
 if(!word.includes('\n')&&!Object.keys(f).some(k=>!['fill','edge','letterCase'].includes(k)))return false
 const lines=word.split('\n'),face=f.family||(font==='pixel'?'monospace':font)
 const heavy=f.bold??(!f.family&&['Georgia','Arial','Consolas','Courier New','pixel'].includes(font))
 const style=(f.italic?'italic ':'')+(heavy?'bold ':'')
 const px=f.fontSize||Math.floor(h*1.22),lead=(f.leading||115)/100
 const outline=f.stroke??stroke
 const spec=size=>style+size+'px '+JSON.stringify(face)+', "Segoe UI", sans-serif'
 const setup=(ctx,size)=>{
  ctx.font=spec(size);ctx.textBaseline='alphabetic'
  ctx.letterSpacing=(f.spacing??(!f.family?spacing*size/180:0))+'px'
 }
 setup(c,px)
 const measure=()=>lines.map(s=>c.measureText(s))
 let sizes=measure()
 const auto=Math.min(1,w/Math.max(1,...sizes.map(m=>m.width)),h/Math.max(1,...sizes.map(m=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)))
 const size=f.fontSize||Math.max(6,px*auto)
 setup(c,size);sizes=measure()
 const width=Math.max(1,...sizes.map(m=>m.width))
 const ascent=Math.max(size*.6,...sizes.map(m=>m.actualBoundingBoxAscent))
 const descent=Math.max(0,...sizes.map(m=>m.actualBoundingBoxDescent))
 const height=ascent+descent+(lines.length-1)*lead*size
 const pad=Math.ceil(size*.45+outline+18)
 // Auch bei sehr langen Zeilen den Speicherbedarf der lokalen Zeichnung begrenzen.
 const scale=Math.min(1,4096/(width+2*pad),3072/(height+2*pad))
 const ctx=board(Math.ceil((width+2*pad)*scale),Math.ceil((height+2*pad)*scale))
 ctx.scale(scale,scale);setup(ctx,size);ctx.lineJoin='round'
 ctx.fillStyle=f.fill||ink;ctx.strokeStyle=f.edge||edge||c.ink[1];ctx.lineWidth=2*outline
 if(f.shadow){ctx.shadowColor='#000b';ctx.shadowBlur=6*scale;ctx.shadowOffsetY=6*scale;ctx.shadowOffsetX=4*scale}
 lines.forEach((line,i)=>{
  const len=sizes[i].width,offset=f.align===0?0:f.align===2?width-len:(width-len)/2
  const y=pad+ascent+i*lead*size
  if(outline)ctx.strokeText(line,pad+offset,y)
  ctx.fillText(line,pad+offset,y)
  for(const value of [f.underline ? .1 : null,f.strike?-.3:null])if(value!==null)ctx.fillRect(pad+offset,y+size*value,len,Math.max(1,size*.055))
 })
 const part=trimLayer(ctx)
 if(part){
  const origin=c.getTransform().transformPoint({x:cx+(f.align===0?(width-w)/2:f.align===2?(w-width)/2:0),y:cy})
  c.customPart={img:part.img,x:origin.x,y:origin.y,resolution:1/scale}
 }
 return true
}
function posterLabels(d=draft){
 return d.labels.map((str,i)=>{
  const mode=d.fonts[i].letterCase
  const s=str.trim()
  if(mode==='lower')return s.toLocaleLowerCase('de')
  if(mode==='own'||(!mode&&i===4))return s
  return s.toLocaleUpperCase('de')
 })
}
function textStyle(){return draft.fonts[id('textPart').value]}
let loadFonts
function bindType(){
 const family=id('family')
 family.add(new Option('Aus dem Stil',''))
 for(const name of studioFonts)family.add(new Option(name,name))
 loadFonts=()=>rpc('fonts').then(names=>{
  if(!Array.isArray(names))return
  const group=document.createElement('optgroup');group.label='Windows-Schriften'
  for(const n of names)if(!studioFonts.includes(n))group.append(new Option(n,n))
  family.append(group)
 }).catch(()=>notice('Windows-Schriften konnten nicht geladen werden.'))
 const set=(key,val)=>{
  const f=textStyle()
  if(val==null||val==='')delete f[key];else f[key]=val
  render(true)
 }
 for(const [el,key] of [['family','family'],['letterCase','letterCase']])id(el).onchange=()=>set(key,id(el).value)
 for(const key of ['fontSize','spacing','stroke','leading']){
  const el=id(key)
  el.oninput=()=>{if(el.validity.valid)set(key,el.value===''?null:+el.value)}
  el.onchange=()=>{if(!el.validity.valid){el.value=bounds(+el.value,+el.min,+el.max);el.oninput()}}
 }
 for(const b of document.querySelectorAll('#fontStyle button'))b.onclick=()=>{
  const k=b.dataset.f
  set(k,b.getAttribute('aria-pressed')!=='true');syncTools()
 }
 id('shadow').onchange=()=>set('shadow',id('shadow').checked)
 choices(id('align'),['Links','Zentriert','Rechts'],1,i=>{set('align',i);syncTools()})
 id('resetFont').onclick=()=>{draft.fonts[id('textPart').value]={};syncTools();render()}
 for(const [key,name] of Object.entries({none:'Gerade',arc:'Bogen',wave:'Welle',bulge:'Wölbung',depth:'Perspektive'})){
  const b=btn(name,()=>{
   checkpoint()
   const layer=poseOf(draft,x)[id('textPart').value]
   layer.warp=key;layer.amount=key==='none'?0:layer.amount||35
   syncTools();render()
  })
  b.dataset.kind=key;id('warpList').append(b)
 }
 id('amount').onchange=()=>{
  checkpoint();poseOf(draft,x)[id('textPart').value].amount=bounds(+id('amount').value,-100,100)
  syncTools();render()
 }
}

// Freie Farbauswahl. Paletten und eingebettete Originalgrafiken bleiben unverändert.
function palette(look,side,name){
 return inks(look.theme,name).map((hex,i)=>look.inks[side]?.[i]||hex)
}
function retint(img,src,dst){
 if(!src.some((v,i)=>dst[i]!==v))return img
 const ctx=board(img.width,img.height)
 ctx.drawImage(img,0,0)
 const data=ctx.getImageData(0,0,img.width,img.height),d=data.data
 const from=src.map(color),to=dst.map(color)
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue
  let best=Infinity,index=0
  for(let j=0;j<from.length;j++){
   const a=from[j],dist=(a[0]-d[i])**2+(a[1]-d[i+1])**2+(a[2]-d[i+2])**2
   if(dist<best){best=dist;index=j}
  }
  if(best<14500)for(let k=0;k<3;k++)d[i+k]+=to[index][k]-from[index][k]
 }
 ctx.putImageData(data,0,0);return ctx.canvas
}
const roles=['Grundfläche','Dunkle Kontur','Akzent 1','Akzent 2','Licht','Band oben','Band unten']
const channels=['red','green','blue']
let hue=0,sat=0,val=1,painting=false
function hexOf(rgb){return '#'+rgb.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('').toUpperCase()}
function hsvHex(){
 const f=n=>{const k=(n+hue/60)%6;return 255*val*(1-sat*Math.max(0,Math.min(k,4-k,1)))}
 return hexOf([f(5),f(3),f(1)])
}
function syncHSV(hex){
 const [r,g,b]=color(hex).map(n=>n/255),v=Math.max(r,g,b),dif=v-Math.min(r,g,b)
 if(dif)hue=(360+60*(v===r?(g-b)/dif:v===g?(b-r)/dif+2:(r-g)/dif+4))%360
 sat=v?dif/v:0;val=v
}
function toneValue(target){
 const [area,role]=target.split(':')
 if(area==='head'||area==='foot')return palette({...draft.look,inks:draft.inks},area,(area==='head'?head:foot)||standardColor())[role]
 return draft.fonts[area][role]||liveLayers?.styles[area]?.[role]||(role==='fill'?'#ffffff':'#000000')
}
function colorUI(reset=true){
 const target=id('toneTarget').value,hex=toneValue(target)
 if(reset)syncHSV(hex)
 const area=target.split(':')[0],panel=['head','foot'].includes(area)
 id('tones').replaceChildren()
 for(const [role,title] of (panel?roles.slice(0,area==='head'?5:7).entries():[['fill','Schriftfarbe'],['edge','Konturfarbe']])){
  const key=area+':'+role
  const b=btn('',()=>selectTone(key))
  b.title=title;b.setAttribute('aria-label',title);b.style.background=toneValue(key);mark(b,key===target)
  id('tones').append(b)
 }
 id('sv').style.backgroundColor='hsl('+hue+' 100% 50%)'
 id('sv').firstChild.style.left=sat*100+'%';id('sv').firstChild.style.top=(1-val)*100+'%'
 id('hue').value=hue;id('chip').style.background=hex
 if(document.activeElement!==id('hex'))id('hex').value=hex.toUpperCase()
 channels.forEach((s,i)=>{if(document.activeElement!==id(s))id(s).value=color(hex)[i]})
}
function selectTone(key){id('toneTarget').value=key;colorUI()}
function applyTone(hex,fromPicker=false){
 const [area,role]=id('toneTarget').value.split(':')
 const values=draft.fonts[area]||(draft.inks[area]??={})
 if(hex)values[role]=hex;else delete values[role]
 colorUI(!fromPicker);syncSwatches();render(true)
}
function bindColors(){
 const target=id('toneTarget')
 for(const area of ['head','foot'])roles.slice(0,area==='head'?5:7).forEach((label,i)=>target.add(new Option((area==='head'?'Kopfbereich':'Fußbereich')+' · '+label,area+':'+i)))
 for(let i=0;i<5;i++)for(const role of ['fill','edge'])target.add(new Option(pieces[i]+(role==='fill'?' · Schrift':' · Kontur'),i+':'+role))
 target.onchange=()=>colorUI()
 for(const [key,role] of [['textFill','fill'],['textEdge','edge']])id(key).onclick=()=>{showPanel(2);selectTone(id('textPart').value+':'+role)}
 id('clearTone').onclick=()=>applyTone(null)
 const plane=id('sv')
 const setPoint=e=>{
  const r=plane.getBoundingClientRect()
  sat=bounds((e.clientX-r.left)/r.width,0,1);val=1-bounds((e.clientY-r.top)/r.height,0,1)
  applyTone(hsvHex(),true)
 }
 plane.onpointerdown=e=>{if(e.button===0){plane.setPointerCapture(e.pointerId);painting=true;setPoint(e)}}
 plane.onpointermove=e=>{if(plane.hasPointerCapture(e.pointerId))setPoint(e)}
 plane.onlostpointercapture=()=>{painting=false;render()}
 id('hue').oninput=()=>{hue=+id('hue').value;applyTone(hsvHex(),true)}
 id('hex').oninput=()=>{
  const s=id('hex').value.trim().replace(/^#/,'')
  if(/^[a-f0-9]{6}$/i.test(s))applyTone('#'+s)
 }
 id('hex').onblur=()=>colorUI()
 for(const k of channels){
  id(k).oninput=()=>{if(id(k).value!=='')applyTone(hexOf(channels.map(n=>bounds(+id(n).value,0,255))))}
  id(k).onblur=()=>colorUI()
 }
}
function syncSwatches(){
 const k=id('textPart').value
 id('textFill').style.setProperty('--tone',toneValue(k+':fill'))
 id('textEdge').style.setProperty('--tone',toneValue(k+':edge'))
}
function syncTools(){
 if(!draft||!x)return
 const k=id('textPart').value,f=textStyle()
 inputs.forEach((s,i)=>id(s).hidden=i!==+k)
 for(const key of ['family','fontSize','letterCase','spacing','stroke','leading'])id(key).value=f[key]??(key==='leading'?115:'')
 for(const b of document.querySelectorAll('#fontStyle button'))mark(b,!!f[b.dataset.f])
 id('shadow').checked=!!f.shadow
 updateButtons(id('align'),f.align??1)
 const layer=poseOf(draft,x)[k]
 for(const b of id('warpList').children)mark(b,b.dataset.kind===layer.warp)
 id('bends').hidden=layer.warp==='none';id('amount').value=layer.amount
 for(const key of Object.keys(filterNames)){
  id(key).value=draft.frame[key];id(key).nextElementSibling.textContent=draft.frame[key]+' %'
 }
 const photo=poseOf(draft,x).photo,mode=photo.mode
 const allowOriginal=draft.look.blank||mode===3
 id('photoMode').children[3].hidden=!allowOriginal
 id('photoMode').classList.toggle('blank',allowOriginal)
 syncZoom(photo)
 updateButtons(id('photoMode'),mode)
 id('modeHint').textContent=['Das Bild und sein Ausschnitt bewegen sich zusammen.','Ziehe das Original im festen Bildfenster, um den Ausschnitt zu wählen.','Das ganze Motiv wird eingepasst. Freie Flächen kannst du mit den Griffen ausfüllen.','100 % entspricht der Originalgröße. Ziehe das Bild zum Verschieben und die Ecken zum Skalieren.'][mode]
 syncSwatches()
 if(!id('colors').hidden)colorUI()
}
