const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const beam=t=>key(t,11,0,21,1,51,1,56,0)
const lift=t=>key(t,17,0,33,.75,39,.58,51,1,60,0)
const craft=t=>[key(t,0,-410,15,610,44,610,55,650,71,1660),-66+10*sin(t*.32)]
run(__dirname,{name:'Return to Sender',n:84,shots:[15,31,51,61],
pose(t){const f=lift(t),a=f*sin(t*.58)
return {zoom:1-.36*f,y:-465*f,x:a*46,lean:a*.073,nod:-.135*a,feet:.18*f,step:75*a,dip:key(t,56,0,62,63,67,0),hair:.13*a,blink:t>53&&t<65,mouth:f>.05?'pout':0}},
behind({t,c,p,group,shape,fade,line,ice}){
c.save();c.translate(600,1246);c.scale(1/p.zoom,1/p.zoom);c.translate(-600,-1246)
let b=beam(t)
if(b)fade(b,()=>group(600,0,0,b,()=>{
shape('M-127 -33 L-561 1202 Q0 1288 561 1202 L127 -33Z','#58e6ff4b',ice,6)
for(let j=0;j<6;j++){let f=((t+j*6)%36)/36;fade(sin(f*PI),()=>group(0,1160-1090*f,0,1-.65*f,()=>line('M-441 0 Q0 95 441 0',ice,9)))}
},1));c.restore()},
front({t,c,p,group,dot,shape,ink,ice,cream,gold,star}){
c.translate(600,1246);c.scale(1/p.zoom,1/p.zoom);c.translate(-600,-1246)
const [x,y]=craft(t)
group(x,y,.08*sin(t*.23),1,()=>{
dot(0,-11,131,'#9be6ec',ink,9,81)
dot(0,-17,67,'#779d7e',ink,6,57)
for(let i of [-1,1])dot(i*29,-36,11,ink,null,0,18)
dot(0,30,245,'#6c6189',ink,8,57)
dot(0,13,239,'#9a9bc1',ink,6,44)
for(let j=-3;j<=3;j++)dot(j*58,36-2*j*j,14,(j+Math.floor(t/4))%2?gold:ice,ink,3)
})
for(let j=0;j<6;j++){let f=clamp((t-53)/13),a=j*PI/3;star(600+f*470*cos(a),1176+f*135*sin(a),42*sin(f*PI),gold,a)}
}})
