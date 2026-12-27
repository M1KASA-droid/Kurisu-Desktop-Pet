const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const spin=t=>key(t,0,0,12,1,78,1,94,0)
const gap=t=>key(t,0,527,19,334,25,121,31,336,47,119,54,263,62,119,75,405,95,488)
const hit=t=>Math.max(0,1-Math.min(...[25,47,62].map(v=>Math.abs(t-v)))/6)
run(__dirname,{name:'Spinning Top Duel',n:98,shots:[15,25,48,72],
pose(t){let u=spin(t),s=hit(t),h=key(t,0,0,61,0,70,1,77,0);return{x:-137*h,lean:.059*u*sin(t*.19),nod:.08*u-.171*s,hair:.066*hit(t-3),dip:45*u-39*s,step:67*h,blink:t>60&&t<66,mouth:s>.62?12:t>67&&t<81?'smile':0,blush:.48*h}},
front({t,group,line,dot,cream,ink,ice,rose,gold,star,shape,fade}){
let a=spin(t),h=hit(t);if(!a)return
for(let i of [-1,1]){
let x=600+i*gap(t),c=i<0?ice:rose
let fall=i<0?key(t,63,0,72,-1.25,77,-1.14,84,-1.28):0
group(x,1238-Math.abs(fall)*57-53*h,fall+.14*sin(t*.76*i),a,()=>{
shape('M-108 -127L0 0L108 -127Z',c,ink,8)
line('M-39 -40L0 0L39 -40',ink,12)
dot(0,-131,126,c,ink,8,51)
dot(0,-138,88,null,cream,9,30)
for(let j=0;j<3;j++){
let r=j*2*PI/3+i*t*.71
dot(86*cos(r),-139+30*sin(r),17,ink,null,0,8)}
line('M0 -139V-222',ink,44);line('M0 -139V-222',gold,30)
dot(0,-221,16,cream,ink,4,8)
fade(1+fall*.76,()=>{for(let k of [-1,1])group(0,-116,0,k,()=>line('M112 -52Q238 26 23 61',c,8),1)})
})}
if(h)group(600,1021,0,h,()=>{
star(0,0,84,gold,.21)
for(let k=0;k<5;k++)group(0,0,k*.7-1.4,1,()=>line('M0 -92V-139',gold,12))
})
}})
