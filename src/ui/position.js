// Transformationen beziehen sich auf die Mitte der jeweiligen Ebene.
const pieces={photo:'Bild',head:'Kopfbereich',foot:'Fußbereich',0:'Kanalname',1:'Titel oben',2:'Titel unten',3:'Bandtext',4:'Adresse'}
const poseNames=['photo','head','foot','0','1','2','3','4']
const neutral={a:1,b:0,c:0,d:1,dx:0,dy:0,warp:'none',amount:0,mode:0}
const initialPose=()=>Object.fromEntries(poseNames.map(k=>[k,{...neutral}]))
function poseOf(d,q){
 d.positions??={}
 return d.positions[q.h]??=initialPose()
}
function moved(s){return Object.keys(neutral).some(f=>s[f]!==neutral[f])}
function adjusted(pos){return poseNames.some(k=>moved(pos[k]))}
function board(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h
 return el.getContext('2d',{willReadFrequently:true})
}
function partContext(c,i){
 if(!c.slots)return c
 const target=c.slots[i]
 target.setTransform(c.getTransform())
 target.shadowColor=c.shadowColor;target.shadowBlur=c.shadowBlur
 return target
}
function trimLayer(c){
 const {width:w,height:h}=c.canvas
 const data=c.getImageData(0,0,w,h).data
 let l=w,r=-1,t=h,b=0
 for(let y=0;y<h;y++)for(let x=0,i=y*w*4+3;x<w;x++,i+=4)if(data[i]){
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 if(r<0)return null
 const cut=board(r-l+1,b-t+1);cut.drawImage(c.canvas,-l,-t)
 return {img:cut.canvas,x:(l+r+1)/2,y:(t+b+1)/2}
}
let layerCache=null
async function getLayers(q,v,aName,bName,labels,defaults,frame,look){
 const key=JSON.stringify([q.img,q.h,aName,bName,labels,look])
 if(layerCache?.key===key){const layers=await layerCache.value;layers.parts.photo.frame=frame;return layers}
 const value=buildLayers(q,v,aName,bName,labels,defaults,frame,look)
 layerCache={key,value}
 return value
}
async function buildLayers(q,v,aName,bName,labels,defaults,frame,look){
 const layout=designGeometry(q,look),{h,u,t,split}=layout
 const a=kit.styles[aName],b=kit.styles[bName],p=palette(look,"head",aName),z=palette(look,"foot",bName)
 const retro=look.theme==='retro',m=v.kind==='scene'?kit.scenes[q.name]:{base:layout.start+6,scene:{img:v.variants[0].img}}
 const [scene,paper,deco,ribbon]=await Promise.all([m.scene.img,kit.grain[h]||kit.grain[1440],retro?a.decor:null,retro?b.ribbon:null].map(loadImage))
 const upper=null,lower=null,front=null
 await readyFonts()
 const base=board(q.w,q.h),head=board(1080,h),foot=board(1080,h),slots=Array.from({length:5},()=>board(1080,h))
 head.slots=foot.slots=slots
 slots.forEach((s,i)=>{s.format=look.fonts[i];s.word=labels[i];s.ink=i<3?p:z})
 rect(base,0,0,q.w,q.h,ramp(base,0,q.h,p[0],z[0]))
 const photo=photoLayer(scene,layout,frame)
 photo.center={x:q.w/2,y:q.h/2}
 if(retro&&look.top==='arch'&&!look.blank&&!look.edges?.head){
  const high=m.special?450:495,y=high+u-44,bend=m.special?55:67
  head.save();head.beginPath();head.moveTo(0,0);head.lineTo(0,y+bend);head.quadraticCurveTo(540,y-bend,1080,y+bend);head.lineTo(1080,0);head.closePath();head.clip()
  rect(head,0,0,1080,h,p[0]);if(upper)head.drawImage(upper,0,0)
  head.restore();curve(head,m,p,h===1920?1440:h)
 }else upperPanel(head,look,p,m,u,h,upper)
 if(look.blank){
  for(const [i,y,w,h] of [[0,106,750,72],[1,236,850,102],[2,377,865,105]])
   letter(slots[i],labels[i],540,u+y,w,h,'Arial',p[4],p[1],3)
 }else if(retro){
  const shrink=look.top!=='arch'
  for(const ctx of [head,...slots.slice(0,3)])if(shrink){ctx.translate(0,u);ctx.scale(1,.915);ctx.translate(0,-u)}
  head.drawImage(retint(deco,kit.styles[aName].p,p),0,u)
  const [,ink,primary,second,light]=p
  const outline=[[24,ink],[17,second],[9,ink]],small=[[16,ink],[11,second],[7,ink]]
  drawText(slots[0],labels[0],540,u+44,646,130,primary,small)
  {
   const yy=u+(m.special?-10:0)
   if(labels[1]&&labels[2]){
    drawText(slots[1],labels[1],540,u+197,690,m.special?87:104,light,small)
    drawText(slots[2],labels[2],540,yy+320,850,m.special?130:146,light,outline)
   }else drawText(slots[labels[1]?1:2],labels[1]||labels[2],540,yy+230,835,175,light,outline)
  }
 }else heading(head,look,p,labels,m.special,u)
 if(retro&&look.bottom==='band'&&!look.blank&&!look.edges?.foot){
  if(lower)foot.drawImage(lower,0,split,1080,h-split,0,split,1080,h-split)
  foot.drawImage(retint(ribbon,kit.styles[bName].p,z),0,t+1100)
  drawText(slots[3],labels[3],588,t+1169,626,103,z[4],[[4,z[1]]],125)
  drawText(slots[4],labels[4],540,t+1321,831,79,z[4],[],100)
 }else footerPanel(foot,look,z,t,h,labels)
 const parts={photo,head:look.hideHead?null:trimLayer(head),foot:look.hideFoot?null:trimLayer(foot)}
 slots.forEach((s,i)=>parts[i]=s.customPart||trimLayer(s))
 const film=board(1080,h)
 if(!look.blank){
 film.drawImage(paper,0,0,1080,h)
 const noise=film.getImageData(0,0,1080,h),d=noise.data,lightA=color(p[4]),lightB=color(z[4])
 for(let i=0;i<d.length;i+=4){
  const tint=i<split*4320?lightA:lightB
  d[i+3]=d[i];d[i]=tint[0];d[i+1]=tint[1];d[i+2]=tint[2]
 }
 film.putImageData(noise,0,0)
 }
 for(const k of poseNames.slice(1)){
  const layer=parts[k];if(!layer)continue
  const top=k==='head'||Number(k)<3
  const sx=layout.sx,sy=top?layout.top:layout.bottom
  layer.x*=sx;layer.y=top?layer.y*sy:q.h-(h-layer.y)*sy
  layer.sx=sx*(layer.resolution||1);layer.sy=sy*(layer.resolution||1)
 }
 return {parts,base:base.canvas,film:film.canvas,styles:slots.map(s=>s.defaults)}
}
function distort(part,s){
 if(!s.amount||s.warp==='none')return part.img
 const key=s.warp+s.amount
 if(part.key===key)return part.result
 const {width:w,height:h}=part.img,extra=Math.ceil(Math.abs(s.amount)*Math.max(1.12,h*.0039))+2
 const dest=board(w,h+2*extra)
 for(let i=0;i<w;i++){
  const f=(2*i+1)/w-1,alpha=s.amount/100
  let shift=0,scale=1
  if(s.warp==='arc')shift=(f*f-.5)*alpha*220
  if(s.warp==='wave')shift=Math.sin(f*Math.PI)*alpha*90
  if(s.warp==='bulge')scale=1+alpha*.78*(1-2*f*f)
  if(s.warp==='depth')scale=1+alpha*.78*f
  dest.drawImage(part.img,i,0,1,h,i,extra+shift+h*(1-scale)/2,1,h*scale)
 }
 part.key=key;part.result=dest.canvas;return part.result
}

// In Hochformaten wächst nur das Bildfenster. Querformate setzen die Typografie neben das Motiv.
function geometry(q){
 const wide=q.w>q.h,square=q.w===q.h,short=q.h===1350
 const h=wide||square?1440:q.h,u=short?-14:0,t=short?-76:h-1440
 const start=short?464:509,split=920+(h-1440)/2
 const sx=wide?Math.round(q.w*.46)/1080:1
 const top=wide?q.h/990:square?.74:1,bottom=wide?q.h/990:square?.76:1
 const left=wide?Math.round(sx*1080):0,y=wide?0:Math.floor(start*top)
 const end=wide?q.h:Math.ceil(q.h-(h-t-1192)*bottom)
 return {h,u,t,start,split,sx,top,bottom,left,y,w:q.w-left,height:end-y,wide}
}
function photoLayer(img,g,frame){
 const {left,y,w,height:h}=g,zoom=Math.max(w/img.width,h/img.height)
 const path=new Path2D()
 path.moveTo(0,0);path.lineTo(w,0);path.lineTo(w,h)
 path.quadraticCurveTo(w/2,h-(g.wide||g.straight?0:78*g.bottom),0,h);path.closePath()
 return {img,x:left+w/2,y:y+h/2,w,h,zoom,path,frame,g}
}
function visiblePhoto(layer,mode){
 if(mode===3){
  // Volle Quelldatei in Originalpixeln. Nur das Ausgabe-Canvas begrenzt das Motiv.
  const {width:w,height:h}=layer.img,path=new Path2D()
  path.rect(0,0,w,h)
  return {...layer,...layer.center,path,w,h,zoom:1,original:true}
 }
 if(mode!==2)return {...layer,clip:mode===1}
 const {img,g}=layer
 const top=g.wide||g.y===0?0:106*g.top,bottom=g.wide||g.straight?0:112*g.bottom
 const zoom=Math.min(g.w/img.width,(g.height-top-bottom)/img.height)
 const w=img.width*zoom,h=img.height*zoom,path=new Path2D()
 path.rect(0,0,w,h)
 return {...layer,path,w,h,zoom,y:layer.y+(top-bottom)/2}
}
function drawPhoto(c,layer,mtx){
 const {img,w,h,zoom,path,frame:f}=layer
 c.save()
 if(!layer.original){
  if(layer.clip)c.translate(layer.x-w/2,layer.y-h/2)
  else c.setTransform(mtx)
  c.clip(path)
 }
 c.setTransform(mtx)
 if(f.brightness!==100||f.contrast!==100||f.saturation!==100||f.warmth)
  c.filter='brightness('+f.brightness+'%) contrast('+f.contrast+'%) saturate('+f.saturation+'%) sepia('+f.warmth+'%)'
 const dw=img.width*zoom,dh=img.height*zoom
 c.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh)
 c.restore()
}
function place(l,s){
 return new DOMMatrix([s.a,s.b,s.c,s.d,l.x+s.dx,l.y+s.dy]).scale(l.sx||1,l.sy||1)
}
function arrange(layers,positions,surface=id('surface')){
 const {width:w,height:h}=layers.base
 if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
 const c=surface.getContext('2d')
 c.resetTransform();c.drawImage(layers.base,0,0)
 const frameBoxes={}
 for(const k of poseNames){
  const l=k==="photo"?visiblePhoto(layers.parts[k],positions.photo.mode):layers.parts[k];if(!l)continue
  const s=positions[k],img=distort(l,s),width=l.w||img.width,height=l.h||img.height
  const mtx=place(l,s).translate(-width/2,-height/2)
  if(l.original&&s.a===1&&s.d===1&&!s.b&&!s.c){
   // Ungerade Bildmaße dürfen bei 100 % keine halben Pixel erzeugen.
   mtx.e=Math.round(mtx.e);mtx.f=Math.round(mtx.f)
  }
  if(k==='photo')drawPhoto(c,l,mtx)
  else{c.setTransform(mtx);c.drawImage(img,0,0)}
  frameBoxes[k]={mtx,w:width,h:height,img,layer:l}
 }
 c.resetTransform();c.drawImage(layers.film,0,0,w,h)
 if(surface===id('surface')){boxes=frameBoxes;paintGuide()}
 return surface
}
function poseBlob(canvas){
 if(typeof OffscreenCanvas!=='undefined'){
  const copy=new OffscreenCanvas(canvas.width,canvas.height)
  copy.getContext('2d').drawImage(canvas,0,0)
  return copy.convertToBlob({type:'image/png'})
 }
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG')),'image/png'))
}
let activePiece='',liveLayers=null,drag=null,paintFrame=0,boxes={},past=[],future=[]
function resetPose(){
 const p=initialPose()
 if(draft.look.blank)p.photo.mode=3
 return p
}
const bounds=(v,a,b)=>Math.max(a,Math.min(b,v))
const handles=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]
function pointer(e){
 const r=id('surface').getBoundingClientRect()
 return new DOMPoint((e.clientX-r.left)*x.w/r.width,(e.clientY-r.top)*x.h/r.height)
}
function pick(p){
 for(const k of poseNames.slice().reverse()){
  const b=boxes[k];if(!b)continue
  const v=p.matrixTransform(b.mtx.inverse())
  if(k==='photo'){
   const l=b.layer
   const pt=l.clip?{x:p.x-l.x+l.w/2,y:p.y-l.y+l.h/2}:v
   if(id('surface').getContext('2d').isPointInPath(l.path,pt.x,pt.y))return k
  }else if(v.x>=0&&v.x<b.w&&v.y>=0&&v.y<b.h){
   if(b.img.getContext('2d').getImageData(Math.floor(v.x),Math.floor(v.y),1,1).data[3]>15)return k
   if(+k>=0&&v.y>b.h*.12&&v.y<b.h*.88)return k
  }
 }
 return ''
}
// Der abgedunkelte Überstand liegt hinter dem undurchsichtigen PNG-Canvas.
// Die Ansicht bleibt beim Ziehen und Skalieren stabil.
function showOverhang(){
 const view=id('dragView'),stage=id('stage'),image=id('overhang'),photo=boxes.photo
 const visible=!!photo?.layer.original
 view.classList.toggle('original',visible)
 image.hidden=!visible
 if(!visible){stage.style.width='';return}
 const fit=Math.min((view.clientWidth-22)/Math.max(x.w,photo.w),(view.clientHeight-22)/Math.max(x.h,photo.h))
 stage.style.width=Math.max(1,x.w*fit*(stage.classList.contains('small') ? .6 : 1))+'px'
 const area=id('surface').getBoundingClientRect()
 const matrix=new DOMMatrix().scale(area.width/x.w,area.height/x.h).multiply(photo.mtx)
 if(image.src!==photo.img.src)image.src=photo.img.src
 image.style.transform=matrix.toString()
}
function paintGuide(){
 const svg=id('guide'),box=boxes[activePiece]
 svg.replaceChildren()
 showOverhang()
 const s=id('surface').getBoundingClientRect(),scale=s.width/x.w
 if(!box||!scale)return
 const points=handles.map(([u,v])=>box.mtx.transformPoint({x:u*box.w,y:v*box.h})).map(p=>({x:p.x*scale,y:p.y*s.height/x.h}))
 const add=(name,attrs)=>{
  const el=document.createElementNS(svg.namespaceURI,name)
  for(const [k,value] of Object.entries(attrs))el.setAttribute(k,value)
  svg.append(el);return el
 }
 const poly=points.map(p=>p.x+','+p.y).join(' ')
 add('polygon',{points:poly,stroke:'#15172c','stroke-width':3})
 add('polygon',{points:poly,stroke:'white','stroke-width':1.5})
 const theta=Math.atan2(box.mtx.b,box.mtx.a)
 let i=1,spin
 for(const sign of [-1,1]){
  i=sign<0?1:5
  spin={x:points[i].x-24*sign*Math.sin(theta),y:points[i].y+24*sign*Math.cos(theta)}
  if(spin.y>7&&spin.y<s.height-7)break
 }
 if(spin.y<7||spin.y>s.height-7){spin.x=points[i].x+24*Math.sin(theta);spin.y=points[i].y-24*Math.cos(theta)}
 add('line',{x1:points[i].x,y1:points[i].y,x2:spin.x,y2:spin.y,stroke:'white'})
 points.push(spin)
 points.forEach(({x,y},n)=>{
  const cursor=n===8?'grab':['nwse','ns','nesw','ew'][(n+Math.round(theta*4/Math.PI)+8)%4]+'-resize'
  const handle=add(n===8?'circle':'rect',n===8?{cx:x,cy:y,r:6}:{x:x-5,y:y-5,width:10,height:10,rx:1.6})
  handle.setAttribute('class','grip');handle.dataset.n=n;handle.style.cursor=cursor
 })
}
function repaint(){
 if(paintFrame)return
 paintFrame=requestAnimationFrame(()=>{
  paintFrame=0
  if(!studio.hidden&&liveLayers)arrange(liveLayers,poseOf(draft,x))
 })
}
function historyUI(){
 id('backPose').disabled=!past.length;id('nextPose').disabled=!future.length
 id('resetPiece').disabled=!activePiece
}
function checkpoint(){
 past.push(structuredClone(poseOf(draft,x)));if(past.length>60)past.shift()
 future=[];historyUI()
}
function undoPose(from,to){
 if(!from.length||drag)return
 to.push(poseOf(draft,x));draft.positions[x.h]=from.pop();syncTools();historyUI();render()
}
function updateDragHint(){
 const k=activePiece
 id('dragHint').textContent=!k?'Element anklicken und im Plakat ziehen.':k==='photo'&&poseOf(draft,x).photo.mode===3?'Der helle Rahmen zeigt den PNG-Ausschnitt. Abgedunkelte Teile bleiben außerhalb.':+k>=0&&!draft.labels[k].trim()?'Diese Zeile ist leer. Trage unter „Schrift“ einen Text ein.':sideHidden(k)?'Wähle unter „Stil“ eine Form zum Einblenden.':'Ecken skalieren · Seiten strecken · Kreis dreht · Strg + Seite neigt'
}
function sideHidden(k){return (k==='head'||k==='foot')&&draft.look[sideKeys[k]]}
function choose(k,jump=true){
 activePiece=k;id('piece').value=k
 if(k&&jump){
  const previous=$('.tool:not([hidden])')
  if(+k>=0){id('textPart').value=k;showPanel(1)}
  else{if(k!=='photo')selectSide(k);showPanel(k==='photo'?3:0)}
  if(innerWidth>680&&previous?.hidden){$('.controls').scrollTop=0;$('.desk').scrollTop=0}
 }
 syncTools();historyUI();paintGuide()
 updateDragHint()
}
function transform(d,p,e){
 const {n,box:b,start}=d
 if(n<0)return new DOMMatrix().translate(Math.round(p.x-start.x),Math.round(p.y-start.y))
 const m=b.mtx,center=m.transformPoint({x:b.w/2,y:b.h/2})
 if(n===8){
  const angle=v=>Math.atan2(v.y-center.y,v.x-center.x)*180/Math.PI
  let degrees=angle(p)-angle(start)
  if(e.shiftKey)degrees=Math.round(degrees/15)*15
  return new DOMMatrix().translate(center.x,center.y).rotate(degrees).translate(-center.x,-center.y)
 }
 const [u,v]=handles[n],a=start.matrixTransform(m.inverse()),z=p.matrixTransform(m.inverse())
 const ox=(1-u)*b.w,oy=(1-v)*b.h
 const dx=(2*u-1)*b.w,dy=(2*v-1)*b.h
 const deltaX=z.x-a.x,deltaY=z.y-a.y
 let sx=dx?1+deltaX/dx:1,sy=dy?1+deltaY/dy:1
 if(dx&&dy&&!e.shiftKey)sx=sy=1+(dx*deltaX+dy*deltaY)/(dx*dx+dy*dy)
 const action=m.translate(ox,oy)
 if(e.ctrlKey&&(!dx||!dy)){
  action.multiplySelf(new DOMMatrix([1,dx?deltaY/dx:0,dy?deltaX/dy:0,1,0,0]))
 }else action.scaleSelf(bounds(sx,.02,20),bounds(sy,.02,20))
 return action.translate(-ox,-oy).multiply(m.inverse())
}
function applyTransform(before,op){
 const keys=[activePiece]
 if(id('carry').checked){
  if(activePiece==='head')keys.push('0','1','2')
  if(activePiece==='foot')keys.push('3','4')
 }
 const poses=poseOf(draft,x)
 for(const k of keys){
  const l=boxes[k]?.layer;if(!l)continue
  const s=before[k],m=op.multiply(new DOMMatrix([s.a,s.b,s.c,s.d,l.x+s.dx,l.y+s.dy]))
  if(m.a*m.d-m.b*m.c<.0004||Math.max(Math.abs(m.a),Math.abs(m.b),Math.abs(m.c),Math.abs(m.d))>30)continue
  Object.assign(poses[k],{a:m.a,b:m.b,c:m.c,d:m.d,dx:m.e-l.x,dy:m.f-l.y})
 }
 if(activePiece==='photo')syncZoom(poses.photo)
 repaint();render(true)
}
function bindPosition(){
 id('piece').add(new Option('Ebene wählen',''))
 for(const k of poseNames){
  id('piece').add(new Option(pieces[k],k))
  if(+k>=0){id('textPart').add(new Option(pieces[k],k));id(inputs[k]).setAttribute('aria-label',pieces[k])}
 }
 id('piece').onchange=()=>choose(id('piece').value)
 id('textPart').onchange=()=>choose(id('textPart').value)
 id('backPose').onclick=()=>undoPose(past,future)
 id('nextPose').onclick=()=>undoPose(future,past)
 id('resetPiece').onclick=()=>{if(activePiece){checkpoint();poseOf(draft,x)[activePiece]=resetPose()[activePiece];syncTools();render()}}
 id('resetAll').onclick=()=>{checkpoint();draft.positions[x.h]=resetPose();syncTools();render()}
 id('center').onclick=()=>{choose('photo');id('resetPiece').click()}
 const s=id('stage')
 id('fitView').onclick=()=>{mark(id('fitView'),s.classList.toggle('small'));paintGuide()}
 const observer=new ResizeObserver(()=>{if(!studio.hidden&&liveLayers)paintGuide()})
 observer.observe(s);observer.observe(id('dragView'))
 s.onpointerdown=e=>{
  if(!liveLayers||!e.isPrimary||e.button!==0)return
  const start=pointer(e),n=Number(e.target.dataset.n??-1)
  if(n<0&&!(e.altKey&&boxes[activePiece]))choose(pick(start))
  if(!activePiece||!boxes[activePiece])return
  e.preventDefault();s.setPointerCapture(e.pointerId);s.focus({preventScroll:true})
  drag={id:e.pointerId,start,n,box:boxes[activePiece],before:structuredClone(poseOf(draft,x))}
 }
 s.onpointermove=e=>{
  if(!drag){if(liveLayers)s.style.cursor=pick(pointer(e))?'move':'default';return}
  if(drag.id!==e.pointerId)return
  const p=pointer(e)
  if(!drag.changed){
   if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)<2)return
   checkpoint();drag.changed=true
  }
  applyTransform(drag.before,transform(drag,p,e))
 }
 s.onlostpointercapture=()=>{const changed=drag?.changed;drag=null;if(changed)render()}
 s.ondblclick=()=>{if(activePiece&&+activePiece>=0){setTools(true);choose(activePiece);id(inputs[activePiece]).select()}}
 studio.addEventListener('keydown',e=>{
  if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
  if(e.ctrlKey&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault();id(e.key.toLowerCase()==='z'?'backPose':'nextPose').click()
  }
 },true)
 s.onkeydown=e=>{
  if(!activePiece||!liveLayers||!e.key.startsWith('Arrow'))return
  e.preventDefault();e.stopPropagation()
  const delta=(e.shiftKey?10:1)*(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)
  checkpoint()
  applyTransform(past.at(-1),['ArrowLeft','ArrowRight'].includes(e.key)?new DOMMatrix().translate(delta,0):new DOMMatrix().translate(0,delta))
 }
}
