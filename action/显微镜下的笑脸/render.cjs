const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const scope=t=>key(t,0,0,13,1,79,1,95,0)
const lean=t=>key(t,12,0,27,1,56,1,65,0)
const bubble=t=>key(t,24,0,33,1,69,1,77,0)
run(__dirname,{name:'A Tiny Smile',n:99,shots:[14,36,53,67],
pose(t){let a=scope(t),b=lean(t);return{x:-201*a+189*b,lean:.131*b,nod:.083*b-.079*bubble(t),dip:46*b,hair:-.11*lean(t-4),blink:t>55&&t<62,mouth:t>48&&t<60?11:t>=62&&t<79?'smile':0,blush:.5*bubble(t)}},
front({t,group,shape,line,dot,ink,cream,rose,ice,gold,fade}){
let a=scope(t),b=bubble(t);if(!a)return
group(991,1240,0,a,()=>{
line('M42 -121C333 -326 222 -613 2 -641',ink,102)
line('M42 -121C333 -326 222 -613 2 -641','#72aabd',85)
shape('M-214 0L-172 -96H-9L81 -222L201 -112L229 0Z','#c8e0e6',ink,10)
line('M-196 -276H216',ink,40)
line('M-127 -305H22',ice,14)
group(-9,-610,-.82,1,()=>{
line('M0 -248V67',ink,119);line('M0 -248V67','#6695b4',99)
line('M-72 -247H72',ink,38)
line('M0 63V162',ink,67);line('M0 63V162',cream,48)
line('M-54 -114H54',gold,29)
})
line('M66 -518L-40 -378',ink,78)
line('M66 -518L-40 -378',cream,61)
dot(124,-493,61,ink);dot(124,-493,42,gold)
dot(95,-80,15,rose)
})
if(b)group(1080,93,0,b,()=>{
dot(-95,278,21,ice,ink,6)
dot(-46,228,36,ice,ink,6)
dot(0,0,211,'#243d62',ice,11)
for(let i=0;i<13;i++)dot(162*cos(i*2.4),168*sin(i*2.4),5+i%4*3,null,ice,4)
group(14*sin(t*.32),13*cos(t*.34),.28*sin(t*.21),1,()=>{
for(let j=0;j<11;j++)group(0,0,j*2*PI/11,1,()=>{
line('M0 -79Q'+(25*cos(t*.6+j))+' -134 5 -142','#98debf',7);dot(5,-142,9,gold)})
dot(0,0,111,'#76d5b6',ink,7,93)
for(let j of [-1,1]){dot(j*45,-13,13,ink,null,0,18);dot(j*66,11,15,rose,null,0,7)}
if(t>=44)line('M-30 22 Q0 58 30 22',ink,8)
else dot(0,29,9,ink)
})})
}})
