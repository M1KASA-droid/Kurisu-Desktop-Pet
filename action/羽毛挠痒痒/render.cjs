const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const tick=t=>key(t,18,0,26,1,36,1,42,0,49,0,53,1,62,1,67,0)
const recoil=t=>key(t,23,0,31,1,41,.12,50,.29,58,1,68,0)
const hop=t=>Math.max(0,1-((t-65)/8)**2)
run(__dirname,{name:'Feather Tickles',n:93,shots:[16,31,54,65],
pose(t){let a=tick(t),s=recoil(t),h=hop(t);return{x:-104*s-87*h,y:-109*h,lean:-.09*s,nod:-.094*s+.049*sin(t*1.2)*a,hair:.108*recoil(t-3),fly:.12*h,step:81*h,feet:.13*h,dip:42*s+24*a*sin(t*1.2)+key(t,0,0,71,0,74,49,84,0),blink:a>.5||h>.1,mouth:a>.2?'smile':h>.1?13:t>72&&t<84?'pout':0,blush:key(t,12,0,30,.8,44,.4,59,1,83,0)}},
front({t,p,group,line,shape,dot,cream,ink,gold,ice,rose,fade}){
let a=tick(t),s=recoil(t)
let x=key(t,0,1532,19,840,25,766,40,972,48,878,55,756,62,862,81,1621)
let y=key(t,0,20,19,402,28,522,41,225,54,506,62,506,81,122)
group(x-171*s,y+36*sin(t*1.2)*a,-.53+.33*sin(t*.91)*a+.22*cos(t*.23),1,()=>{
shape('M0 0Q96 -88 187 -78L162 -56L229 -81Q308 -50 359 13L274 40L289 49Q245 81 157 67L135 33L139 65Q42 44 0 0Z','#c4defd','#4f6f95',7)
line('M18 -4 Q198 -28 430 33',cream,13)
line('M137 -18L191 -55 M214 -5L267 -43 M179 6L226 45 M249 9L284 31','#789dca',6)
group(383,29,.38,1,()=>shape('M0 0L38 176L78 124L132 176L167 143L109 95L175 74Z',cream,ink,10))
})
fade(a*(1-hop(t)),()=>{for(let j=0;j<3;j++)group(158+p.x,391,j*.53-.6,1,()=>line('M0 0H-61',gold,13))})
}})
