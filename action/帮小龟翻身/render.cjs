const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const visit=t=>key(t,0,0,13,1,76,1,91,0)
const bend=t=>key(t,16,0,32,1,39,1,50,0)
const roll=t=>key(t,36,0,54,1)
run(__dirname,{name:'Turtle Rescue',n:96,shots:[17,36,46,67],
pose(t){let a=visit(t),b=bend(t);return{x:-132*a+95*b,lean:.071*a+.089*b,nod:.11*a-.148*roll(t)*a,dip:122*b,step:-41*b,hair:-.078*b,blink:t>41&&t<48,mouth:t>39&&t<51?12:t>54&&t<79?'smile':0,blush:.49*roll(t)*a}},
front({t,p,group,line,shape,ink,gold,cream,rose,star,dot,fade}){
let a=visit(t),s=roll(t),b=bend(t);if(!a)return
let x=key(t,0,876,37,876,54,1005,62,1005,95,1590)
let h=4*s*(1-s)
fade(a,()=>group(x,1116-225*h+6*sin(t*.42),PI*(1+s)+.088*sin(t*.63)*(1-s),1,()=>{
shape('M-105 16L-211 40L-101 63Z','#74af6a',ink,7)
for(let j of [-1,1])group(j*84,37,j*.37*sin(t*.48),1,()=>{
dot(0,42,35,'#82bd78',ink,8,57)})
dot(151,6,76,'#96ce76',ink,9,65)
dot(173,-18,13,ink);dot(178,-21,5,cream)
dot(144,12,20,rose,null,0,10)
line('M179 18 Q196 31 215 15',ink,6)
shape('M-160 53C-158 -172 125 -172 140 53Z','#488f58',ink,9)
shape('M-60 -59L-4 -93L50 -55L36 9H-41Z','#8db957',ink,6)
line('M-60 -59L-115 -53 M50 -55L99 -50 M-41 9L-69 48 M36 9L71 48',ink,6)
line('M-156 50H138',ink,38);line('M-156 50H138',gold,24)
}))
let f=key(t,14,0,31,1,36,1,47,0)
if(f)fade(f,()=>{
let X=651+160*f,Y=861+191*f-185*h
let arm='M'+(748+p.x)+' '+(822+p.dip*.6)+' Q'+(785+p.x)+' 1005 '+X+' '+Y
line(arm,ink,98);line(arm,'#c89c78',84)
dot(X,Y,39,'#ffdec6',ink,6,34)
})
if(t>51&&t<71)for(let i of [-1,1])star(x+i*141,902,43*sin(PI*(t-51)/20),gold)
}})
