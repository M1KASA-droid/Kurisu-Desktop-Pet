const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const read=t=>key(t,0,0,13,1,64,1,81,0)
const card=t=>key(t,18,0,32,1,56,1,65,0)
run(__dirname,{name:'Unsigned Letter',n:91,shots:[15,36,51,64],
pose(t){let u=read(t),v=card(t);return {lean:.029*u,nod:.087*u+v*.032*sin(.32*t),dip:v*33,hair:-.032*read(t-3),blink:t>42&&t<49,mouth:t>34&&t<42?10:t>48&&t<73?'smile':0,blush:key(t,31,0,45,1,67,.85,86,0)}},
hand({t,group,shape,ink,cream,line,rose,dot,star}){
let s=read(t),f=card(t),a=key(t,11,0,21,1,64,1,73,0)
if(!s)return
group(0,-130+20*f,.04*sin(.25*t),s,()=>{
shape('M-180 -85 H180 V144 H-180Z','#cf946e',ink,7)
if(a>.5)group(0,-85,0,1,()=>shape('M-180 0 L0 141 L180 0Z','#e8ad80',ink,6),1-2*a)
group(0,-72-171*f,0,1,()=>{
shape('M-153 0 H153 V209 H-153Z',cream,ink,5)
for(let i=0;i<3;i++)line('M-113 '+(47+i*39)+' h'+(i===2?123:219),'#a27f72',7)
group(83,143,.15,.34,()=>shape('M0 71 C-181 -38 -43 -130 0 -52 C44 -130 173 -42 0 71Z',rose,ink,9))
})
shape('M-180 -85 L0 52 L180 -85 V144 H-180Z','#f1b77d',ink,7)
line('M-180 144 L-31 30 M180 144 L31 30','#92583b',5)
if(a<.5)group(0,-85,0,1,()=>{shape('M-180 0 L0 141 L180 0Z','#ffe0a7',ink,6);dot(0,125,30,rose,ink,5)},1-2*a)
for(let i of [-1,1])group(0,0,0,i,()=>{
shape('M145 92 Q166 34 206 38 Q242 74 185 145 Q148 161 119 131Z','#ce996d',ink,6)
shape('M163 89 Q116 58 140 25 Q152 8 174 16 Q211 3 211 53 Q197 93 163 89Z','#ffe0d0',ink,6)
line('M156 98 L209 71',cream,17)
},1)
})
for(let j=0;j<3;j++){let v=clamp((t-37-j*6)/22)
if(v>0&&v<1)group(392+j*67,-496-v*376,.2*sin(t*.2),.65*sin(v*PI),()=>shape('M0 71 C-181 -38 -43 -130 0 -52 C44 -130 173 -42 0 71Z',rose,cream,8))}
}})
