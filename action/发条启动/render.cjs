const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const wind=t=>key(t,0,0,13,1,77,1,90,0)
const angle=t=>key(t,11,0,20,.5,24,.45,32,1,35,.96,42,1.5,76,0)
const march=t=>key(t,43,0,47,1,69,1,78,0)
const step=t=>march(t)*sin((t-44)*PI/5)
run(__dirname,{name:'Wind Me Up',n:94,shots:[14,36,51,67],
pose(t){let u=wind(t),a=angle(t),s=step(t),k=key(t,0,0,14,-187,43,-187,73,88,90,0)
return{x:k,y:-Math.abs(s)*42,lean:step(t+1)*.068,nod:.085*a-.093*s,hair:-.084*step(t-3),dip:34*a,step:104*s,feet:.08* Math.abs(s),blink:t>=17&&t<=42,mouth:t>=47&&t<73?'smile':0,blush:.51*march(t)}},
behind({t,p,group,line,dot,ink,cream,gold,fade}){
let u=wind(t);if(!u)return
group(600+p.x,662+p.y,-.18+.055*step(t),u,()=>{
line('M134 0 H457',ink,65);line('M134 0 H457',gold,49);line('M200 -11 H451',cream,8)
line('M390 -46V46',ink,35);line('M390 -46V46','#cf8546',24)
let z=cos(angle(t)*2*PI)
group(455,0,0,1,()=>{
for(let s of [-1,1]){
dot(20,106*s,90,null,ink,55,92)
dot(20,106*s,90,null,gold,39,92)
dot(18,105*s,95,null,cream,6,96)}
},.12+.88*Math.abs(z))
dot(455,0,31,gold,ink,6)
})
},
front({t,p,line,group,fade,ice,gold,star}){
for(let j=0;j<6;j++){
let q=(t-45-j*5)/11;if(q<0||q>1)continue
fade(1-q,()=>group(600+p.x-64-138*q,1211-85*q,0,1,()=>{
star(0,0,31,gold);line('M-96 24H-44',ice,12)
}))}
}})
