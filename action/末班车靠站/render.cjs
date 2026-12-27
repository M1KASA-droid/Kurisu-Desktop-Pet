const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const train=t=>key(t,0,-1800,22,0,72,0,97,1800)
const door=t=>key(t,21,0,30,1,60,1,70,0)
const ride=t=>key(t,22,0,30,1,49,0)
run(__dirname,{name:'The Last Train',n:101,shots:[14,32,51,69],
pose(t){let r=ride(t);return{zoom:1-.08*r,x:-162*r,lean:.063*door(t),nod:.11*door(t)-.15*r,dip:42*door(t),step:78*r*sin(t*.52),hair:-.066*ride(t-4),blink:t>52&&t<58,mouth:t>41&&t<64?'smile':0,blush:.48*r}},
behind({t,group,shape,dot,line,ink,cream,ice,gold,rose,fade}){
group(600+train(t),0,0,1,()=>{
shape('M-777 1110V151 Q-777 8 -630 8H630Q777 8 777 151V1110Z','#adced5',ink,13)
shape('M-361 1142V182H361V1142Z','#435372',ink,13)
line('M-752 998H752','#bb4b53',83)
for(let i of [-1,1])group(498*i,0,0,i,()=>{
shape('M-51 202H212V741H-51Z','#668eae',ink,12)
line('M-23 446L103 268 M106 481L181 367',ice,14)
dot(41,1106,124,ink,null,0,83);dot(41,1106,72,'#777888',ink,8,55)
},1)
line('M-317 100H313',ink,112)
for(let j=-2;j<=2;j++)dot(j*105,100,24,j===2?rose:gold)
})
let d=door(t)

fade(1,()=>group(600+train(t),0,0,1,()=>{
for(let i of [-1,1])group(i*359*d,0,0,i,()=>{
shape('M0 182H363V1150H0Z','#add0de',ink,10)
shape('M0 252H277Q311 252 311 289V726H0Z','#6696b8',ink,8)
line('M12 996H350','#bb4b53',83)
line('M48 785V899',ink,23)
line('M172 381L246 302',cream,8)
},1)
line('M-350 1149H350',ink,46)
}))
}})
