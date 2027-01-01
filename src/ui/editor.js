const inputs=['brandText','line1','line2','live','url']
const drafts=new Map(),types=['Post','Kurztext','Alt-Text','Sticker']
let current,x,draft,serial=0,timer,editTimer,tab=0,head,foot
function baseLabels(v){
 const [first,...rest]=(v.subject||v.cat).toLocaleUpperCase('de').split(/\s+/)
 return [profile.nick||profile.twitch||'LIVE',first,rest.join(' '),'JETZT LIVE',profile.twitch?'twitch.tv/'+profile.twitch:'']
}
function fresh(v){
 return {look:designFor(),labels:baseLabels(v),template:'base',frame:normalPhoto(),fonts:inputs.map(()=>({})),inks:{},texts:v.sets.map(s=>s.slice()),j:0,i:0}
}
function standardColor(d=draft,v=current){
 return themes[d.look.theme][4]||v.palette||'Honig'
}
function originals(){
 const m=current
 id('downloads').replaceChildren(btn('Originalbild speichern',()=>saveOriginal(m),'under'))
}
function choices(el,labels,index,onPick){
 el.replaceChildren(...labels.map((t,i)=>{const b=btn(t,()=>onPick(i));mark(b,i===index);return b}))
}
function updateButtons(el,index){
 Array.from(el.children).forEach((b,j)=>mark(b,j===index))
}
function showPanel(k,sync=true){
 updateButtons(id('tools'),k)
 document.querySelectorAll('.tool').forEach((p,j)=>p.hidden=k!==j)
 if(sync&&current){syncTools();$('.controls').scrollTop=0}
}
Array.from(id('tools').children).forEach((b,k)=>b.onclick=()=>{if(k===1)choose(id("textPart").value);else if(k===3)choose("photo");else showPanel(k)})
function bindPalette(key,top){
 for(const [name,{p}] of Object.entries(kit.styles)){
  const el=btn(name,()=>{if(top)head=name;else foot=name;delete draft.inks[top?'head':'foot'];syncTools();render()})
  el.dataset.style=name
  const strip=document.createElement('i'),colors=top?[p[0],p[2],p[3]]:[p[0],p[5],p[2]]
  strip.style.background='linear-gradient(115deg,'+colors[0]+' 40%,'+colors[1]+' 40% 74%,'+colors[2]+' 74%)'
  el.prepend(strip);id(key).append(el)
 }
}
bindPalette('heads',true);bindPalette('feet',false)
function showCopy(){
 updateButtons(id('editions'),draft.j);updateButtons(id('tabs'),tab)
 id('post').value=draft.texts[draft.j][tab]
 id('message').textContent=''
}
function adjustCaption(v,labels){
 if(fixed(v))return
 const changed=labels.some((s,i)=>s!==baseLabels(v)[i])
 const caption=v.caption
 draft.texts.forEach((set,j)=>{
  if(draft.manual?.has(j))return
  set[2]=changed||v.kind==='raw'||v.kind==='crop'?[caption,labels.filter(Boolean).length?'Aufschrift „'+labels.filter(Boolean).join(' – ')+'“.':''].filter(Boolean).join(' '):v.sets[j][2]
 })
 if(tab===2&&!draft.manual?.has(draft.j))id('post').value=draft.texts[draft.j][2]
}
function showLabels(){
 inputs.forEach((s,i)=>id(s).value=draft.labels[i])
 id('template').value=draft.template
}
const fixed=()=>false
function updatePoster(selected){
 liveLayers=null;drag=null
 x=current.variants[draft.i]
 const base=fixed(current)
 id('design').hidden=base;id('material').hidden=!base
 boxes={};past=[];future=[]
 id('surface').width=x.w;id('surface').height=x.h
 showFormats();originals();showLabels()
 choose(selected??(!id('lettering').hidden?id('textPart').value:id('photoTools').hidden?'':'photo'),false)
 render()
}
function selectPoster(v,index){
 current=v
 const d=workingCopy(v)
 if(d.loaded)rememberDesign(d,v.variants[d.i])
 else if(d.layouts[pixels(v.variants[d.i])])switchDesign(v,d,d.i)
 let target=index??d.i
 if(index==null&&!matching(v.variants[target]))target=Math.max(0,v.variants.findIndex(matching))
 draft=d
 switchDesign(v,d,target)
 id('motifName').title=id('motifName').textContent=v.title
 id('activeTopic').title=id('activeTopic').textContent=v.cat
 id('notice').textContent=v.notice||(v.kind==='crop'?'Für dieses ältere Plakat wird der mittlere Bildausschnitt verwendet.':'')
 id('linkMix').disabled=!profile.twitch
 id('files').open=fixed(v)
 id('prior').disabled=id('after').disabled=shown.length<2
 setupPosting(v);updatePoster()
}
function setupPosting(v){
 choices(id('editions'),v.sets.map((_,j)=>'Vorlage '+(j+1)),draft.j,j=>{draft.j=j;showCopy()})
 choices(id('tabs'),types,tab,i=>{tab=i;showCopy()})
 showCopy()
}
function openEditor(v,index){
 if(!v)return
 head=drafts.get(v)?.head||null;foot=drafts.get(v)?.foot||null;tab=0
 enterStudio();id('posting').scrollTop=id('toolOptions').scrollTop=0
 showPanel(0,false)
 selectPoster(v,index)
}
async function render(defer=false){
 clearTimeout(editTimer)

 draft.head=head;draft.foot=foot;updateDraftPanel()
 const token=++serial,v=current,q=x,a=head||standardColor(),b=foot||standardColor(),base=fixed(v)
 const save=id('saveMix')
 save.disabled=true;id('saveDesign').disabled=true;id('enlarge').disabled=true
 if(defer){
  if(!drag)editTimer=setTimeout(()=>render(),60)
  return
 }
 const labels=posterLabels()
 adjustCaption(v,labels)
 const look={...structuredClone(draft.look),fonts:structuredClone(draft.fonts),inks:structuredClone(draft.inks)}
 styleState(look);updateDragHint()
 const pos=poseOf(draft,q)
 for(const [key,value] of [['heads',a],['feet',b]])for(const button of id(key).children)mark(button,button.dataset.style===value)
 id('renderState').textContent='Vorschau wird erstellt …'
 try{
  const layers=await getLayers(q,v,a,b,labels,baseLabels(v),{...draft.frame},look)
  if(token!==serial)return
  liveLayers=layers
  arrange(layers,pos)
  syncSwatches()
  if(!id('colors').hidden&&!painting&&document.activeElement!==id('hue'))colorUI()
  if(painting)return
  id('enlarge').disabled=false;id('saveDesign').disabled=!!presetError
  save.disabled=false
  save.textContent=exportCaption()
  id('renderState').textContent=q.w+' × '+q.h+' px · '+(base?'Original':(look.blank?'Blanko':themes[look.theme][0])+' · '+a+' / '+b)
 }catch(e){
  if(token!==serial)return
  id('renderState').textContent='Das Bild konnte nicht geladen werden.'
  console.error(e)
 }
}
function step(d){
 if(shown.length<2)return
 const next=shown[(shown.indexOf(current)+shown.length+d)%shown.length]
 if(!drafts.has(next)&&!savedFor(next).length)workingCopy(next).look=draft.look.blank?designFor():structuredClone(draft.look)
  selectPoster(next)
}
id('prior').onclick=()=>step(-1);id('after').onclick=()=>step(1)
id('same').onclick=()=>{foot=head||standardColor();draft.inks.foot={...draft.inks.head};syncTools();render()}
id('restore').onclick=()=>{head=foot=null;draft.inks={};syncTools();render()}
id('enlarge').onclick=()=>{
 const large=id('large')
 large.width=x.w;large.height=x.h
 large.getContext('2d').drawImage(id('surface'),0,0)
 id('light').showModal()
}
id('light').onclick=()=>id('light').close()
studio.addEventListener('keydown',e=>{
 if(['SELECT','TEXTAREA','INPUT'].includes(e.target.tagName)||e.metaKey||e.altKey||e.ctrlKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
})
inputs.forEach((s,i)=>id(s).oninput=()=>{
 draft.labels[i]=id(s).value;draft.template='own';id('template').value='own';render(true)
})
function changeTemplate(name){
 if(draft.template==='own')draft.custom=draft.labels.slice()
 const base=baseLabels(current),gameTitle=(current.subject||current.cat).toLocaleUpperCase('de')
 const words={base,live:[base[0],gameTitle,'HEUTE LIVE','KOMM REIN',base[4]],team:[base[0],gameTitle,'GILDENABEND','SPIEL MIT',base[4]],community:[base[0],gameTitle,'COMMUNITY','SEI DABEI',base[4]],own:draft.custom||[base[0],'','','JETZT LIVE',base[4]]}
 for(const [code,line,call] of [['boss','BOSSKAMPF','ZUM RAID'],['speed','BESTZEIT','VOLLGAS'],['tour','AUF TOUR','FAHR MIT'],['rank','RANGLISTE','JETZT LIVE'],['farm','HOFLEBEN','PACK MIT AN'],['night','HORRORNACHT','LICHT AUS'],['start','ERSTE RUNDE','SEI DABEI']])words[code]=[base[0],gameTitle,line,call,base[4]]
 draft.labels=words[name].slice();draft.template=name;showLabels();render()
 if(name==='own'){choose('1');id('line1').focus()}
}
id('template').onchange=()=>changeTemplate(id('template').value)
id('defaultText').onclick=()=>changeTemplate('base')
id('post').oninput=()=>{if(tab===2)(draft.manual??=new Set()).add(draft.j);draft.texts[draft.j][tab]=id('post').value;id('message').textContent=''}
id('undo').onclick=()=>{if(tab===2)draft.manual?.delete(draft.j);draft.texts[draft.j][tab]=current.sets[draft.j][tab];showCopy();if(tab===2)adjustCaption(current,draft.labels)}
id('blank').onclick=()=>{id('post').value='';id('post').oninput();id('post').focus()}
async function copy(txt,msg){
 let ok=false
 if(!txt.trim()){id('message').textContent='Schreibe zuerst deinen Text.';return}
 try{await navigator.clipboard.writeText(txt);ok=true}catch{
 const tmp=document.createElement('textarea');tmp.value=txt;tmp.style.cssText='position:fixed;top:0;left:0;opacity:0';studio.append(tmp);tmp.select();try{ok=document.execCommand('copy')}catch{}tmp.remove()
 }
 if(!ok){window.prompt('Zum Kopieren markieren',txt);return}
 clearTimeout(timer);id('message').textContent=msg;timer=setTimeout(()=>id('message').textContent='',1700)
}
id('copy').onclick=()=>copy(id('post').value,'Text kopiert ✓')
id('linkMix').onclick=()=>copy(record.channel.url,'Link kopiert ✓')
id('saveTxt').onclick=()=>exportText(types.map((t,i)=>t+'\n'+draft.texts[draft.j][i]).join('\n\n'),current.title+'-Texte-'+(draft.j+1)+'.txt')
posterUI()
bindPosition();bindType();bindPhoto();bindColors()
