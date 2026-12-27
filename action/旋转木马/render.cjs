const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const ride=t=>key(t,1,0,17,1,85,1,102,0)
const gallop=t=>ride(t)*sin((t-15)*.21)
const lift=t=>ride(t)*317+87*gallop(t)
run(__dirname,{name:'Carousel Dreams',n:106,shots:[20,37,52,70],
pose(t){let a=ride(t),s=gallop(t);return{zoom:1-.27*a,x:110*s,y:-lift(t),lean:.056*s,nod:-.099*gallop(t-2),hair:.12*gallop(t-4),fly:.1*Math.abs(s),feet:.14*a,dip:23*a-21*s,blink:t>42&&t<59,mouth:a>.8?'smile':0,blush:.55*a}},
behind({t,p,group,line,shape,dot,ink,cream,gold,rose,ice,star,fade}){
let a=ride(t),s=gallop(t);if(!a)return
fade(a,()=>{
for(let i=0;i<14;i++)star(-342+((i*177+2280-18*t)%1960),-307+((i*439)%1500),27+11*sin(i+t*.3),i%2?gold:rose)
line('M'+(1003+p.x)+' -775V1267',ink,49)
line('M'+(1003+p.x)+' -775V1267',gold,37)
})
group(600+p.x,1240-lift(t),s*.034,a,()=>{
shape('M-212 -27 Q-471 -177 -561 160 Q-416 51 -429 168 Q-379 147 -282 -10Z','#d16c94',ink,10)
for(let i of [-1,1])group(i*195,22,-i*(.28+.19*s),1,()=>{
shape('M-49 0 L-25 193 H42 L54 0Z',cream,ink,9)
line('M-21 174H41',ink,43);line('M-25 126H40',gold,16)
})
shape('M-274 4Q-284 -151 -60 -114 L211 -107L263 -334 Q342 -506 460 -336L534 -251Q602 -141 448 -151L389 -184Q425 100 170 110H-112Q-266 111 -274 4Z',cream,ink,10)
shape('M228 -83Q137 -329 272 -388Q338 -440 382 -392Q261 -281 296 -110Z','#d16c94',ink,8)
shape('M326 -359L335 -459L385 -382Z',cream,ink,8)
dot(412,-289,16,ink);dot(417,-295,5,cream)
line('M447 -162L496 -283',rose,18)
shape('M-181 -109H163V20Q0 127 -181 13Z','#5da4b5',ink,9)
line('M-186 -109H167',gold,22)
})
},
front({t,p,group,line,dot,star,ink,gold,rose}){
let a=ride(t);if(!a)return
group(600+p.x,1240-lift(t),0,a,()=>{
line('M-123 4H124',ink,46)
line('M-123 4H124',rose,34)
star(0,9,39,gold)
})}
})
