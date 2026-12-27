const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const up=t=>key(t,1,0,19,1,70,1,86,0)
const walk=t=>key(t,14,0,21,1,59,1,72,0)*sin((t-17)*PI/13)
const tip=t=>key(t,0,0,21,-.06,34,.07,46,-.12,53,.13,61,-.082,69,0)
run(__dirname,{name:'First Day on Stilts',n:94,shots:[22,35,47,54],
pose(t){
let u=up(t),s=walk(t),a=tip(t)
return{zoom:1-.19*u,x:s*68,y:-344*u,lean:a,nod:-a*1.23,step:88*s,hair:-tip(t-3),blink:t>45&&t<52,mouth:t>39&&t<62?16:t>65&&t<78?'smile':0,dip:key(t,0,0,81,0,86,46,93,0)}},
behind({t,p,group,shape,line,dot,ink,cream,rose,gold,ice}){
let u=up(t),s=walk(t);if(!u)return
dot(600,1247,245,'#46384944',null,0,26)
for(let i of [-1,1])group(600+p.x+i*54,1242+p.y-Math.max(0,p.step*i),-.075*i+.094*s,1,()=>{
let l=344*u
line('M0 0V'+l,ink,61)
line('M0 0V'+l,'#c88250',47)
for(let k=1;k<=4;k++)group(0,l*k/5,0,u,()=>line('M-18 -9L18 10',gold,11))
dot(0,l,39,ink,null,0,15)
dot(0,l-10,33,i>0?rose:ice,ink,6,16)
shape('M-53 -5H53V25H-53Z',gold,ink,7)
})
},
front({t,group,line,ice,cream,fade}){
let h=key(t,40,0,47,1,57,1,65,0)
if(h)fade(h,()=>{for(let j=0;j<3;j++)group(974+walk(t)*68+tip(t)*500,211,.36*j-.55,1,()=>line('M71 0H'+(119+17*j),ice,16))})
}})
