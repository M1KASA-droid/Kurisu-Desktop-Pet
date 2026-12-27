const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const open=t=>key(t,0,0,15,1,66,1,80,0)
run(__dirname,{name:'Glow in the Dark',n:91,shots:[18,34,52,67],
pose(t){let u=open(t);return {arm:{u,x:128+143*u,y:-87-107*u},lean:u*.052,nod:key(t,2,0,20,.102,47,-.081,62,-.04,76,0),dip:18*u,hair:-.047*open(t-5),blink:t>=22&&t<26||t>=61&&t<65,blush:.5*u,mouth:t>35&&t<69?'smile':0}},
hand({c,t,p,group,fade,shape,line,ink,cream,dot,gold}){
let {u,x,y}=p.arm;if(!u)return
group(x,y,0,smooth(2*u),()=>{
shape('M-111 19 Q-116 -19 -37 -17 L17 10 Q-21 86 -90 76 Q-119 67 -111 19Z','#d7ab82',ink,7)
line('M-92 47 Q-54 54 -27 13','#ab7857',7)
shape('M-47 15 L-42 -32 H39 L49 14Z',cream,ink,6)
shape('M-39 -25 Q-59 -62 -33 -77 Q-3 -50 54 -76 Q93 -92 82 -58 Q68 -29 28 -23Z','#ffe2d3',ink,6)
group(60,-70,0,1,()=>{
shape('M-54 -204 V-173 Q-86 -161 -86 -140 V-21 Q-86 0 -62 0 H65 Q86 0 86 -23 V-144 Q86 -163 55 -175 V-204Z','#203e69bb','#addbef',7)
line('M-58 -128 V-51',cream,8)
dot(0,-198,54,null,cream,6,10)
let l=key(t,15,0,24,1,57,1,68,0)
group(54,-206,l*2.3,1,()=>shape('M-120 -22 H9 V10 H-120Z','#c69a62',ink,6))
for(let i=0;i<8;i++){
let f=clamp((t-19-i*4)/28),a=i*2.39
let X=33*cos(t*.18+a)*(1-f)+smooth((f-.25)*1.4)*(-270+505*sin(a))
let Y=-95+42*sin(a+t*.12)*(1-f)-f*(518+202*cos(a))
let g=c.createRadialGradient(X,Y,0,X,Y,46)
g.addColorStop(0,'#fff9a4');g.addColorStop(1,'#ffed5500')
fade(1-smooth((f-.72)/.28),()=>{dot(X,Y,46,g);dot(X,Y,9+3*sin(t*.39+i),cream)})
}
})
})
}})
