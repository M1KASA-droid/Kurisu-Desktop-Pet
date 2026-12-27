const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const play=t=>key(t,1,0,13,1,72,1,85,0)
const beat=t=>sin(.36*t)*play(t)
run(__dirname,{name:'Ukulele Solo',n:93,shots:[15,29,45,66],
pose(t){let f=play(t),u=beat(t);return {lean:.041*u,nod:.072*beat(t-2),hair:-.044*beat(t-4),dip:13*(u+f),blink:t>20&&t<60,mouth:f>.9?(u>0?12:'smile'):0,blush:f*.46}},
hand({t,group,shape,line,ink,cream,gold,dot}){
let f=play(t);if(!f)return
group(0,-128,-.28+.043*beat(t),f,()=>{
shape('M-121 -78 C-314 -267 -365 188 -140 103 Q-98 67 -50 94 C102 151 108 -174 -47 -98 Q-84 -77 -121 -78Z','#da854d',ink,9)
dot(-78,1,54,'#502a21',gold,9)
shape('M-20 -28 H260 L285 -45 H378 V45 H285 L260 28 H-20Z','#764737',ink,8)
for(let j=0;j<10;j++)line('M'+(7+j*26)+' -25 v50','#b39171',4)
line('M-191 -37 V36',ink,21)
for(let i=0;i<4;i++){
line('M-191 '+(-16+10*i)+' H354',cream,3)
dot(300+43*(i%2),i<2?-51:51,10,cream,ink,4)}
shape('M71 60 Q133 47 173 16 L237 31 Q219 155 109 169 Q62 151 71 60Z','#d4ab86',ink,8)
shape('M168 31 Q156 -31 184 -23 Q196 -38 217 -21 Q245 -25 239 26 Q225 60 168 31Z','#ffe0cf',ink,6)
line('M166 39 L234 56',cream,14)
group(-210,-8,.39*sin(t*.68),1,()=>{
shape('M-24 0 Q-15 -59 87 -43 L95 7 Q26 69 -24 0Z','#d2a37a',ink,7)
shape('M74 -38 Q128 -70 151 -18 Q145 24 88 21Z','#ffdecb',ink,6)
line('M76 -43 L90 16',cream,16)
})
})},
front({t,group,ink,line,dot,rose,gold}){for(let i=0;i<5;i++){
let v=clamp((t-10-12*i)/24);if(v>0&&v<1)group(139+59*sin(5*v),740-508*v,.21,sin(v*PI),()=>{
let col=i%2?rose:gold
line('M0 0 V-80 L49 -56',col,17);dot(-24,7,32,col,ink,4,23)})}}
})
