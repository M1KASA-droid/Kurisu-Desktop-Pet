const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const turn=t=>key(t,0,0,15,-.09,32,.1,45,-.11,62,.11,78,0)
run(__dirname,{name:'Sushi Express',n:93,shots:[16,36,52,69],
pose(t){let f=turn(t);return {lean:.48*f,nod:f,hair:-turn(t-4)*.39,dip:key(t,0,0,19,21,50,36,73,0),blink:t>=36&&t<=39||t>65&&t<70,mouth:t>44&&t<69?'smile':0,blush:key(t,32,0,58,.71,78,0)}},
front({t,group,line,dot,shape,ink,cream,rose,gold,ice,c,fade}){
let u=key(t,0,0,10,1,75,1,88,0);if(!u)return
fade(u,()=>{
line('M-55 1088 H1255',ink,142);line('M-55 1088 H1255','#646574',119)
for(let j=0;j<14;j++)group(-82+(j*107+23*t)%1391,1096,t*.38,1,()=>{dot(0,0,39,'#343347',ink,4);line('M-24 0 H24',cream,5)})
for(let i=0;i<3;i++){
let x=-218+t*25-402*i
group(x,1012,0,1,()=>{
dot(0,0,171,[rose,ice,gold][i],ink,6,43)
dot(0,-14,148,cream,ink,5,29)
if(i===1){
shape('M-82 -118 H82 V-47 Q0 11 -82 -47Z','#213e3d',ink,7)
dot(0,-117,83,cream,ink,6,31)
for(let k=0;k<8;k++)dot(57*cos(k*2.39),-122+19*sin(k*2.39),18,'#ff8c42','#a64124',4)
}else{
shape('M-103 -31 Q-143 -134 0 -132 Q141 -127 106 -32 Q0 -2 -103 -31Z',cream,ink,7)
shape('M-151 -79 Q-156 -163 18 -154 Q140 -152 152 -86 Q45 -104 -151 -79Z',i?gold:'#fa8666',ink,7)
if(i)line('M0 -151 V-33','#233938',54)
else for(let j=0;j<4;j++)line('M'+(j*51-68)+' -135 l-23 39','#ffe2ba',10)
}
})}
})
}})
