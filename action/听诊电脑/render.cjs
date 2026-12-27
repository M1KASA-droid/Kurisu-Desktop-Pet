const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const up=t=>key(t,0,0,15,1,62,1,77,0)
run(__dirname,{name:'PC Checkup',n:85,shots:[13,26,46,60],
pose(t){let u=up(t),a=u*sin(t*.22)
return {arm:{u,x:131+205*u,y:-90-59*u},lean:.057*u,nod:.074*u+.026*a,hair:-.05*u,dip:19*u,blink:t>=24&&t<41,mouth:t>48&&t<68?'smile':0}},
front({t,group,shape,line,ink,cream,ice,rose,gold,dot,star}){
let u=up(t);if(!u)return
group(1150,875,0,u,()=>{
shape('M-162 -128 H158 V111 H-162Z','#e6dada',ink,9)
shape('M-132 -96 H129 V59 H-132Z','#292843',ink,6)
line('M-120 84 H-52',ink,10);dot(112,84,10,t<43?rose:ice)
shape('M-119 115 H121 L162 181 H-160Z','#c5b4b2',ink,8)
for(let j=0;j<8;j++)line('M'+(-96+j*28)+' 135 v22',ink,13)
if(t<43){
let d='M-111 -16'
for(let i=0;i<217;i+=4){let q=(i+4*t)%107;d+=' L'+(i-111)+' '+(-16+(q>27&&q<62?48*sin((q-27)*.18):0))}
line(d,rose,8)
}else line('M-60 -19 L-12 24 L61 -59','#7ef3b0',16)
})
for(let i=0;i<3;i++)star(986+i*102,645-45*(i%2),key(t-i*3,43,0,48,31,56,0),gold)
},
hand({p,group,line,dot,ink,cream,shape,fade}){
let {u,x,y}=p.arm;if(!u)return
fade(smooth(3*u),()=>{
line('M-201 -428 C-207 -61 239 -101 251 -449','#494457',21)
line('M-201 -428 C-207 -61 239 -101 251 -449','#99b8cf',11)
line('M17 -190 C17 157 358 133 '+x+' '+y,'#294955',21)
group(x,y,0,1,()=>{
shape('M-202 37 Q-134 -22 -49 -32 L-21 42 Q-137 111 -195 76Z','#d7ac80',ink,7)
dot(0,0,52,'#799ea8',ink,8);dot(0,0,38,cream,ink,4)
shape('M-79 -24 Q-45 -66 -14 -33 Q7 -4 -22 31 L-58 43Z','#ffe0ce',ink,7)
line('M-81 -19 L-58 40',cream,14)
})
})
}})
