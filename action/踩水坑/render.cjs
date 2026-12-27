const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const puddle=t=>key(t,1,0,13,1,83,1,97,0)
const jump=(t,c,d)=>Math.max(0,1-((t-c)/d)**2)
const hop=t=>jump(t,29,8)+jump(t,53,11)
run(__dirname,{name:'Puddle Stomp',n:101,shots:[16,39,53,68],
pose(t){let a=puddle(t),h=hop(t);return{x:key(t,0,0,17,-214,21,-214,37,17,42,17,64,191,78,191,96,0),zoom:1-.11*a,y:-135*jump(t,29,8)-243*jump(t,53,11),dip:key(t,0,0,20,48,25,0,34,0,39,68,44,0,60,0,66,66,73,0),step:75*h,feet:.135*h,lean:.048*a-.116*h,nod:.09*a-.132*h,hair:-.12*hop(t-4),fly:.15*hop(t-3),blink:t>35&&t<41||t>61&&t<69,mouth:t>42&&t<65?'smile':t>65&&t<77?14:0,blush:.6*h}},
behind({t,dot,ice,cream,fade}){
let a=puddle(t)
fade(a,()=>{dot(624,1221,562,'#78c6e5',ice,8,65);dot(781,1200,199,'#a9e5f2',null,0,15)
for(let k of [37,64]){
let f=(t-k)/19
if(f>=0&&f<1)fade(1-f,()=>dot(k===37?617:791,1231,88+268*f,null,cream,9,16+42*f))
}})
},
front({t,group,dot,shape,ice,cream,ink,fade}){
for(let k of [36,63]){
let d=t-k
if(d<0||d>24)continue
let x=k===36?617:791
for(let j=0;j<18;j++){
let f=clamp((d-j%3)/(15+6*cos(j*2.5)))
let i=j%2?1:-1
if(f<=0||f>=1)continue
let y=1219-(k===36?850:1650)*(1+.45*sin(j*3.7))*f*(1-f)
group(x+i*(76+f*(270+155*cos(j))),y,i*(.55+f*1.9),sin(PI*f)**.55,()=>{
shape('M0 -45 Q42 26 0 32 Q-39 29 0 -45Z','#71c9ee',cream,6)
dot(-5,9,6,cream)
})
}
}
}})
