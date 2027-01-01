// Ein Stil liefert Schrift, Dekor und Startfarben. Die beiden Konturen bleiben einzeln wechselbar.
const themes={
 retro:['Retro','Klassiker · Retro-Druck','arch','band',null],
 fantasy:['Fabelreich','Fantasy · Rollenspiele & Abenteuer','crest','seal','Honig','132830 08141d f5c563 239a98 fff2ca 216366 10393d'],
 neon:['Neon','Synthwave · Action & Musikspiele','flat','tube','Blitzlicht','170933 090527 48fcff ff39c8 fff4fa bc31a4 53218f'],
 racing:['Vollgas','Rennen · Sport & Wettbewerb','slope','slash','Glut','17191f 0a0b12 fbe630 ff3a18 fffff0 f32a12 861b10'],
 cozy:['Landzeit','Aufbau · Landwirtschaft & gemütliche Spiele','wave','cloud','Wald','114736 113528 ffea93 79d491 fff8dc d66532 184938'],
 orbit:['Orbit','Science-Fiction · Weltraum & Strategie','plate','module','Eis','081826 020d17 67e6ff f5974a e4faff 12576c 072a45'],
 pixel:['Pixel','Jump ’n’ Run · Arcade & Sandbox','steps','block','Allianz','1e3293 181338 ffd636 46dfff fffffa 7a34d1 342185'],
 horror:['Schatten','Horror · Mystery & Survival','rip','brush','Rose','160e14 06060b ff4634 a52129 f6ece0 991623 320c16'],
 gala:['Gala','Art déco · Premieren & Events','fan','plaque','Honig','133f40 071d25 f7cd77 ba7437 fff5d3 146159 09282f'],
 comic:['Comic','Pop-Art · Action & Koop','bolt','burst','Pop-Art','e53036 1b1229 ffda35 0e9ce8 fff8da ef373f a50c41'],
 sea:['Ahoi','Seefahrt · Reisen & Entdeckung','swell','scroll','Lagune','064a64 08253f ffb343 23b6b2 fff0cd d84932 a62330'],
 aurora:['Nordlicht','Polarhimmel · Erkundung & Survival','ice','prism','Eis','27205c 0a1034 64ffcd 9684ff f3faff 5045a6 212057']
}
const tops={arch:'Bogen',crest:'Wappen',flat:'Gerade',slope:'Schräge',wave:'Welle',plate:'Konsole',steps:'Stufen',rip:'Riss',fan:'Fächer',bolt:'Blitz',swell:'Brandung',ice:'Eiszapfen'}
const bottoms={footArc:'Bogen',footFlat:'Gerade',band:'Band',seal:'Siegel',tube:'Kapsel',slash:'Pfeil',cloud:'Wolke',module:'Modul',block:'Pixel',brush:'Pinsel',plaque:'Plakette',burst:'Knall',scroll:'Pergament',prism:'Prisma'}
const patterns={
 footArc:'M0 27H90V2Q45 27 0 2Z',footFlat:'M0 9H90V27H0Z',
 arch:'M0 0H90V25Q45 0 0 25Z',crest:'M0 0H90V11L45 27 0 11Z',flat:'M0 0H90V18H0Z',slope:'M0 0H90V7L0 27Z',
 wave:'M0 0H90V16Q79 28 67 16T45 16T23 16T0 16Z',plate:'M0 0H90V10H73L60 24H30L17 10H0Z',steps:'M0 0H90V24H74V17H58V10H32V17H16V24H0Z',rip:'M0 0H90V11L68 22 71 14 29 26 37 15 0 23Z',
 band:'M0 5H14V0H76V5H90L84 14 90 23H74V18H16V23H0L6 14Z',seal:'M0 13L20 3H70L90 13 70 23H20Z',tube:'M14 2H76A11 11 0 0 1 76 24H14A11 11 0 0 1 14 2Z',slash:'M16 3H90L74 23H0Z',
 cloud:'M12 24Q-5 12 14 8Q18 -5 33 4Q45 -3 56 4Q70 -5 76 8Q95 12 78 24Z',module:'M0 1H75L90 13V25H15L0 13Z',block:'M0 8H7V2H83V8H90V20H83V26H7V20H0Z',brush:'M0 5L72 0 61 5 90 4 80 13 89 17 10 26 18 20 1 21 9 10Z',
 fan:'M0 0H90V8H79V13H66V18H56L45 27 34 18H24V13H11V8H0Z',
 bolt:'M0 0H90V21L58 13 62 25 37 15 41 27 0 11Z',
 swell:'M0 0H90V10C52 40 38 -7 0 24Z',
 ice:'M0 0H90V9L80 26 75 13 69 18 61 9 53 24 48 15 45 27 37 10 29 20 24 12 19 24 15 14 10 27 0 10Z',
 plaque:'M0 8H8V5H16V2H74V5H82V8H90V18H82V21H74V24H16V21H8V18H0Z',
 burst:'M1 4L19 7 15 0 38 5 48 0 63 5 81 0 76 7 90 5 84 14 90 22 70 20 74 27 51 21 35 27 28 21 9 26 15 19 0 21 7 13Z',
 scroll:'M10 3Q10 0 15 0H22V5H68V0H75Q80 0 80 3V23Q80 26 75 26H68V21H22V26H15Q10 26 10 23Z M7 4V22H2L5 13 2 4Z M83 4V22H88L85 13 88 4Z',
 prism:'M1 13L12 1 21 13 12 25Z M16 1H74L65 13 74 25H16L25 13Z M69 13L78 1 89 13 78 25Z'
}
const styleFonts={retro:'Retro',fantasy:'Georgia',neon:'DelaGothicOne',racing:'Impact',cozy:'Shrikhand',orbit:'DelaGothicOne',horror:'Impact',pixel:'pixel',gala:'Georgia',comic:'DelaGothicOne',sea:'Shrikhand',aurora:'LilitaOne'}
const studioFonts=['Retro','Shrikhand','DelaGothicOne','LilitaOne']
const readyFonts=()=>Promise.all(studioFonts.map(name=>document.fonts.load('120px '+name)))
function inks(theme,name){
 const def=themes[theme],p=kit.styles[name].p
 if(theme==='retro')return p
 if(name===def[4])return def[5].split(' ').map(s=>'#'+s)
 const q=p.slice();if(p[0]==='#ffab0c')q[0]='#4f193a'
 return q
}
const designFor=(theme='retro')=>({theme,top:themes[theme][2],bottom:themes[theme][3]})
function posterUI(){
 for(const [k,[name]] of Object.entries(themes)){
  const el=btn('',()=>applyTheme(k))
  el.dataset.theme=k;el.title=name+' · '+themes[k][1];el.setAttribute('aria-label',name)
  const canvas=document.createElement('canvas');canvas.width=490;canvas.height=200;el.append(canvas);id('presets').append(el)
  readyFonts().then(()=>{
   const c=canvas.getContext('2d'),p=inks(k,themes[k][4]||'Allianz')
   c.save();c.scale(490/1080,490/1080);sky(c,k,p,0);c.restore()
   c.fillStyle=p[1]+'55';c.fillRect(0,0,490,200)
   const gold=['racing','pixel','fantasy','gala','comic'].includes(k)
   letter(c,['cozy','sea'].includes(k)?name:name.toUpperCase(),245,100,426,78,styleFonts[k],gold?p[2]:p[4],p[1],7,['racing','neon','comic'].includes(k)?-.17:0,['orbit','horror','gala'].includes(k)?12:0)
  })
 }
 for(const [list,mapping,key] of [['topShapes',tops,'top'],['bottomShapes',bottoms,'bottom']]){
  for(const [code,name] of Object.entries(mapping)){
   const el=btn(name,()=>{draft.look[key]=code;draft.look[key==='top'?'hideHead':'hideFoot']=false;render()})
   el.dataset.shape=code;el.insertAdjacentHTML('afterbegin','<svg viewBox="-1 -1 92 30" aria-hidden="true"><path d="'+patterns[code]+'"/></svg>')
   id(list).append(el)
  }
 }
 id('resetLook').onclick=()=>applyTheme('retro')
}
function applyTheme(k){
 if(draft.look.blank&&poseOf(draft,x).photo.mode===3)poseOf(draft,x).photo={...neutral}
 if(draft.look.blank&&!draft.labels.some(Boolean)){
  draft.labels=baseLabels(current);draft.template='base';showLabels()
 }
 draft.look=designFor(k);head=foot=null;draft.inks={};syncTools();render()
}
function styleState(look){
 const theme=look.theme
 syncBorders()
 id('genre').textContent=look.blank?'Blanko · Unter „Bild“ kannst du die Größe anpassen. Wähle eine Form oder füge unter „Schrift“ Text hinzu.':themes[theme][1]
 for(const b of id('presets').children)mark(b,!look.blank&&b.dataset.theme===theme)
 for(const [key,shape] of [['topShapes',look.top],['bottomShapes',look.bottom]])for(const b of id(key).children)mark(b,!(key==='topShapes'?look.hideHead:look.hideFoot)&&b.dataset.shape===shape)
 for(const [key,side] of [['heads',true],['feet',false]])for(const b of id(key).children){
  const p=inks(theme,b.dataset.style)
  b.firstChild.style.background='linear-gradient(115deg,'+p[0]+' 40%,'+p[side?2:5]+' 40% 74%,'+p[side?3:2]+' 74%)'
 }
}
function pathInk(c,d,fill,line,width=1){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
}
function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function disc(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill()}
function ramp(c,y1,y2,...colors){
 const g=c.createLinearGradient(0,y1,0,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function randomizer(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function letter(c,word,cx,cy,w,h,font,fill,edge,stroke=0,skew=0,spacing=0){
 if(!word.trim())return
 if(customText(c,word,cx,cy,w,h,font,fill,edge,stroke,skew,spacing))return
 fill=c.format?.fill||fill;edge=c.format?.edge||edge
 if(font==='pixel'&&word.length<26){
  const tile=document.createElement('canvas');tile.width=420;tile.height=30
  const p=tile.getContext('2d');p.font='bold 20px monospace';p.letterSpacing='2.5px';p.fillStyle='#fff';p.fillText(word,1,22)
  const bits=p.getImageData(0,0,420,30).data
  let cells=[],l=420,r=0,a=30,b=0
  for(let y=0;y<30;y++)for(let x=0;x<420;x++)if(bits[(y*420+x)*4+3]>99){cells.push([x,y]);l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,y);b=Math.max(b,y)}
  const z=Math.min(w/(r-l+1),h/(b-a+1)),ox=cx-(r+l+1)*z/2,oy=cy-(a+b+1)*z/2
  stroke=Math.min(stroke,1.3*z)
  for(const [x,y] of cells)rect(c,Math.round(ox+x*z)-stroke,Math.round(oy+y*z)-stroke,Math.ceil(z)+stroke*2,Math.ceil(z)+stroke*2.7,edge)
  for(const [x,y] of cells)rect(c,Math.round(ox+x*z),Math.round(oy+y*z),Math.round(ox+(x+1)*z)-Math.round(ox+x*z),Math.round(oy+(y+1)*z)-Math.round(oy+y*z),fill)
  return
 }
 c.save();c.font=(['Georgia','Arial','Consolas','Courier New'].includes(font)?'bold ':'')+'180px "'+font+'", "Arial Black", sans-serif'
 c.textAlign='center';c.textRendering='optimizeLegibility';c.letterSpacing=spacing+'px'
 const m=c.measureText(word),a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent
 const sw=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),sh=Math.max(1,a+d)
 const scale=Math.min(w/sw,h/sh)
 const sx=Math.min(w/sw,scale*1.3),sy=Math.min(h/sh,scale*1.5)
 c.translate(cx,cy);c.transform(1,0,skew,1,0,0);c.scale(sx,sy)
 const x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y=(a-d)/2
 if(edge&&stroke){c.strokeStyle=edge;c.lineJoin='round';c.lineWidth=2*stroke/Math.sqrt(sx*sy);c.strokeText(word,x,y)}
 c.fillStyle=fill;c.fillText(word,x,y);c.restore()
}
// Gleiche Randverzierungen auf beiden Seiten des Plakats.
function mirrored(c,paint){
 for(const side of [1,-1]){
  c.save()
  if(side<0){c.translate(1080,0);c.scale(-1,1)}
  paint()
  c.restore()
 }
}
function decoFan(c,x,y,size,ink,ground){
 c.save();c.translate(x,y);c.scale(size,size)
 for(let i=-4;i<=4;i++){
  c.save();c.rotate(i*.275)
  const h=110-10*Math.abs(i)
  pathInk(c,'M0 0L-10 -'+(h-14)+' 0 -'+h+' 10 -'+(h-14)+'Z',ground,ink,2.4)
  pathInk(c,'M0 -19V-'+(h-11),null,ink,2)
  c.restore()
 }
 c.restore()
}
function sky(c,k,p,offset){
 const [base,dark,key,alt,lit]=p,r=randomizer(512)
 c.save()
 rect(c,0,0,1080,1100,base);c.translate(0,offset)
 function stars(count,col){
  for(let i=0;i<count;i++){
   let x=r()*1080,y=r()*900-300,s=r()*2.2+.45
   disc(c,x,y,s,col)
   if(i%11===1){rect(c,x-1,y-7,2,14,col);rect(c,x-5,y-1,10,2,col)}
  }
 }
 if(k==='gala'){
  rect(c,0,-300,1080,1100,ramp(c,-70,500,dark,base,dark))
  for(let i=-15;i<=15;i++)pathInk(c,'M540 540L'+(540+i*115)+' -300',null,key+'34',i%3?2:6)
  mirrored(c,()=>{
   pathInk(c,'M18 580V18H462L508 64M33 580V132L132 33H437L465 61M51 578V155L155 51H414',null,key,3)
   pathInk(c,'M78 573V303L111 269V170L215 66H299M92 570V320L128 284V188L233 83',null,alt,4)
   pathInk(c,'M51 44L88 81 51 118 14 81Z M51 186L74 233 51 280 28 233Z',base,key,4)
   pathInk(c,'M51 60L72 81 51 102 30 81Z M51 199L62 233 51 267 40 233Z',key)
   decoFan(c,76,465,1.1,key,base)
  })
  decoFan(c,540,84,.72,key,dark)
 }else if(k==='comic'){
  rect(c,0,-300,1080,1100,key)
  c.save();c.translate(540,277)
  for(let i=0;i<36;i++){
   c.rotate(Math.PI/18)
   pathInk(c,'M0 0L-56 -950 65 -950Z',i%3?base:alt,dark,5)
   pathInk(c,'M0 -275L-12 -950 11 -950Z',dark)
  }
  c.restore()
  for(let y=-300;y<630;y+=16)for(let x=(y%32===4?8:0);x<1080;x+=16)
   disc(c,x,y,Math.min(6,Math.abs(x-540)/83+.6),dark+'75')
  mirrored(c,()=>{
   pathInk(c,'M-20 12L194 173 98 144 205 258 -10 133 58 135Z',lit,dark,9)
   pathInk(c,'M46 286L63 327 108 314 77 351 104 391 60 374 23 405 30 359 -10 334 37 330Z',key,dark,7)
  })
 }else if(k==='sea'){
  rect(c,0,-300,1080,1100,ramp(c,-48,470,base,alt,lit))
  disc(c,881,168,132,key)
  for(let i=0;i<17;i++){
   let x=r()*1150-160,y=r()*257+8
   rect(c,x,y,40+r()*165,3+r()*7,lit+'a0')
  }
  for(const [x,y,s] of [[70,111,1.1],[167,67,.7],[106,183,.6],[942,140,.9],[868,96,.55]]){
   c.save();c.translate(x,y);c.scale(s,s)
   pathInk(c,'M-46 -7Q-19 -13 0 2Q19 -21 44 -16Q17 -8 2 15Q-22 -3 -46 -7Z',dark)
   c.restore()
  }
  for(let i=0;i<6;i++){
   let d='M-160 '+(296+43*i)
   for(let j=0;j<10;j++)d+='q70 -78 140 0'
   pathInk(c,d+'v360H-160Z',[alt,base,dark][i%3],lit,5)
   c.save();c.translate(0,10);pathInk(c,d,null,lit,2);c.restore()
  }
  mirrored(c,()=>{
   pathInk(c,'M-12 655C-52 291 50 182 166 248C108 244 112 361 195 383Q143 421 247 463Q179 532 325 665Z',base,lit,8)
   pathInk(c,'M-6 412Q35 254 109 260Q18 311 44 456M61 428Q45 313 98 277Q60 355 122 417',null,alt,8)
   pathInk(c,'M13 294Q65 174 173 247Q193 286 157 275Q140 261 153 252Q115 248 116 296Q84 303 92 266Q59 297 57 275Z',lit)
   for(let i=0;i<18;i++)disc(c,r()*140,197+r()*53,r()*6+2,lit)
  })
 }else if(k==='aurora'){
  rect(c,0,-300,1080,1100,ramp(c,-100,515,dark,base,alt))
  for(let j=0;j<2;j++){
   const col=j?key:alt
   for(let x=0;x<1080;x+=3){
    const y=95+j*155+76*Math.sin(x/131+j*3)+32*Math.sin(x/57)
    const height=125+r()*130+80*Math.sin(x/113)
    rect(c,x,y-height,3,height+45,ramp(c,y-height,y+45,col+'00',col+'30',col+'89',col+'d8',col+'00'))
   }
  }
  stars(230,lit)
  for(let i=0;i<3;i++){
   let d='M-20 650'
   for(let x=-20;x<=1140;x+=58)d+='L'+x+' '+(315+i*54+101*Math.sin(x/335)+r()*60-60*Math.cos(x/78+i))
   pathInk(c,d+'V760H-20Z',[base,base,dark][i],i?alt:lit,4)
  }
  mirrored(c,()=>{
   for(let j=0;j<6;j++){
    const x=17+j*31,y=220+34*j+r()*51
    for(let i=0;i<9;i++)pathInk(c,'M'+x+' '+(y+i*24)+'l'+(-13-i*5)+' 72h'+(26+i*10)+'Z',dark)
   }
   pathInk(c,'M90 55Q94 113 128 119Q94 122 90 181Q86 122 52 119Q86 113 90 55Z',lit)
  })
 }else if(k==='fantasy'){
  rect(c,0,-300,1080,1070,ramp(c,-100,640,dark,base,alt))
  stars(130,lit+'8c')
  for(let j=0;j<3;j++){
   let d='M-10 730'
   for(let x=-10;x<1160;x+=32)d+=' L'+x+' '+(257+65*j+r()*68+162*Math.sin(x/1050*Math.PI))
   pathInk(c,d+'L1170 730Z',[dark+'59',dark+'a6',dark][j],key+'57',2)
  }
  for(const s of [-1,1]){
   c.save();if(s===1){c.translate(1080,0);c.scale(-1,1)}
   for(let j=0;j<6;j++){
    const x=22+36*j,y=310+j*31+r()*25
    for(let i=0;i<6;i++)pathInk(c,'M'+x+' '+(y+i*15)+'l'+(-13-i*4)+' 42h'+(26+i*8)+'Z',dark)
   }
   pathInk(c,'M21 600V75L74 21H420M40 435V93L93 40H343M21 95L95 21M38 169Q41 88 168 39',null,key,3)
   pathInk(c,'M55 39L73 56 55 74 37 56Z M130 37l10 10 -10 10 -10 -10Z',alt,key,4)
   c.restore()
  }
  pathInk(c,'M452 67H490L508 81H572L590 67H628 M515 51L532 71 540 38 548 71 565 51 558 81H522Z',key,key,3)
 }else if(k==='neon'){
  rect(c,0,-300,1080,1050,ramp(c,-100,540,dark,base,alt))
  stars(125,lit)
  c.save();c.beginPath();c.arc(540,320,288,0,Math.PI*2);c.clip()
  let sun=ramp(c,35,500,'#fff78b','#ff703e',alt)
  for(let y=27;y<580;y+=28)rect(c,240,y,600,Math.max(4,28-(y-30)/21),sun)
  c.restore()
  for(let x=0;x<1080;x+=36){
   let y=235+Math.sin(x/1080*Math.PI)*180+r()*95
   rect(c,x,y,37,390,dark)
   for(let i=0;i<8;i++)if(r()>.3)rect(c,x+4,y+i*10+5,23,3,r()>.7?key:alt)
  }
  for(let i=-16;i<17;i++)pathInk(c,'M540 369L'+(540+i*115)+' 650',null,key+'7d',2)
  for(let i=0;i<11;i++)rect(c,0,399+i*i*2,1080,2,key+'78')
  pathInk(c,'M-20 305L154 16H268M1100 305L926 16H812',null,key,7)
 }else if(k==='racing'){
  rect(c,0,-300,1080,1050,dark)
  for(let i=0;i<26;i++){
   const x=r()*1500;pathInk(c,'M'+x+' -240l-460 900h'+(2+r()*40)+'l460 -900Z',i%3?base:lit+'14')
  }
  pathInk(c,'M0 -240H480L0 397Z M1080 110L710 650H1080Z',alt)
  pathInk(c,'M0 225L339 -240H375L0 270Z M1080 233L792 653H752L1080 178Z',key)
  c.save();c.transform(1,0,-.28,1,65,0)
  for(let i=-6;i<7;i++)for(let j=-7;j<6;j++)if((i+j)%2===0)rect(c,42*i,42*j,42,42,lit)
  c.restore()
  for(let j=0;j<6;j++)rect(c,760+r()*200,90+j*14,290,5,lit)
 }else if(k==='cozy'){
  rect(c,0,-300,1080,1100,ramp(c,-110,560,'#99d6dc',lit,key))
  disc(c,883,160,91,key)
  for(let [x,y] of [[85,184],[990,302],[290,32],[689,164]]){
   for(let i=-2;i<3;i++)disc(c,x+i*37,y-Math.sin((i+2)/4*Math.PI)*18,32+(2-Math.abs(i))*10,lit)
   rect(c,x-79,y,158,31,lit)
  }
  pathInk(c,'M0 285Q450 545 1080 265V800H0Z',alt)
  pathInk(c,'M0 420Q235 295 568 442Q860 528 1080 369V780H0Z',base)
  for(let i=0;i<21;i++){
   const x=r()*1080,y=415+r()*113
   for(let j=0;j<5;j++)disc(c,x+10*Math.cos(j*1.257),y+10*Math.sin(j*1.257),7,lit)
   disc(c,x,y,7,key)
  }
  for(let x of [112,967]){
   pathInk(c,'M'+x+' 380q22 -70 -6 -135',null,dark,5)
   for(let j=0;j<4;j++){c.save();c.translate(x+5,276+28*j);c.rotate(j%2?-1:1);c.beginPath();c.ellipse(0,-20,11,26,0,0,7);c.fillStyle=base;c.fill();c.restore()}
  }
 }else if(k==='orbit'){
  rect(c,0,-300,1080,1030,dark);stars(260,lit)
  c.save();c.shadowColor=key;c.shadowBlur=40
  disc(c,980,590,500,ramp(c,70,480,key,base,dark));c.restore()
  c.save();c.translate(812,244);c.rotate(-.43)
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,635,126+i*9,0,0,Math.PI*2);c.strokeStyle=i===1?lit:alt;c.lineWidth=i===1?3:1;c.stroke()}
  c.restore()
  for(let x=0;x<1080;x+=32)rect(c,x,-300,1,1010,key+'1b')
  for(let y=-300;y<701;y+=32)rect(c,0,y,1080,1,key+'1b')
  for(let x of [29,1051]){
   for(let i=0;i<32;i++)rect(c,x-5,i*12+56,i%4?9:17,2,lit)
  }
  pathInk(c,'M60 100V35H130M1020 100V35H950M60 351V411H130M1020 351V411H950',null,key,5)
  for(let j=0;j<9;j++)rect(c,766+j*22,57,14,9,j<6?alt:base)
 }else if(k==='pixel'){
  rect(c,0,-300,1080,1100,ramp(c,0,580,base,alt))
  for(let [x,y] of [[48,90],[870,160],[736,-22],[202,270],[32,350]]){
   for(let j=0;j<3;j++)rect(c,x-j*26,y+j*23,80+j*52,24,lit)
  }
  for(let x=0;x<1080;x+=30){
   const y=332+Math.round(4*Math.sin(x*.021)+r()*1.7)*24
   rect(c,x,y,30,510,dark);rect(c,x,y,30,15,'#89de5c');rect(c,x,y+15,30,21,'#359f5a')
   for(let i=0;i<6;i++)if(r()>.45)rect(c,x+7,y+49+i*26,13,13,base)
  }
  for(let x of [103,915])pathInk(c,'M'+x+' 182h18v15h18v-15h18v-12h24v12h12v36h-12v12h-12v12h-12v12h-24v-12h-12v-12h-12v-12h-12v-36h6Z','#ff3865',dark,6)
 }else if(k==='horror'){
  rect(c,0,-300,1080,1050,ramp(c,25,614,dark,base,alt))
  disc(c,831,191,139,key)
  for(let i=0;i<52;i++){
   const x=r()*1080,w=4+r()*22,y=225+r()*270
   pathInk(c,'M'+(x-w)+' 740L'+x+' '+y+'l'+w+' 470Z',dark)
   for(let j=0;j<6;j++)pathInk(c,'M'+x+' '+(y+70+j*34)+'l'+(r()*130-65)+' -65',null,dark,2+r()*5)
  }
  for(let i=0;i<300;i++)rect(c,r()*1080,r()*700,r()*65,1,lit+'23')
 }
 c.restore()
}
function upperPanel(c,look,p,m,u,h,upper){
 const {theme:k,top:shape}=look,[base,dark,key,alt,lit]=p,r=randomizer(191)
 // Beim freien Spielbild die höchsten Punkte der Kontur auf dem Bild halten.
 const rise={crest:26,slope:49,plate:20,wave:28,steps:34,rip:31,fan:15,bolt:15,swell:4}
 const edge=m.base-u,low=Math.max(k==='retro'?528:460,edge+(m.scene.y==null?rise[shape]||0:0))
 let d
 if(shape==='arch')d='M0 '+(edge+92)+'Q540 '+(edge-92)+' 1080 '+(edge+92)
 if(shape==='flat')d='M0 '+low+'H1080'
 if(shape==='crest')d='M0 '+(low-26)+'L165 '+(low-26)+' 540 '+(low+73)+' 915 '+(low-26)+'H1080'
 if(shape==='slope')d='M0 '+(low+68)+'L1080 '+(low-49)
 if(shape==='plate')d='M0 '+(low-20)+'H207l66 61H807l66 -61H1080'
 if(shape==='fan')d='M0 '+(low-15)+'h127v15h155v16h161l97 35 97 -35h161v-16h155v-15h127'
 if(shape==='bolt')d='M0 '+(low-12)+'l465 72 -55 -67 333 53 -51 -60 388 64'
 if(shape==='swell')d='M0 '+(low+62)+'c395 -196 674 150 1080 -58'
 const icicle=i=>i%3===0?57:i%2?25:40
 if(shape==='ice'){
  d='M0 '+low
  for(let i=0;i<18;i++)d+='l30 '+icicle(i)+'L'+(i*60+60)+' '+low
 }
 if(shape==='wave'){
  d='M0 '+low;for(let i=0;i<6;i++)d+='q45 -56 90 0t90 0'
 }
 if(shape==='steps'){
  d='M0 '+(low+56)+'h135v-30h135v-30h135v-30h270v30h135v30h135v30h135'
 }
 if(shape==='rip'){
  d='M0 '+low
  for(let i=1;i<=27;i++)d+='L'+(i*40)+' '+(low+(r()-.47)*65)
 }
 c.save();c.translate(0,u)
 const edgeStyle=look.edges?.head
 if(edgeStyle||look.blank){
  drawRim(c,d+'V-300H0Z',edgeStyle,p,'head')
  if(look.blank||edgeStyle?.fill){pathInk(c,d+'V-300H0Z',edgeStyle?.fill||base);c.restore();return}
 }
 c.save();c.clip(new Path2D(d+'V-300H0Z'))
 c.translate(0,-u)
 if(k==='retro'){
  rect(c,0,0,1080,h,base)
  if(upper)c.drawImage(upper,0,0)
 }else sky(c,k,p,u)
 c.restore()
 if(edgeStyle){c.restore();return}
 const lines=k==='fantasy'?[[19,dark],[11,key],[6,dark],[2,key]]:k==='neon'?[[20,dark],[13,alt],[6,key]]:k==='cozy'?[[21,dark],[14,lit],[4,base]]:[[20,dark],[13,key],[5,alt]]
 for(const [w,col] of lines)pathInk(c,d,null,col,w)
 if(shape==='fan')decoFan(c,540,low+50,.7,key,dark)
 if(shape==='swell'){
  c.save();c.translate(0,-16);pathInk(c,d,null,lit,4)
  c.translate(0,-9);pathInk(c,d,null,lit,2);c.restore()
 }
 if(shape==='ice')for(let i=0;i<18;i++){
  const y=icicle(i)
  pathInk(c,'M'+(60*i+10)+' '+(low-4)+'l20 '+(y-14)+'v-'+(y-14)+'Z',key+'90')
 }
 if(shape==='crest'){
  c.translate(540,low+59)
  pathInk(c,'M-45 0L0 -47 45 0 0 47Z',dark,key,5)
  pathInk(c,'M-29 0L0 -30 29 0 0 30Z',alt,key,3)
  pathInk(c,'M0 -29L0 0 -29 0Z',lit);pathInk(c,'M0 29L0 0 29 0Z',base)
 }
 c.restore()
}
function heading(c,look,p,labels,special,u){
 const k=look.theme,[base,dark,key,alt,lit]=p,[brand,one,two]=labels
 const duo=!!(one&&two),a=duo?one:'',b=duo?two:one||two
 c.save();c.translate(0,u)
 function title(slot,word,y,w,h,font,col,outline=8,skew=0,space=0,side=540){
  letter(partContext(c,slot),word,side,y,w,h,font,col,dark,outline,skew,space)
 }
 if(k==='gala'){
  title(0,brand,126,618,51,'Georgia',lit,3,0,66)
  mirrored(c,()=>pathInk(c,'M160 180H420L439 195H474M202 191H405L425 207H466',null,key,3))
  title(1,a,234,714,93,'Georgia',lit,6,0,26)
  const y=duo?361:300
  title(duo||!one?2:1,b,y,850,duo?113:158,'Georgia',ramp(c,y-57,y+57,lit,key,alt,key),7,0,7)
 }else if(k==='comic'){
  c.translate(540,230);c.rotate(-.048);c.translate(-540,-230)
  pathInk(c,'M225 39L879 34 829 126 197 133Z',dark,lit,7)
  title(0,brand,84,522,53,'DelaGothicOne',lit,3,-.17,11)
  const pop=(slot,word,y,w,h,tone)=>{
   title(slot,word,y+14,w,h,'DelaGothicOne',alt,15,-.16)
   title(slot,word,y,w,h,'DelaGothicOne',tone,10,-.16)
  }
  pop(1,a,208,715,111,lit)
  pop(duo||!one?2:1,b,duo?345:266,858,duo?117:165,key)
 }else if(k==='sea'){
  title(0,brand,82,578,62,'LilitaOne',lit,7,0,28)
  title(1,a,203,740,106,'Shrikhand',key,10)
  title(duo||!one?2:1,b,duo?345:277,852,duo?120:165,'Shrikhand',lit,11)
 }else if(k==='aurora'){
  title(0,brand,81,614,52,'Arial',lit,4,0,58)
  const y=duo?344:274
  title(1,a,198,755,119,'LilitaOne',key,9,0,16)
  title(duo||!one?2:1,b,y,869,duo?141:176,'LilitaOne',ramp(c,y-70,y+70,lit,lit,key),9,0,5)
 }else if(k==='fantasy'){
  title(0,brand,134,670,55,'Georgia',key,3,0,48)
  pathInk(c,'M177 185H494L508 173H572L586 185H903',null,key,3)
  pathInk(c,'M540 172L553 185 540 198 527 185Z',key)
  title(1,a,252,720,82,'Georgia',lit,6,0,12)
  title(duo||!one?2:1,b,duo?376:314,888,duo?117:155,'Georgia',ramp(c,250,450,lit,key),7,0,3)
 }else if(k==='neon'){
  c.shadowBlur=22;c.shadowColor=key
  title(0,brand,90,620,66,'DelaGothicOne',key,6,-.19,13)
  c.shadowBlur=0
  title(1,a,201,800,102,'DelaGothicOne',lit,10,-.18)
  const y=duo?345:282
  title(duo||!one?2:1,b,y+12,888,duo?122:160,'DelaGothicOne',alt,12,-.18)
  title(duo||!one?2:1,b,y,888,duo?122:160,'DelaGothicOne',ramp(c,y-65,y+65,lit,key,base,lit),6,-.18)
 }else if(k==='racing'){
  c.translate(540,254);c.rotate(-.083);c.translate(-540,-254)
  pathInk(c,'M300 37H849L797 125H248Z',key)
  letter(partContext(c,0),brand,543,80,480,49,'Impact',dark,null,0,-.18,26)
  title(1,a,207,800,134,'Impact',lit,8,-.17)
  title(duo||!one?2:1,b,duo?366:288,915,duo?149:215,'Impact',key,9,-.17)
 }else if(k==='cozy'){
  title(0,brand,93,585,67,'LilitaOne',lit,11,0,12)
  const casing=s=>s.toLocaleLowerCase('de').replace(/(^|\s)\S/g,t=>t.toLocaleUpperCase('de')).replace(/\bWow\b/g,'WoW')
  title(1,c.slots[1].format.letterCase?a:casing(a),212,740,106,'Shrikhand',key,10)
  title(duo||!one?2:1,c.slots[duo||!one?2:1].format.letterCase?b:casing(b),duo?351:285,821,duo?134:170,'Shrikhand',lit,12)
 }else if(k==='orbit'){
  title(0,brand,74,514,45,'Consolas',key,2,0,40)
  pathInk(c,'M104 121h345l24 16h134l24 -16H976',null,key,3)
  title(1,a,208,795,100,'DelaGothicOne',key,4,0,15)
  title(duo||!one?2:1,b,duo?345:284,852,duo?114:160,'DelaGothicOne',lit,6,0,4)
  for(let x=459;x<615;x+=18)rect(c,x,426,12,6,alt)
 }else if(k==='pixel'){
  title(0,brand,76,635,65,'pixel',lit,6)
  title(1,a,205,652,107,'pixel',key,9)
  title(duo||!one?2:1,b,duo?344:274,911,duo?122:176,'pixel',lit,10)
 }else if(k==='horror'){
  title(0,brand,87,582,49,'Georgia',lit,2,0,74)
  title(1,a,193,706,106,'Impact',key,6,0,12)
  title(duo||!one?2:1,b,duo?345:284,856,duo?151:205,'Impact',lit,6,0,9)
  const r=randomizer(714)
  for(let i=0;i<530;i++)rect(c,80+r()*943,127+r()*293,2+r()*22,r()*3,dark+'9a')
  for(let i=0;i<3;i++)pathInk(c,'M'+(740+i*39)+' 107l-147 264 86 -127Z',alt+'b6')
 }
 c.restore()
}
function footerPanel(c,look,p,t,h,labels){
 const [base,dark,key,alt,lit,band,mid]=p,k=look.theme,f=look.bottom,r=randomizer(151)
 c.save();c.translate(0,t)
 if(!look.blank){
 rect(c,0,1170,1080,h-t,ramp(c,1170,1450,base,dark))
 if(k==='neon'||k==='orbit'){
  for(let x=-13;x<=13;x++)pathInk(c,'M540 1120L'+(540+x*195)+' 1700',null,alt+'7c',2)
  for(let y=1260;y<=1720;y+=42)rect(c,0,y,1080,2,key+'5c')
 }
 if(k==='racing'||k==='pixel')for(let x=0;x<1080;x+=36)for(let y=0;y<2;y++)if((x/36+y)%2)rect(c,x,1420+y*36,36,36,lit)
 if(k==='fantasy')pathInk(c,'M22 1160V1375L65 1418H1015L1058 1375V1160M41 1170V1364L83 1402H997L1039 1364V1170',null,key,3)
 if(k==='horror')for(let i=0;i<250;i++)rect(c,r()*1080,1170+r()*485,r()*44,2,alt+'4c')
 if(k==='gala')mirrored(c,()=>{
  pathInk(c,'M21 1170V1409H484L504 1429H540M36 1170V1395H465',null,key,3)
  decoFan(c,69,1394,.75,key,base)
 })
 if(k==='comic')for(let y=1178;y<1710;y+=16)for(let x=y%32<16?0:8;x<1080;x+=16)disc(c,x,y,Math.abs(540-x)/89,dark+'aa')
 if(k==='sea')for(let j=0;j<7;j++){
  let d='M0 '+(1412+j*42)
  for(let x=0;x<9;x++)d+='q30 -20 60 0t60 0'
  pathInk(c,d,null,alt,5)
 }
 if(k==='aurora')for(let i=0;i<175;i++)disc(c,r()*1080,1180+r()*480,r()*2+.7,lit+'a0')
 }
 const paths={
 footArc:'M0 1105Q540 1285 1080 1105V1760H0Z',footFlat:'M0 1130H1080V1760H0Z',
 band:'M12 1140L188 1160Q540 1102 892 1160L1068 1140 1013 1211 1066 1275 875 1262Q540 1299 205 1262L14 1275 67 1211Z',
 seal:'M24 1205L212 1129H868L1056 1205 868 1281H212Z',
 tube:'M151 1134H929A75 75 0 0 1 929 1284H151A75 75 0 0 1 151 1134Z',
 plaque:'M41 1171H103V1152H176V1128H904V1152H977V1171H1039V1243H977V1262H904V1286H176V1262H103V1243H41Z',
 burst:'M39 1131L206 1150 158 1099 361 1138 489 1100 637 1138 893 1096 858 1147 1045 1112 963 1191 1058 1261 870 1251 928 1311 702 1273 569 1308 406 1273 151 1312 208 1259 27 1283 107 1207Z',
 scroll:'M112 1121Q141 1100 178 1129Q540 1108 902 1129Q939 1100 968 1121V1286Q948 1318 901 1287Q540 1307 179 1287Q132 1318 112 1286Z',
 prism:'M124 1130H956L884 1207 956 1284H124L196 1207Z',
 slash:'M178 1132H1057L902 1284H23Z',
 module:'M40 1135H958L1040 1210V1284H122L40 1209Z',
 block:'M58 1160H88V1130H992V1160H1022V1254H992V1284H88V1254H58Z',
 cloud:'M171 1282C55 1305 36 1173 126 1166Q157 1106 244 1134Q329 1095 398 1134Q492 1090 558 1134Q653 1098 745 1134Q830 1097 943 1152C1067 1207 1004 1322 902 1282Q823 1312 743 1280Q623 1315 539 1283Q420 1312 354 1282Q269 1319 171 1282Z',
 brush:'M11 1171L775 1106 686 1139 1079 1118 1013 1164 1080 1163 998 1212 1049 1258 828 1262 876 1278 116 1300 178 1262 0 1274 74 1197Z'
 }
 const d=paths[f],bg=ramp(c,1130,1300,band,mid)
 const rim=look.edges?.foot
 if(rim||look.blank||f==='footArc'||f==='footFlat'){
  drawRim(c,d,rim,p,'foot')
  pathInk(c,d,rim?.fill||bg)
 }else{
 if(k==='neon'){c.shadowBlur=25;c.shadowColor=alt}
 if(f==='scroll')mirrored(c,()=>pathInk(c,'M20 1151L160 1159V1268L19 1281 61 1211Z',band,dark,14))
 if(['plaque','burst','scroll','prism'].includes(f))c.lineJoin='round'
 pathInk(c,d,bg,dark,27);pathInk(c,d,null,key,11);pathInk(c,d,null,dark,4)
 c.shadowBlur=0
 if(f==='plaque')mirrored(c,()=>{
  pathInk(c,'M78 1207H199M110 1192H199M110 1222H199',null,key,4)
  pathInk(c,'M153 1174L183 1207 153 1240 123 1207Z',dark,key,4)
  pathInk(c,'M153 1188L167 1207 153 1226 139 1207Z',key)
 })
 if(f==='burst')mirrored(c,()=>pathInk(c,'M154 1173L197 1177 170 1202 195 1207 130 1245 155 1216 131 1214Z',key,dark,4))
 if(f==='scroll')mirrored(c,()=>{
  pathInk(c,'M179 1129V1287Q140 1270 112 1286V1121Q141 1100 179 1129Z',key,dark,7)
  pathInk(c,'M132 1134V1264M154 1140V1264',null,base,5)
 })
 if(f==='prism')mirrored(c,()=>{
  pathInk(c,'M13 1207L92 1126 169 1207 92 1288Z',alt,dark,12)
  pathInk(c,'M13 1207L92 1126V1207Z M169 1207L92 1288V1207Z',key)
  pathInk(c,'M13 1207L92 1288V1207Z',mid)
  pathInk(c,'M92 1174L123 1207 92 1240 61 1207Z',lit,dark,4)
 })
 if(f==='seal')for(let x of [140,940])pathInk(c,'M'+x+' 1179l26 26 -26 26 -26 -26Z',key,dark,5)
 if(f==='tube')for(let x of [150,930]){disc(c,x,1209,25,dark);disc(c,x,1209,15,key)}
 if(f==='slash')for(let x of [14,68,932,986])pathInk(c,'M'+x+' 1151l-67 67h24l67 -67Z',key)
 if(f==='module')for(let i=0;i<4;i++){rect(c,80+i*20,1172,12,24,key);rect(c,925+i*20,1223,12,24,key)}
 if(f==='block')for(let x of [135,913]){rect(c,x,1189,33,33,dark);rect(c,x,1189,25,25,key)}
 if(f==='brush')for(let i=0;i<25;i++)rect(c,r()*800,1110+r()*35,115+r()*155,2,key)
 if(f==='cloud')for(let x of [153,926]){for(let i=0;i<6;i++)disc(c,x+18*Math.cos(1.047*i),1207+18*Math.sin(1.047*i),12,lit);disc(c,x,1207,14,key)}
 }
 if(look.blank){
  letter(partContext(c,3),labels[3],540,f==='footArc'?1250:1207,750,76,'Arial',lit,dark,3)
  letter(partContext(c,4),labels[4],540,1351,854,59,'Arial',lit,dark,3)
  c.restore();return
 }
 const family=k==='cozy'?'LilitaOne':styleFonts[k]
 letter(partContext(c,3),labels[3],540,f==='footArc'?1250:1207,640,86,family,lit,dark,5,['neon','racing'].includes(k)?-.18:0,k==='horror'?18:0)
 letter(partContext(c,4),labels[4],540,1351,854,61,k==='retro'?'Retro':k==='fantasy'?'Georgia':k==='orbit'?'Consolas':'Arial',lit,dark,3)
 c.restore()
}
