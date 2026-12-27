const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const rise=t=>key(t,1,0,19,1,85,1,103,0)
const swing=t=>sin((t-13)*PI/27)*rise(t)
const height=t=>251*rise(t)+46*swing(t)**2
run(__dirname,{name:'Moon Swing',n:107,shots:[20,38,55,76],
pose(t){let a=rise(t),s=swing(t);return{zoom:1-.267*a,x:s*312,y:-height(t),lean:-s*.063,nod:.103*s,hair:-.115*swing(t-6)*a,step:57*s,feet:.08*a,blink:t>39&&t<64,mouth:a>.8?'smile':0,blush:a*.63}},
behind({t,p,group,line,shape,dot,cream,ink,gold,fade,star,ice}){
let a=rise(t),s=swing(t);if(!a)return
fade(a,()=>{
for(let i of [-1,1]){
let path='M'+(600+i*447)+' -782 L'+(600+i*447+p.x)+' '+(1246-260*a-height(t))
line(path,ink,21);line(path,'#ffc77c',12)
for(let j=0;j<4;j++){
let f=.34+.145*j
star(600+i*447+f*p.x,-782+(2028-260*a-height(t))*f,36,gold,.25*s)}
}
for(let j=0;j<17;j++){
let x=(j%2?-1:1)*(430+455*Math.abs(sin(j*13)))
star(600+x,-406+j*91+31*sin(t*.12+j),22+12*sin(j+t*.17),j%3?ice:gold,t*.05)}
})},
front({t,p,group,line,shape,dot,cream,ink,gold,fade,star}){
let a=rise(t);if(!a)return
fade(a,()=>group(600+p.x,1246-height(t),0,1,()=>{
shape('M-458 -307 Q-365 -16 0 -19 Q365 -16 458 -307 C443 267 -443 267 -458 -307Z',gold,ink,10)
line('M-362 -100 Q-249 107 0 128',cream,13)
for(let i of [-1,1])dot(446*i,-260,24,cream,ink,7)
star(0,58,43,cream,t*.12)
},a))
}})
