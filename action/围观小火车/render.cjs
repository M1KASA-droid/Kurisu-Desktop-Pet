const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const follow=t=>key(t,1,0,15,.09,32,.03,53,-.116,68,-.096,84,0)
run(__dirname,{name:'All Aboard',n:94,shots:[16,33,54,71],
pose(t){return {lean:.56*follow(t),nod:follow(t-1),hair:-.61*follow(t-5),dip:key(t,1,0,29,38,56,28,79,0),blink:t>=18&&t<22||t>=63&&t<67,mouth:t>32&&t<67?'smile':0}},
front({t,group,shape,dot,line,fade,cream,ink,gold,ice,rose}){
let x=1550-26*t
fade(key(t,0,0,9,1,75,1,90,0),()=>{for(let i=0;i<18;i++)line('M'+(i*70)+' 1240 v42','#935845',26);line('M-25 1253 H1248',ink,12)})
for(let j=2;j>=0;j--){
 let X=x+254*j
 if(X< -265||X>1470)continue
 group(X,1179+3*sin(t*.81+j),0,1,()=>{
 if(j)line('M-162 0 H-100',ink,17)
 if(j===0){
 shape('M-119 10 V-90 H-91 L-100 -154 H-44 L-55 -90 H11 V-172 H108 V10Z','#b44237',ink,7)
 line('M-4 -172 H123','#284761',20)
 shape('M32 -146 H86 V-96 H32Z',ice,ink,6)
 dot(-116,-55,15,gold,ink)
 }else{
 for(let i=0;i<3;i++){let u=i*63-62;dot(u,-74,31,[gold,rose,ice][(i+j)%3],ink,5);dot(u-7,-84,7,cream)}
 shape('M-111 -67 H111 V12 H-111Z',j===1?'#489392':'#c07b39',ink,8)}
 line('M-113 7 H113','#352631',17)
 for(let i of [-1,1])group(i*68,35,-t*.69,1,()=>{dot(0,0,36,'#48364a',ink,5);dot(0,0,22,null,cream,5);dot(10,0,7,gold)})
 })
}
for(let i=0;i<4;i++){let f=((t+4*i)%16)/16;fade(1-f,()=>dot(x-70+160*f,991-173*f,18+38*f,cream))}
}})
