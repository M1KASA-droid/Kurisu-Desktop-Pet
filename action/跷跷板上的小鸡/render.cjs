const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const up=t=>key(t,0,0,15,1,81,1,96,0)
const angle=t=>key(t,0,0,15,-.205,33,-.205,39,.20,55,.20,61,-.205,81,-.205,96,0)
const air=(t,b,r)=>Math.max(0,1-((t-b)/r)**2)
run(__dirname,{name:'A Little Counterweight',n:100,shots:[24,45,62,71],
pose(t){let a=up(t),s=angle(t),h=air(t,47,10);return{x:-285*a,zoom:1-.22*a,y:-176*a-385*a*sin(s)-167*h,nod:a*.11-.21*h,lean:.05*a-.126*h,hair:.13*air(t,51,10),fly:.14*h,feet:.12*h,step:58*h,dip:key(t,0,0,34,41,40,0,55,0,61,57,68,0),mouth:t>=36&&t<=59?17:t>61&&t<84?'smile':0,blink:t>57&&t<64,blush:.55*air(t,71,13)}},
behind({t,group,shape,dot,line,ink,cream,ice,gold,rose,fade}){
let a=up(t),s=angle(t);if(!a)return
group(600+100*a,1246-176*a,0,a,()=>{
shape('M-122 180 L-29 6 H29L122 180Z','#6997b5',ink,9)
group(0,0,s,1,()=>{
shape('M-580 0H580V63H-580Z','#dd9362',ink,9)
line('M-558 16H555',cream,8)
for(let i of [-1,1])line('M'+(i*494)+' 31h'+i*56,i<0?ice:rose,23)
})
dot(0,41,31,gold,ink,7)
})
},
front({t,group,dot,shape,line,ink,cream,gold,rose,fade}){
let a=up(t),s=angle(t),h=air(t,70,12)
if(!a)return
let y=1246-176*a+382*a*sin(s)-93-613*h-593*(1-key(t,18,0,34,1))
fade(key(t,12,0,21,1,81,1,90,0),()=>group(600+472*a+42*h,y,-.1+.26*h,1,()=>{
for(let i of [-1,1])line('M'+(i*38)+' 88h-28','#e68641',22)
dot(0,0,105,gold,ink,8,89)
shape('M-88 -12L-151 6L-87 25Z','#ef8242',ink,6)
dot(-51,-23,14,ink);dot(-56,-27,5,cream)
line('M-64 18H-42',rose,9)
group(27,19,-.23-(.28+h)*sin(t*.81),1,()=>dot(36,0,58,cream,ink,6,30))
line('M-15 -83Q-42 -130 -25 -127M-8 -83Q-2 -121 12 -119',ink,7)
}))
}})
