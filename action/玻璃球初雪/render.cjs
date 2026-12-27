const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const glass=t=>key(t,0,0,16,1,68,1,83,0)
const world=(c,p)=>{c.translate(600,1246);c.scale(1/p.zoom,1/p.zoom);c.translate(-600,-1246)}
run(__dirname,{name:'Snow Globe',n:91,shots:[19,32,53,70],
pose(t){let f=glass(t),q=key(t,15,0,21,-.13,28,.14,35,-.064,42,.026,53,0);return {zoom:1-.34*f,y:-341*f,lean:q,nod:q*.55+.062*f,hair:-q,blink:t>=23&&t<33||t>=58&&t<62,mouth:t>37&&t<67?'smile':0,blush:.48*f}},
behind({c,t,p,dot,ice,fade}){c.save();world(c,p);fade(glass(t),()=>dot(600,553,605,'#244367dd',ice,9));c.restore()},
front({c,p,t,fade,group,shape,line,dot,cream,ink,gold,ice}){
let f=glass(t);if(!f)return
world(c,p)
fade(f,()=>{
c.save();c.beginPath();c.arc(600,553,595,0,PI*2);c.clip()
for(let i=0;i<92;i++){
 let v=((t*(.006+i%7*.001)+i*.618)%1)
 let x=600+537*sin(i*1.17)+54*sin(i+t*.14),y=v*1148-15
 dot(x,y,4+i%9,cream)}
dot(600,1134,558,cream,null,0,126);c.restore()
line('M98 305 Q162 163 302 102 M80 393 L70 439','#e9fcffbd',26)
dot(600,553,605,null,ice,8)
shape('M250 1055 H950 L1014 1232 Q600 1304 186 1232Z','#8e4044',ink,10)
line('M210 1208 Q600 1263 990 1208',gold,14)
dot(600,1152,137,gold,ink,6,64)
for(let j=0;j<3;j++)group(600,1152,j*PI/3,1,()=>line('M-47 0 H47',cream,10))
})
}})
