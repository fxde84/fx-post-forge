let installingUpdate=false
async function initUpdates(){
 const info=await rpc('updateInfo')
 const panel=id('updates'),check=id('checkUpdates'),auto=id('autoUpdates'),install=id('installUpdate')
 const status=text=>id('updateStatusLine').textContent=text
 const show=()=>{if(!panel.open){panel.showModal();panel.scrollTop=0}}
 id('versions').onclick=id('versionShortcut').onclick=id('reviewUpdate').onclick=show
 id('laterUpdate').onclick=()=>id('updateBanner').hidden=true
 id('settingsVersion').textContent=id('versionNumber').textContent='v'+info.version
 id('versions').setAttribute('aria-label','Version '+info.version+' und Updates')
 id('localVersion').textContent='Version '+info.version
 auto.checked=info.automatic
 auto.onchange=async()=>{
  auto.disabled=true
  try{await rpc('updatePreference',{update:auto.checked})}
  catch(e){auto.checked=!auto.checked;notice('Einstellung konnte nicht gespeichert werden. '+e.message)}
  finally{auto.disabled=false}
 }
 id('updateSource').textContent=info.repository?
  'Die Prüfung ruft Versionsangaben von GitHub ab ('+info.repository+'). Deine Bibliothek bleibt lokal. Die Installation erfordert deine Bestätigung.':
  'Diese lokale Ausgabe hat noch keine Updatequelle. Deine Einstellung gilt, sobald eine Ausgabe mit Updatequelle installiert ist.'
 check.disabled=!info.repository
 let offer=null
 async function scan(startup){
  check.disabled=true
  id('updateBanner').hidden=id('newRelease').hidden=true
  id('versions').classList.remove('available');id('versionShortcut').classList.remove('available')
  status('Suche nach Updates …')
  try{
   offer=await rpc('updateCheck',{update:startup})
   const time=new Date().toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})
   if(!offer){status('Auf dem neuesten Stand · Geprüft am '+time+' Uhr');return}
   const title='Version '+offer.version+' ist verfügbar'
   id('offerTitle').textContent=title
   id('releaseHeading').textContent=title+' · '+(offer.size/1048576).toLocaleString('de-DE',{maximumFractionDigits:1})+' MB'
   id('releaseNotes').textContent=offer.notes
   id('versions').classList.add('available');id('versionShortcut').classList.add('available')
   id('updateBanner').hidden=false
   id('newRelease').hidden=false
   status('Geprüft am '+time+' Uhr')
  }catch(e){status('Prüfung fehlgeschlagen. '+e.message)}
  finally{check.disabled=false}
 }
 check.onclick=()=>scan(false)
 install.onclick=async()=>{
  if(installingUpdate)return
  const close=panel.querySelector('[data-close]')
  installingUpdate=true
  panel.setAttribute('closedby','none')
  install.disabled=check.disabled=auto.disabled=close.disabled=true
  panel.oncancel=e=>e.preventDefault()
  status('Update wird vorbereitet …')
  install.textContent='Herunterladen und prüfen …'
  try{
   if(await rpc('updateInstall',{title:offer.version})){status('Neustart …');return}
   status('Installation abgebrochen.')
  }catch(e){status('Update fehlgeschlagen. '+e.message)}
  finally{
   installingUpdate=false
   panel.removeAttribute('closedby')
   panel.oncancel=null
   install.disabled=check.disabled=auto.disabled=close.disabled=false
   install.textContent='Herunterladen und neu starten'
  }
 }
 if(info.repository&&info.automatic)scan(true)
}
