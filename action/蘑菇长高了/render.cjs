const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const cap=t=>key(t,0,0,14,.18,24,.24,36,.68,42,.54,54,1,62,.94,71,1,88,0)
const air=t=>Math.max(0,1-((t-58)/10)**2,1-((t-36)/8)**2)
run(__dirname,{name:'Mushroom Elevator',n:98,shots:[19,36,58,71],
pose(t){let a=cap(t),h=air(t);return{zoom:1-.322*a,y:-537*a-108*h,lean:.057*sin(t*.24)*a,nod:-.129*h+.094*a,feet:.096*h,step:78*h,dip:key(t,0,0,20,43,34,0,42,56,51,0,68,34,77,0,89,38,96,0),hair:.114*air(t-4),fly:.137*h,blink:t>=34&&t<40||t>=56&&t<62,mouth:h>.34?17:t>66&&t<80?'smile':0,blush:.61*a}},
behind({t,group,line,shape,dot,ink,cream,gold,star,rose,ice}){
let a=cap(t);if(!a)return
group(600,1246,0,a,()=>{
shape('M-137 -327 Q-178 -108 -216 -61 C-216 20 216 20 216 -61 Q178 -108 137 -327Z','#fff1cc',ink,12)
for(let i of [-1,1]){
dot(i*69,-124,18,ink,null,0,24)
dot(i*94,-83,31,'#ff9d98',null,0,13)}
line('M-26 -92 Q0 -58 26 -92',ink,8)
dot(0,-273,453,'#dfb387',ink,12,79)
for(let i=-4;i<5;i++)line('M'+i*61+' -228L'+i*98+' -297','#b88068',9)
shape('M-463 -270 C-411 -620 411 -620 463 -270 Q0 -193 -463 -270Z','#e25c62',ink,12)
for(let i=-2;i<=2;i++)dot(155*i,-401+20*i*i,57,cream,null,0,47)
for(let i of [-1,1])group(392*i,-3,0,i,()=>{
shape('M-109 -7 Q-257 -197 -64 -68 Q-98 -292 0 -141 Q156 -299 88 -93 Q283 -187 138 -10Z','#68ae73',ink,10)
line('M23 -26L71 -94 M-50 -21L-103 -61','#d8ef90',9)
},1)
})
for(let i=0;i<9;i++){
let f=(t-18-i*4)/31;if(f<=0||f>=1)continue
star(600+(i%2?1:-1)*(346+228*f),1060-901*f,40*sin(f*PI),i%2?gold:ice)
}
}})
