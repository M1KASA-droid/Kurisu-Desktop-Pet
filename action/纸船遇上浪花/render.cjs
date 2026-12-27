const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const water=t=>key(t,0,0,13,1,81,1,97,0)
const wave=t=>water(t)*(.055*sin(t*.31)+.14*key(t,29,0,42,1,53,-1,64,0))
const rise=t=>water(t)*(174+33*sin(t*.31+1.5)+173*key(t,28,0,47,1,58,0))
run(__dirname,{name:'Paper Boat Voyage',n:100,shots:[16,42,52,69],
pose(t){let a=water(t),s=wave(t);return{zoom:1-.18*a,x:110*a*sin(t*.11),lean:s*.73,nod:-wave(t-3)*a,y:-rise(t),hair:-wave(t-4)*a,step:-s*104,feet:.1*a,dip:a*25+key(t,52,0,59,55,66,0),mouth:t>=36&&t<58?15:t>=65&&t<81?'smile':0,blink:t>=53&&t<62,blush:.48*a}},
behind({t,p,group,shape,ink,cream}){
let a=water(t);if(a)group(600+p.x,1244-rise(t),wave(t),a,()=>{
shape('M-398 -34L0 -439L398 -34L0 90Z','#e3bc94',ink,9)
shape('M-537 -221L0 4L537 -221L358 16H-370Z','#bd987b',ink,9)
})},
front({t,p,group,shape,line,dot,ink,cream,ice,star,gold,fade}){
let a=water(t);if(!a)return
group(600+p.x,1244-rise(t),wave(t),a,()=>{
shape('M-537 -221L0 -63L537 -221L330 148H-330Z','#fff0cd',ink,10)
shape('M-537 -221L0 -63L-330 148Z','#efcfa9',ink,8)
line('M0 -63L330 148',ink,7)
star(0,58,69,'#e87960')
})
fade(a,()=>{
for(let j=0;j<2;j++){
let y=1181+54*j
let s='M-142 1216'
for(let k=0;k<=40;k++)s+=' L'+(-142+k*37)+' '+(y+29*sin(t*.23+k*.56+j*2)-Math.max(0,rise(t)-200)*Math.exp(-((k-20-p.x/37)**2)/60))
shape(s+' Q600 '+(1353+j*15)+' -142 1216Z',j?'#7bd2de':'#469bbc',cream,9)}
for(let j=0;j<18;j++){
let f=((t+j*13)%21)/21
let side=j%2?1:-1
dot(600+p.x+side*(344+f*261),1164-(77+j*10+108*Math.abs(wave(t)))*4*f*(1-f),7+13*(1-f),ice,cream,3)
}
})
}})
