const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const breath=t=>key(t,0,0,32,1,44,1,87,0)
const rest=t=>key(t,0,0,14,1,83,1,102,0)
run(__dirname,{name:'Lotus Breath',n:108,shots:[17,39,65,87],
pose(t){let b=breath(t),u=rest(t)
return {zoom:1-.092*u,y:-99*b,nod:.054*u-.105*b,lean:.012*u*sin(t*.09),dip:17*u-33*b,hair:.039*breath(t-7),fly:.039*b,blink:t>=10&&t<=90,mouth:t>=48&&t<78?7:t>=79&&t<98?'smile':0,blush:.37*u}},
behind({t,group,shape,fade,cream,dot,ice,line}){
let f=breath(t),u=rest(t);if(!u)return
fade(.74*u,()=>group(600,563,0,.65+.35*f,()=>{
for(let i=0;i<12;i++)group(0,0,i*PI/6+t*.008,1,()=>{
shape('M0 -582 Q222 -298 0 -163 Q-222 -298 0 -582Z','#6bdad52c','#8de3e3',5)
dot(0,-508,9,cream)})
dot(0,0,397,null,cream,5)
}))
},
front({t,group,shape,fade,cream,star,ice}){
let u=rest(t),q=breath(t);if(!u)return
for(let j=-3;j<=3;j++)group(600+18*j,1241,j*(.33+.041*q),u,()=>{
shape('M0 0 Q-129 -84 0 -231 Q129 -84 0 0Z',j%2?'#ef98bada':'#ffcadeca',cream,6)
},u*(.37+.27*Math.abs(j)))
for(let i=0;i<15;i++){let v=clamp((t-4*i)/41)
star(600+(i%2?1:-1)*(410+123*cos(i+v*6)),1130-1065*v,22*sin(PI*v),i%2?cream:ice,v)}
}})
