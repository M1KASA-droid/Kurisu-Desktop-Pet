const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const lift=t=>key(t,3,0,15,1,22,.94,31,1,47,1,63,0)
run(__dirname,{name:'Coffee Break',n:81,shots:[0,17,36,61],
pose(t){let u=lift(t);return {arm:{u,x:199-103*u,y:-33-267*u},lean:.024*lift(t),nod:.075*lift(t)+key(t,28,0,34,.05,40,0),dip:key(t,0,0,10,19,22,0,30,11,40,0,57,21,70,0),blink:t>=25&&t<52,hair:-lift(t-4)*.04,blush:lift(t-9)*.64,mouth:t>48&&t<70?'smile':0}},
hand({t,group,shape,ink,cream,dot,line,fade,star,gold}){
 let u=lift(t);if(!u)return
 group(138-103*u,-118-250*u,-.22*(1-u),smooth(u*2),()=>{
 shape('M-9 64 Q19 37 67 27 Q130 55 136 114 Q131 156 80 174 Q34 163 2 119Z','#cc9c74',ink,8)
 shape('M3 83 Q48 76 99 37 L83 9 L-11 52Z','#fff8f6',ink,6)
 line('M63 2 C148 -22 135 79 70 59',ink,32);line('M63 2 C148 -22 135 79 70 59',cream,19)
 shape('M-80 -24 L-66 77 Q0 105 69 75 L81 -24Z','#a53636',ink,8)
 dot(0,-22,80,cream,ink,5,21);dot(0,-18,68,'#4e2c23',null,0,13)
 line('M-45 -16 Q-20 -26 5 -18','#c28959',4)
 star(-10,35,25,gold)
 shape('M88 15 C62 -11 28 24 50 36 Q36 47 52 57 Q45 76 74 77 Q108 77 105 48Z','#ffdfce',ink,5)
 for(let i of [-1,1])fade(.55,()=>line('M'+i*32+' -45 q'+(23*sin(t*.26+i))+' -25 0 -52 t0 -48',cream,7))
 })
},
front({t,star}){for(let i=0;i<3;i++)star([197,1042,1096][i],[379,242,361][i],key(t-i*3,46,0,51,43,62,0))}})
