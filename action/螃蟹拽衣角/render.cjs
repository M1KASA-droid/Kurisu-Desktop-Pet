const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const tug=t=>key(t,0,0,31,0,39,1,46,.2,52,1,56,0)
const hop=t=>Math.max(0,1-((t-63)/9)**2)
const enter=t=>key(t,0,985,29,349,54,349,60,430,68,413,88,985)
run(__dirname,{name:'Crab Tug of War',n:94,shots:[20,39,52,63],
pose(t){let u=tug(t),h=hop(t);return{x:u*39-94*h,y:-138*h,lean:.083*u-.086*h,nod:key(t,0,0,26,.13,41,-.07,53,-.1,64,.09,89,0),hair:-.12*tug(t-3)+.07*h,fly:.16*hop(t-4),dip:32*u+key(t,0,0,66,0,75,58,85,0),feet:.13*h,step:78*h,blink:t>=54&&t<62,mouth:t>=31&&t<54?'pout':t>=54&&t<73?16:0}},
front({t,group,line,shape,dot,ink,cream,rose,gold,fade}){
let u=tug(t),x=enter(t)+68*u,a=key(t,15,0,29,1,54,1,61,0),r='#ed6045'
group(600+x,1148+6*sin(t*1.1),0,1,()=>{
for(let i of [-1,1])group(0,0,0,i,()=>{
for(let j=0;j<3;j++){
let l='M'+(37+j*18)+' 26 l'+(13+15*j)+' '+(5-j*11)+' l'+(17*sin(t*.9+j)+14)+' '+(58+10*j-14*Math.abs(sin(t*.9+j)))
line(l,ink,22);line(l,r,13)}
let X=i<0?136+(68+30*u)*a:136,Y=i<0?-77-a*(90-26*u):-82+23*sin(.43*t)
let s='M71 4 Q134 -6 '+X+' '+Y
line(s,ink,30);line(s,r,19)
group(X,Y,.48+.15*sin(.24*t),1,()=>{
let gap=i<0&&a>.94?.04:.29+.19*sin(t*.57)
for(let k of [-1,1])group(0,0,k*gap,k,()=>shape('M0 25 Q69 13 33 -64 L0 -15Z',r,ink,6),1)
})
line('M42 -31 L45 -70',ink,19)
dot(45,-70,22,cream,ink,6);dot(i<0?56:36,-76,10,ink)
},1)
dot(0,0,108,r,ink,7,62)
line('M-26 -6 Q0 22 26 -6',ink,6)
for(let i of [-1,1])dot(i*65,7,17,'#ffb788',null,0,9)
})
if(t>53&&t<64)fade((64-t)/10,()=>group(760,980,0,1,()=>{for(let j=0;j<6;j++)group(0,0,j*PI/3,1,()=>line('M0 -40V-78',gold,13))}))
}})
