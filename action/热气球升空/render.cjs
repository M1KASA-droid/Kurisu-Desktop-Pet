const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const basket=t=>key(t,0,0,15,1,85,1,99,0)
const rise=t=>key(t,8,0,34,1,64,1,88,0)
const drift=t=>rise(t)*sin(.113*t)
function gondola({t,group,fade},fn){
let u=basket(t);if(!u)return
fade(u,()=>group(600+drift(t)*236,1246-352*rise(t),0,1,fn))}
run(__dirname,{name:'Balloon Ride',n:103,shots:[16,35,60,81],
pose(t){let r=rise(t),s=drift(t);return{zoom:1-.604*r,x:236*s,y:-352*r,lean:-.065*s,nod:.13*s,hair:.075*drift(t-4),blink:t>=43&&t<=50,dip:key(t,0,0,15,27,30,0,79,0,86,58,98,0),mouth:r>.8?'smile':0,blush:.6*r}},
behind(e){
let {t,line,shape,dot,ink,cream,gold,rose,ice,group,fade}=e
fade(rise(t),()=>{for(let j=0;j<7;j++)group(j%2?-438:1650,((j*531+t*22)%2470)-1370,0,1,()=>{
dot(0,0,334,'#bdeafa',null,0,85);dot(-68,-72,122,'#bdeafa');dot(85,-41,98,'#bdeafa')
})})
gondola(e,()=>{
for(let i of [-1,1])line('M'+i*394+' -450L'+i*703+' -1863','#77453b',22)
group(0,-1557,0,1,()=>{
shape('M-420 0 C-548 -203 -861 -386 -861 -798 C-861 -1800 861 -1800 861 -798 C861 -386 548 -203 420 0Z',rose,ink,21)
shape('M-205 0 C-246 -240 -496 -468 -496 -834 C-496 -1799 496 -1799 496 -834 C496 -468 246 -240 205 0Z',cream,ink,14)
shape('M-85 0 Q-355 -1325 0 -1540 Q355 -1325 85 0Z',gold,ink,12)
line('M-411 0H411',ink,87);line('M-411 0H411',gold,57)
})
})},
front(e){
let {group,shape,line,dot,ink,cream,gold,rose,star}=e
gondola(e,()=>{
shape('M-440 -490H440L351 0H-351Z','#b97a50',ink,16)
for(let j=0;j<4;j++)line('M'+(-399+j*19)+' '+(-391+j*106)+' h'+(798-38*j),'#edb675',38)
for(let k=-2;k<=2;k++)line('M'+(k*150)+' -470 L'+(k*127)+' -23','#875438',19)
line('M-448 -492H448',ink,91);line('M-448 -492H448',gold,63)
dot(0,-244,143,rose,ink,12);star(0,-244,107,cream)
})}
})
