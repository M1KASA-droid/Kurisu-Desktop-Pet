const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const bite=t=>key(t,0,0,13,.52,22,.51,31,1,37,1,48,.46,63,.46,76,0)
run(__dirname,{name:'Just One Bite',n:85,shots:[16,33,48,58],
pose(t){let f=bite(t),u=smooth(f*2.8),q=t>38&&t<63?sin(t*.95):0
return {arm:{u,x:165-83*f,y:-87-144*f},lean:.022*u,nod:-.068*f,dip:17*f+6*q,blink:t>27&&t<47,mouth:t>=25&&t<36?17:t>=38&&t<61?'pout':t>60&&t<70?'smile':0,blush:.68*bite(t-7)}},
hand({p,t,group,line,shape,ink,cream,dot,star,gold}){
let {u,x,y}=p.arm;if(!u)return
group(x,y,0,u,()=>{
group(-66,-54,-.17,1,()=>{
shape(t<35?'M-89 26 Q-127 20 -100 -32 L-29 -131 Q0 -157 28 -129 L107 -20 Q125 28 85 32Z':'M-89 26 Q-127 20 -100 -32 L-43 -109 Q-32 -79 -1 -91 Q10 -64 42 -82 Q51 -68 69 -71 L107 -20 Q125 28 85 32Z','#fffaf0',ink,7)
shape('M-42 -35 H43 V33 H-42Z','#294438',ink,5)
for(let j=0;j<5;j++)line('M'+(j*22-57)+' '+(-45-(j%2)*15)+' l5 -6','#c79a7e',4)
})
shape('M-29 5 Q-60 -11 -43 -40 Q-34 -78 -8 -63 Q21 -81 34 -52 Q56 -16 31 11Z','#ffe0d1',ink,6)
line('M-26 -54 L-29 -37 M-8 -59 L-9 -40','#b8735c',4)
shape('M-45 0 L47 4 L48 38 L-45 30Z',cream,ink,6)
})},
expression({t,dot,cream}){if(t>=36&&t<63){dot(653,558,7,cream,'#c6a793',2,5);dot(667,550,4,cream)}},
front({t,star,gold}){for(let i=0;i<3;i++)star(994+i*58,418-i%2*97,key(t-3*i,39,0,45,32,54,0),gold)}
})
