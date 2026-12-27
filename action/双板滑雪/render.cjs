const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const race=t=>key(t,0,0,13,1,80,1,96,0)
const carve=t=>key(t,0,0,14,-1,31,1,43,-1,61,.75,77,-.75,95,0)
const jump=t=>Math.max(0,1-((t-52)/12)**2)
run(__dirname,{name:'Slalom Run',n:100,shots:[15,34,52,73],
pose(t){let a=race(t),s=carve(t),h=jump(t);return{x:188*s,y:-78*a-224*h,zoom:1-.16*a,lean:-.105*s,nod:.077*s,hair:.127*carve(t-4)*a,fly:.145*h,dip:54*a-52*h,feet:.16*h,step:h*39,blink:t>60&&t<66,mouth:h>.25?13:t>66&&t<84?'smile':0,blush:a*.54}},
behind({t,p,group,line,dot,shape,ice,cream,ink,rose,fade}){
let a=race(t);if(!a)return
fade(a,()=>{
for(let j=0;j<36;j++)dot(1450-(j*437+t*19)%1740,(j*371+t*19)%1650-397,5+4*(j%3),cream,ice,2)
for(let j=0;j<4;j++){
let q=((t+20*j)%80)/80
group(600+(j%2?1:-1)*(113+848*q),80+1140*q,0,.2+.86*q,()=>{
line('M0 -448V0',ink,24)
shape('M0 -442H132L93 -367L132 -304H0Z',j%2?rose:ice,ink,7)
})}
for(let j=0;j<2;j++){
let i=j*2-1,h=jump(t)
group(600+p.x+i*(52+46*h),1247+p.y-Math.max(0,p.step*i),i*(.091+.25*h),a,()=>{
line('M0 -87V68Q0 96 19 97',ink,62)
line('M0 -87V68Q0 96 19 97',i>0?ice:rose,48)
line('M0 46V72',cream,10)
})}
})},
hand({t,group,line,dot,shape,ink,cream,gold,fade}){
let a=race(t),h=jump(t);if(!a)return
fade(a,()=>{for(let i of [-1,1])group(0,0,0,i,()=>{
let x=240+98*h,y=-82-139*h
let s='M134 -131Q173 -37 '+x+' '+y
line(s,ink,94);line(s,'#d1a57e',80)
group(x,y,-.34-.22*h+.16*carve(t)*i,1,()=>{
line('M0 -62V378',ink,23);line('M0 -62V378',cream,11)
line('M-42 334H42',ink,18)
line('M0 -60V30',gold,29)
dot(0,0,37,'#ffdfc9',ink,6,40)
})
},1)})}
})
