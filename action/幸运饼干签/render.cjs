const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const hold=t=>key(t,0,0,14,1,78,1,92,0)
const split=t=>key(t,17,0,28,1.15,33,1,79,1)
const luck=t=>key(t,30,0,45,1,73,1,81,0)
run(__dirname,{name:'Fortune Cookie',n:96,shots:[14,27,45,64],
pose(t){let u=hold(t),b=split(t)*u,h=luck(t);return{nod:.087*u-.16*h,lean:.034*h,hair:-.035*b,dip:key(t,0,0,21,41,29,0,45,18,71,18,89,0),blink:t>23&&t<29||t>54&&t<60,mouth:t>27&&t<41?11:t>=47&&t<78?'smile':0,blush:.72*h}},
hand({t,group,dot,shape,line,cream,ink,gold,star,rose,fade}){
let u=hold(t),b=split(t),h=luck(t);if(!u)return
group(0,-135,0,u,()=>{
for(let i of [-1,1])group(0,0,0,i,()=>{
let s='M143 -5 Q178 85 '+(102+138*b)+' 33'
line(s,ink,96);line(s,'#d4a680',83)
group(137*b,0,.47*b,1,()=>{
shape('M0 -101Q139 -108 174 57Q159 130 76 51Q41 15 0 13L19 -23L0 -43L13 -59Z','#ebac52',ink,7)
shape('M44 20Q146 29 153 74Q135 115 44 20Z','#a45e3f',ink,5)
line('M36 -77Q92 -76 119 -31','#ffe4a0',12)
dot(113,56,39,'#ffdfca',ink,6,36)
})
},1)
if(b)group(0,-37-44*h,0,b,()=>{
shape('M-153 -58Q0 -27 153 -58V60Q0 88 -153 60Z',cream,ink,7)
for(let i of [-1,1]){star(i*96,9,26,gold);line('M'+(137*i)+' -34v74',rose,5)}
group(0,10,0,.42,()=>shape('M0 83C-155 -13 -59 -125 0 -50C54 -124 150 -16 0 83Z',rose,ink,7))
})
})
fade(h,()=>{for(let i of [-1,1])for(let j=0;j<3;j++){
let f=((t+9*j)%27)/27
star(i*(320+f*126),-205-f*355,27*sin(PI*f),gold,t*.05)
}})
}})
