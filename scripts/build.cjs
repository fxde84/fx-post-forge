const fs=require('fs'),path=require('path')
const root=path.resolve(__dirname,'..')
const out=path.resolve(root,process.argv[2])+'/'
const read=f=>fs.readFileSync(path.resolve(root,'src/ui',f),'utf8').replace(/^\uFEFF/,'').trim()
const inline=(f,type)=>'data:'+type+';base64,'+fs.readFileSync(path.resolve(root,f),'base64')
const {ornaments,paper}=require('./theme.cjs')
const palettes=require('../assets/palettes.json')
const legacy=process.argv.includes('--local-retro')
const styles={},grain={}
for(const [name,p] of Object.entries(palettes)){
 const layers=legacy?{
  decor:inline('local/retro/'+name+'-03.png','image/png'),
  ribbon:inline('local/retro/'+name+'-04.png','image/png')
 }:ornaments(p)
 styles[name]={p,...layers}
}
if(legacy){
 for(const h of [1350,1440,1920])grain[h]=inline('local/retro/Struktur-'+h+'.webp','image/webp')
}else grain[1440]=paper()
const retro=legacy?inline('local/retro/Retro.otf','font/otf'):inline('assets/fonts/LilitaOne.ttf','font/ttf')
let css=read('galerie.css').replace('FONTHERE',retro)+'\n'+read('editor.css')+'\n'+read('app.css')+'\n'+read('studio.css')+'\n'+read('gestaltung.css')+'\n'+read('updates.css')+'\n'+read('navigation.css')
for(const family of ['Shrikhand','DelaGothicOne','LilitaOne'])css+='@font-face{font-family:'+family+';src:url('+inline('assets/fonts/'+family+'.ttf','font/ttf')+')}'
let html='<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src \'self\' data: blob:; connect-src blob:; font-src data:; base-uri \'none\'; form-action \'none\'"><title>FX Post Forge</title><style>'+css+'</style><body data-color="indigo">'+read('app.html')+read('updates.html')+read('liste.html')+read('editor.html')+read('studio.html')+read('gestaltung.html')
const startup=process.argv.includes('--test')?read('../../tests/test.js'):`initApp().then(
 ()=>window.chrome.webview.postMessage({action:'startupReady'}),
 error=>{window.chrome.webview.postMessage({action:'startupFailed'});throw error}
)`
const code='const record='+JSON.stringify({kit:{styles,grain,scenes:{}},items:[],channel:{url:''}})+';\n'+['app','updates','galerie','plakat','stile','position','werkzeuge','editor','studio','gestaltung','navigation'].map(n=>read(n+'.js')).join('\n')+'\n;'+startup
new Function(code)
html+='<script>'+code+'</script></body></html>'
fs.writeFileSync(out+'ui.html',html)
