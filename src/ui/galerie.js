const id=s=>document.getElementById(s),$=s=>document.querySelector(s)
function btn(txt,click,cls=''){let b=document.createElement('button');b.textContent=txt;b.onclick=click;b.className=cls;return b}
function mark(el,yes){el.setAttribute('aria-pressed',String(yes))}
const data=record.items,unique=list=>[...new Set(list)]
const compare=new Intl.Collator('de',{numeric:true,sensitivity:'base'}).compare
let view=1,game='',shown=[],focusAt=0
const icons=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 3h18v18H3zM9 3v18M13 8h4M13 12h4','M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18','M3 4h18v12H3zM3 20h4M10 20h4M17 20h4']
const views=['Galerie','Themenleiste','Kontaktbogen','Filmstreifen']
views.forEach((name,j)=>{
 const b=btn('',()=>switchView(j+1));b.title=(j+1)+' · '+name;b.setAttribute('aria-label',name)
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[j]+'"/></svg>';id('views').append(b)
})
function switchView(k){
 view=k;document.body.dataset.view=k
 Array.from(id('views').children).forEach((el,i)=>mark(el,i+1===k))
 refresh()
}
const norm=t=>t.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/ß/g,'ss')
function matching(x){return (!id('platform').value||x.platforms.includes(id('platform').value))&&(!id('type').value||x.ratio===id('type').value)}
function options(){
 const all=data.flatMap(v=>v.variants)
 for(const [key,labels] of Object.entries({platform:['Alle Plattformen',...unique(all.flatMap(x=>x.platforms))],type:['Alle Formate',...unique(all.map(x=>x.ratio))],state:['Alle Status',...unique(data.map(v=>v.state)),"Mit Entwurf","Exportiert","Noch nicht exportiert","Gepostet"],sort:['Neueste zuerst','Älteste zuerst','Titel A–Z','Thema A–Z','Plattform','Format','Status']})){
  const s=id(key);s.replaceChildren(...labels.map((v,i)=>new Option(v,i?v:'')));s.onchange=refresh
 }
}
function picture(v){
 const img=new Image();img.alt=v.title;img.loading='lazy';img.src=asset(v.gallery||v.thumb);img.className=v.kind||'';img.decoding='async'
 return img
}
function highlight(i){
 if(!shown.length)return
 focusAt=(i+shown.length)%shown.length
 const v=shown[focusAt];id('hero').replaceChildren(picture(v));id('hero').title=v.title
 Array.from(id('grid').children).forEach((b,j)=>mark(b,j===focusAt))
 const active=id('grid').children[focusAt]
 if(active)id('grid').scrollLeft=active.offsetLeft-id('grid').offsetLeft-(id('grid').clientWidth-active.offsetWidth)/2
}
function refresh(){
 const words=norm(id('query').value).split(/\s+/),status=id('state').value
 const browsing=!id('query').value.trim()&&!status&&!id('platform').value&&!id('type').value
 const all=data.filter(v=>(!status||v.state===status||matchesStudio(v,status))&&v.variants.some(matching)&&words.every(w=>norm([v.title,v.n,v.cat,v.tags,v.state,...v.variants.flatMap(y=>[...y.platforms,y.ratio,y.use]),...v.sets.flat()].join(' ')).includes(w)))
 const cats=['',...topicNames]
 const byGame=(v,c)=>!c||v.cat===c
 id('gameList').replaceChildren(...cats.map(c=>{
 const b=btn(c||(browsing?'Alle Motive':'Alle Treffer'),()=>{game=c;refresh();$('#gameList [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'})})
 b.title=c||b.textContent
 const counter=document.createElement('span');counter.textContent=all.filter(v=>byGame(v,c)).length
 b.append(counter);mark(b,c===game);return b
 }))
 const sort=id('sort').selectedIndex
 const key=v=>[0,0,v.title,v.cat,v.variants.find(matching).platforms[0],v.variants.find(matching).ratio,v.state][sort]
 shown=all.filter(v=>byGame(v,game)).sort((a,b)=>sort===0?+b.n- +a.n:sort===1?+a.n- +b.n:compare(key(a),key(b)))
 id('gameName').textContent=game||(browsing?'Alle Motive':'Alle Treffer');id('counts').textContent=shown.length+(shown.length===1?' Bild':' Bilder')
 id('cinema').hidden=view!==4||!shown.length;id('empty').hidden=!!shown.length
 id('grid').replaceChildren(...shown.map((v,i)=>{
 const b=btn('',()=>view===4&&focusAt!==i?highlight(i):showTargets(v),'tile')
 b.dataset.n=v.n;b.title=v.n+' · '+v.title+' · '+v.cat+(v.state==='Aktiv'?'':' · '+v.state);b.setAttribute('aria-label',b.title)
 b.append(picture(v));studioBadge(b,v)
 const info=document.createElement('span');info.className='legend'
 const title=document.createElement('strong');title.textContent=v.title
 const detail=document.createElement('span');detail.textContent=v.cat+' · '+v.sets.length+(v.sets.length===1?' Textvorlage':' Textvorlagen')
 info.append(title,detail);b.append(info);return b
 }))
 updateStatus();syncNavigation();if(view===4)highlight(0)
}
id('heroPrev').onclick=()=>highlight(focusAt-1);id('heroNext').onclick=()=>highlight(focusAt+1)
id('hero').onclick=id('make').onclick=()=>showTargets(shown[focusAt])
id('searchToggle').onclick=()=>{
 const panel=id('searchMenu')
 panel.hidden=!panel.hidden
 id('searchToggle').setAttribute('aria-expanded',String(!panel.hidden))
 if(!panel.hidden)id('platform').focus()
}
id('query').oninput=refresh
function reset(status=''){game='';id('query').value='';options();id('state').value=status;refresh()}
id('clear').onclick=id('reset').onclick=()=>reset()
