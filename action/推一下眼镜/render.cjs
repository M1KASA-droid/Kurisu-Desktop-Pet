const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const lift=t=>key(t,7,0,20,.84,25,1,31,1,45,0)
const adjust=t=>key(t,0,0,18,1,25,-.18,30,0)
run(__dirname,{name:'One Small Correction',n:70,shots:[11,20,26,42],
pose(t){let u=lift(t);return {arm:{x:133-86*u,y:-88-303*u,u},nod:.07*adjust(t),dip:18*adjust(t),lean:-.034*u,hair:.05*lift(t-4),blink:t>21&&t<27,mouth:t>31&&t<51?'smile':0}},
expression({t,group,fade,shape,line,star,cream,ice}){
 const s=key(t,0,0,7,1,51,1,61,0)
 if(!s)return
 fade(s,()=>group(597,449+adjust(t)*49,-.12,1,()=>{
 for(let i of [-1,1])group(i*107,0,0,i,()=>{
 shape('M-89 -46 Q-13 -56 86 -50 L82 18 Q78 66 -42 51 Q-90 48 -89 -46Z','#9dcff330','#312337',9)
 line('M-38 -31 L-56 -8 M-15 -29 L-42 8','#ffffff99',7)
 },1)
 line('M-17 -23 Q0 -33 17 -23','#2f2132',9)
 let flash=key(t,23,0,26,1,35,0)
 star(162,-39,65*flash,ice,t*.14)
 star(104,-8,23*flash,cream)
 }))
},
hand({p,group,fade,shape,line,cream,ink}){
 const {u,x,y}=p.arm
 if(!u)return
 fade(smooth(3*u),()=>group(x,y,-.33,smooth(2.8*u),()=>{
 shape('M-49 14 L-53 -21 Q0 -34 51 -18 L51 17 Q0 3 -49 14Z',cream,ink,6)
 line('M-48 -3 Q1 -16 50 -1','#544357',9)
 shape('M-29 -24 Q-53 -51 -50 -74 Q-45 -87 -32 -79 L-30 -120 C-30 -146 -7 -148 -3 -120 L0 -87 Q11 -94 22 -81 Q37 -84 41 -67 Q60 -62 49 -42 L34 -22 Q-1 -27 -29 -24Z','#ffe1cf',ink,6)
 line('M-31 -79 Q-2 -81 -14 -54 M22 -81 L20 -65 M41 -68 L38 -55','#ae6958',4)
 }))
}})
