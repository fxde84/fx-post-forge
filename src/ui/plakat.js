const kit=record.kit, studio=id("studio")
const cache=new Map()
function loadImage(key){
 if(!key)return Promise.resolve(null)
 if(cache.has(key)){
  const value=cache.get(key);cache.delete(key);cache.set(key,value);return value
 }
 const img=new Image()
 img.src=asset(key)
 const ready=img.decode().then(()=>img)
 cache.set(key,ready)
 if(cache.size>15)cache.delete(cache.keys().next().value)
 return ready
}
const color=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16))
// Der Bogen folgt der Schnittkante des Motivs, auch bei vorstehenden Figuren.
function curve(ctx,m,p,h){
 const offset=(h-1440)/2,high=m.special?450:495,bend=m.special?80:92
 const top=high+(offset<0?-14:offset)-46,start=top-1
 const tones=[1,3,2,4,1].map(j=>color(p[j])),steps=[0,.18,.52,.73,.85,1]
 const pixels=ctx.createImageData(1080,Math.ceil(m.base+bend-start)+2)
 for(let x=0;x<1080;x++){
  const f=((x-540)/540)**2,a=top+(bend-25)*f,b=m.base+bend*f
  for(let y=Math.floor(a);y<Math.ceil(b);y++){
   const k=4*((y-start)*1080+x)
   for(let j=0;j<5;j++){
    const t=Math.min(y+1,a+(b-a)*steps[j+1])-Math.max(y,a+(b-a)*steps[j])
    if(t<=0)continue
    for(let i=0;i<3;i++)pixels.data[k+i]+=Math.floor(tones[j][i]*t)
    pixels.data[k+3]+=Math.floor(255*t)
   }
  }
 }
 const arc=document.createElement('canvas');arc.width=1080;arc.height=pixels.height
 arc.getContext('2d').putImageData(pixels,0,0);ctx.drawImage(arc,0,start)
}
function drawText(c,word,x,y,w,h,fill,outline=[],size=180){
 if(!word.trim())return
 if(customText(c,word,x,y+h/2,w,h,'Retro',fill,outline[0]?.[1],outline[0]?.[0]||0,0,0))return
 fill=c.format?.fill||fill
 if(c.format?.edge)outline=outline.map(([r,col],i)=>[r,i%2?col:c.format.edge])
 c.save();c.lineJoin='round';c.lineCap='round';c.font=size+'px Retro, "Arial Black", sans-serif';c.textRendering='optimizeLegibility';c.textAlign='center'
 const m=c.measureText(word),a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent
 const width=Math.max(m.actualBoundingBoxLeft+m.actualBoundingBoxRight,1),height=Math.max(a+d,1)
 const sy=Math.min(h/height,w/width*1.45),sx=Math.min(w/width,sy*1.32)
 const factor=Math.min(1,sy*height/h)
 c.translate(x+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*sx/2,y+(h-height*sy)/2+a*sy)
 c.scale(sx,sy)
 for(const [r,col] of outline){c.lineWidth=2*r*factor/Math.sqrt(sx*sy);c.strokeStyle=col;c.strokeText(word,0,0)}
 c.fillStyle=fill;c.fillText(word,0,0);c.restore()
}
