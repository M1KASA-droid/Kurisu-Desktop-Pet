const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const board=t=>key(t,0,0,15,1,74,1,89,0)
const angle=t=>key(t,0,0,15,.19,24,.41,29,0,31,.07,34,0,48,.37,54,0,56,.05,60,0)
const snap=t=>Math.max(0,1-Math.min(Math.abs(t-30),Math.abs(t-55))/5)
run(__dirname,{name:'Take Two',n:94,shots:[24,30,48,64],
pose(t){let a=board(t),s=snap(t);return{lean:-.054*angle(t),nod:.095*a-.21*s,hair:.07*snap(t-3),dip:26*a+37*s,blink:s>.39,mouth:s>.2?15:t>=57&&t<74?'smile':0,blush:.43*s}},
hand({t,group,shape,line,ink,cream,rose,ice,gold,dot,fade}){
let a=board(t),q=angle(t),s=snap(t);if(!a)return
group(0,-41,0,a,()=>{
let x=388*cos(q)-225,y=-119-388*sin(q)
for(let i of [-1,1]){
let arm=i<0?'M-141 -86Q-153 44 -196 77':'M139 -92 Q199 -15 '+x+' '+y
line(arm,ink,95);line(arm,'#c59a7c',83)
}
shape('M-228 -95 H228V149H-228Z','#323544',ink,8)
line('M-196 25H196 M0 -6V119',cream,6)
line('M-174 -9H-88 M-63 -9H-26 M44 -9H120 M143 -9H161',ice,9)
dot(128,81,19,rose)
line('M-137 61 Q-117 31 -87 56 Q-59 78 -136 116H-74',cream,11)
function stripe(){shape('M0 -27H452V27H0Z','#25293c',ink,8)
for(let j=0;j<5;j++)group(j*91,0,0,1,()=>shape('M6 23L42 -23H81L45 23Z',cream))}
group(-225,-67,0,1,stripe)
group(-225,-126,-q,1,stripe)
line('M-208 -66V-126',ink,36);dot(-207,-125,11,gold)
dot(-203,89,41,'#ffdfca',ink,5,35);dot(x,y-5,38,'#ffdfca',ink,6)
fade(s,()=>{for(let i=-1;i<=1;i++)group(247,-113,.52*i,1,()=>line('M36 0H107',gold,17))})
})
}})
