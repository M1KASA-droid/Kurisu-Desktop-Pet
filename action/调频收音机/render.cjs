const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const on=t=>key(t,0,0,12,1,71,1,83,0)
const tune=t=>key(t,10,0,25,.86,31,.34,41,.68,45,.62)
const listen=t=>key(t,40,0,46,1,66,1,77,0)
run(__dirname,{name:'Found a Station',n:90,shots:[16,30,50,66],
pose(t){let u=on(t),b=listen(t)*sin(.43*t)
return {lean:.033*b,nod:-.065*u+.11*b,hair:-.06*b,dip:25*u+12*b,blink:t>=46&&t<68,mouth:t>=45&&t<74?'smile':0}},
hand({t,group,line,shape,dot,cream,ink,ice,gold,rose}){
let u=on(t);if(!u)return
group(0,-144,.035*sin(.43*t),u,()=>{
line('M-166 -121 L-384 -365',ink,17);line('M-166 -121 L-384 -365','#b4bac9',9);dot(-384,-365,16,rose,ink)
shape('M-216 -126 H216 Q258 -126 258 -84 V100 Q258 134 222 134 H-218 Q-254 134 -254 99 V-92 Q-254 -126 -216 -126Z','#4e8394',ink,9)
dot(-111,1,108,'#233846',cream,7)
for(let j=0;j<4;j++)dot(-111,1,24+j*19,null,'#668190',6)
dot(-111,1,28,gold)
shape('M19 -91 H221 V-24 H19Z',cream,ink,6)
for(let j=0;j<10;j++)line('M'+(33+19*j)+' -84 v18',ink,4)
line('M'+(39+171*tune(t))+' -84 v52',rose,10)
dot(71,49,38,gold,ink,6)
group(163,52,tune(t)*5,1,()=>{dot(0,0,48,cream,ink,7);line('M0 0 V-36',ink,8)})
for(let d of [-1,1])group(0,0,0,d,()=>{
shape('M193 88 Q254 68 262 38 Q293 149 191 154Z','#cf9b70',ink,6)
if(d===1){let a=key(t,9,0,14,1,39,1,47,0)
if(a)group(231,39,.23*sin(5*tune(t)),a,()=>shape('M13 -22 L-54 -17 Q-87 3 -58 19 L14 23Z','#ffe0ce',ink,6))}
shape('M214 61 Q196 13 232 5 Q262 -17 279 21 L267 70Z','#ffe0ce',ink,6)
line('M214 67 L264 78',cream,17)},1)
})
for(let i=0;i<5;i++){
let f=clamp((t-40-5*i)/21);if(!f||f===1)continue
group(-343-82*sin(PI*f),-183-f*457,.14,sin(f*PI),()=>{
line('M0 0 V-77 L54 -54',ice,16);dot(-22,5,31,ice,ink,4,21)})}
}})
