const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const bow=t=>key(t,9,0,16,-.12,29,1,39,1,51,-.082,60,0)
const curtain=t=>key(t,0,0,10,1,57,1,69,.08,79,1,89,1)
run(__dirname,{name:'Curtain Call',n:96,shots:[14,33,51,69],
pose(t){let f=bow(t);return {lean:-.106*f,nod:-.076*f,dip:88*f,fly:.086*bow(t-3),hair:.145*bow(t-4),blink:t>21&&t<45,mouth:t>12&&t<59?'smile':0,blush:Math.max(0,.5*f)}},
behind({t,group,dot,fade,cream,gold,shape}){
fade(key(t,0,0,9,.55,56,.55,66,0),()=>{
shape('M468 -150 H731 L1184 1231 H16Z','#ffefad74')
dot(600,1228,585,cream,null,0,59)})},
front({t,group,shape,line,ink,cream,gold,dot,star}){
let v=curtain(t),u=key(t,0,0,9,1,81,1,90,0)
if(!u)return
for(let d of [-1,1])group(600+742*d,-161,0,-d*u,()=>{
let w=256+1190*(1-v)*smooth((t-56)/10)
group(0,0,0,w/300,()=>{
shape('M0 0 H300 Q320 558 170 819 Q262 1130 271 1417 Q212 1444 160 1415 Q95 1450 0 1410Z','#a12f47',ink,6)
for(let i of [45,130,218])line('M'+i+' 15 Q'+i+' 533 '+i*.55+' 825 Q'+i+' 1200 '+i+' 1394','#741f3a',17)
line('M0 784 Q88 843 181 799',gold,24)
dot(172,825,26,gold,ink,5)
line('M172 835 L191 965',gold,13)
},1)
},1)
for(let j=0;j<10;j++){let f=clamp((t-10-3*j)/29)
star(600+cos(j*2.4)*451,-80+1217*f,32*sin(f*PI),j%2?gold:cream,j+f*5)}
}})
