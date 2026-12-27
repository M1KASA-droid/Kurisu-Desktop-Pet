const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const lift=t=>key(t,1,0,14,1,55,1,70,0)
function tip(t){let a=clamp((t-14)/37)*2*PI+PI
return [227+89*sin(a)**3,-296-6*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]}
run(__dirname,{name:'A Little Doodle',n:84,shots:[16,33,51,62],
pose(t){let u=lift(t),[x,y]=tip(t);return {arm:{x:128+(x-196)*u,y:-94+(y+185)*u,u},nod:.069*u,lean:.029*u,hair:-.041*lift(t-4),blink:t>=52&&t<56,blush:key(t,38,0,52,.99,64,.88,79,0),mouth:t>46&&t<67?'smile':0}},
hand({t,p,group,line,shape,cream,rose,ink,fade,star}){
let {x,y,u}=p.arm
if(t>=15)fade(key(t,56,1,73,0),()=>{
let path='M'+tip(14).join(' ')
for(let j=15;j<=Math.min(t,51);j++)path+=' L'+tip(j).join(' ')
line(path,cream,19);line(path,rose,10)
if(t>51)fade(.42,()=>shape(path,rose))
star(334,-369,key(t,48,0,55,34,64,0))})
if(!u)return
group(x,y,0,smooth(2.8*u),()=>{
line('M-20 26 L68 -91',ink,29);line('M-20 26 L68 -91','#f6b57c',17)
line('M53 -70 L68 -91',rose,16)
shape('M-38 -17 Q-39 -37 -19 -42 L13 -53 Q48 -42 39 -21 Q50 1 26 14 L-20 21Z','#ffddcb',ink,6)
line('M36 -29 L13 -18 M36 -11 L20 -6','#ad675b',4)
shape('M-48 13 Q10 -5 43 12 L48 41 L-44 44Z',cream,ink,6)
line('M-41 30 L41 23','#51455b',7)
})
}})
