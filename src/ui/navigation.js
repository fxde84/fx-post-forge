// Galerie und Editor teilen das Hauptfenster. Nur ergänzende Aktionen sind modal.
const compactEditor=matchMedia('(max-width:1100px)')
let showPostingWide=true,showPostingSmall=false,galleryScroll=0

function syncNavigation(){
 const saved=id('state').value==='Mit Entwurf'
 const page=!studio.hidden?'editor':saved?'drafts':'gallery'
 for(const b of id('mainNav').children){
  if(b.id==='go'+page)b.setAttribute('aria-current','page')
  else b.removeAttribute('aria-current')
 }
 id('galleryTitle').textContent=saved?'Entwürfe':'Meine Motive'
 id('goeditor').title=data.length?'Editor öffnen':'Zuerst ein Motiv importieren'
}
function setTools(open){
 const fold=id('foldTools')
 id('toolOptions').hidden=!open
 fold.setAttribute('aria-expanded',String(open))
 fold.title=open?'Werkzeugoptionen ausblenden':'Werkzeugoptionen einblenden'
 fold.setAttribute('aria-label',fold.title)
}
function syncPosting(){
 const toggle=id('gopanel'),show=compactEditor.matches?showPostingSmall:showPostingWide
 if(!show&&id('posting').contains(document.activeElement))toggle.focus()
 id('posting').hidden=!show
 toggle.setAttribute('aria-expanded',String(show))
 toggle.title=show?'Posting-Text ausblenden':'Posting-Text einblenden'
 toggle.setAttribute('aria-label',toggle.title)
}
function togglePosting(){
 if(compactEditor.matches)showPostingSmall=!showPostingSmall
 else showPostingWide=!showPostingWide
 syncPosting()
}
function enterStudio(){
 if(studio.hidden)galleryScroll=window.scrollY
 id('gallery').hidden=true
 studio.hidden=false
 syncNavigation()
 syncPosting()
 if(!document.querySelector('dialog:modal'))studio.focus({preventScroll:true})
}
function leaveStudio(){
 if(studio.hidden)return
 serial++;clearTimeout(editTimer);drag=null
 studio.hidden=true
 showPostingSmall=false
 id('gallery').hidden=false
 refresh()
 if(view===4&&shown.includes(current))highlight(shown.indexOf(current))
 window.scrollTo(0,galleryScroll)
}
function resumeEditor(){
 if(!studio.hidden){studio.focus();return}
 if(!data.length){id('import').click();return}
 const v=current||shown[view===4?focusAt:0]||data[0]
 if(!shown.includes(v))reset()
 if(v===current&&drafts.get(v)===draft){
  enterStudio()
  id('prior').disabled=id('after').disabled=shown.length<2
  showFormats();render()
 }else openEditor(v)
}
function setupNavigation(){
 id('gogallery').onclick=()=>{
  leaveStudio()
  if(id('state').value==='Mit Entwurf')reset()
 }
 id('brand').onclick=()=>{leaveStudio();reset();window.scrollTo(0,0)}
 id('goeditor').onclick=resumeEditor
 id('godrafts').onclick=()=>{
  leaveStudio();reset('Mit Entwurf');window.scrollTo(0,0)
 }
 id('gosettings').onclick=()=>id('optionsBox').showModal()
 for(const name of ['paths','pack','versions']){
  id(name).addEventListener('click',()=>id('optionsBox').close(),true)
 }
 id('foldTools').onclick=()=>setTools(id('toolOptions').hidden)
 id('tools').addEventListener('click',e=>{if(e.target.closest('button'))setTools(true)},true)
 id('gopanel').onclick=id('hidePosting').onclick=togglePosting
 compactEditor.addEventListener('change',()=>{showPostingSmall=false;syncPosting()})
 // Während einer laufenden Dateioperation darf auch wiederholtes Esc den Dialog nicht schließen.
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(exporting||committing||installingUpdate)){
   e.preventDefault();e.stopImmediatePropagation()
  }
 },true)
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||studio.hidden||document.querySelector('dialog:modal'))return
  e.preventDefault()
  if(compactEditor.matches&&showPostingSmall){togglePosting();return}
  if(activePiece){choose('');return}
  leaveStudio()
  const i=shown.indexOf(current)
  const target=id('grid').children[i]||$('#mainNav [aria-current]')
  target.focus({preventScroll:true})
  if(i>=0)target.scrollIntoView({block:'nearest',inline:'nearest'})
 })
 options();switchView(1);syncPosting()
}
setupNavigation()
