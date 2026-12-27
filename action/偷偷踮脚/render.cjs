const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const toe=t=>key(t,13,0,21,.46,27,.35,40,1,53,1,57,0,63,.11,71,0)
const ruler=t=>key(t,0,0,10,1,67,1,80,0)
run(__dirname,{name:'Tall Enough?',n:87,shots:[11,25,48,61],
pose(t){let u=toe(t);return {y:-11*u,dip:-63*u+key(t,52,0,57,43,64,0),nod:-.058*ruler(t)+.071*u,lean:.018*u,hair:-.038*toe(t-4),blink:t>=54&&t<61,blush:key(t,50,0,60,.96,70,.6,82,0),mouth:t>54&&t<75?'pout':0}},
behind({t,group,line,shape,gold,ink,cream,dot}){
let f=ruler(t);if(!f)return
group(115,1243,0,f,()=>{
shape('M-63 0 V-1372 H63 V0Z','#efc373',ink,8)
for(let i=0;i<27;i++)line('M59 '+(-42-50*i)+' h'+(i%5?-39:-84),ink,i%5?5:9)
dot(0,-1337,12,cream,ink,4)
line('M-106 0 H106',ink,15)
},f)
let u=toe(t)
if(u)for(let x of [551,651])group(x,1246,0,1,()=>shape('M-35 0 L-37 -25 H37 L35 0Z','#31272a',ink,5),u)
},
front({t,group,line,rose,cream,ink,star,gold}){
let f=ruler(t);if(!f)return
group(110,1243-f*(1244+74*toe(t)),0,f,()=>{
line('M0 0 H543',ink,26);line('M0 0 H543',rose,15)
line('M0 -31 V35',ink,43);line('M0 -28 V32',rose,32)
})
for(let i=0;i<3;i++)star(974+61*i,329-78*i,key(t-i*2,38,0,43,34,53,0),gold)
}})
