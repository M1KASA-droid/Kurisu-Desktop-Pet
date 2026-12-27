const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const pull=t=>key(t,0,0,14,.5,26,.39,37,1,44,.32,51,.9,64,.29,78,0)
const fly=t=>key(t,0,0,11,1,65,1,82,0)
run(__dirname,{name:'Kite Trouble',n:92,shots:[17,36,46,57],
pose(t){let v=pull(t),u=fly(t)
return {arm:{u,x:148+125*u,y:-81-208*v},lean:-.112*v,nod:.208*v,hair:.15*pull(t-4),step:54*v,feet:v*.047,dip:28*v,blink:t>38&&t<42||t>52&&t<56,mouth:v>.68?13:t>57&&t<76?'smile':0}},
hand({t,p,group,line,ink,gold,cream,ice,shape,rose,dot}){
let {u,x,y}=p.arm;if(!u)return
group(x,y,0,smooth(u*2),()=>{
shape('M-124 76 Q-110 -1 -38 -20 L8 30 Q-58 120 -117 93Z','#d7ad82',ink,7)
let h=-355-225*pull(t),k=265+74*sin(t*.22)
line('M0 -49 Q'+k*.8+' '+(h*.34)+' '+k+' '+h,ink,8)
line('M0 -49 Q'+k*.8+' '+(h*.34)+' '+k+' '+h,cream,4)
group(k,h,.34*sin(t*.27),.92,()=>{
line('M0 143 q64 55 0 117 t22 105',rose,7)
for(let j=0;j<3;j++)group([26,18,-22][j],195+j*60,.19*sin(t*.32+j),1,()=>shape('M-30 -18 L30 18 V-18 L-30 18Z',gold,ink,4))
for(let i of [-1,1])group(0,0,0,i,()=>{
shape('M0 -131 L-110 -37 L0 -37Z',i>0?gold:rose,ink,6)
shape('M0 148 L-110 -37 H0Z',i>0?ice:gold,ink,6)},1)
})
line('M-47 -43 H64',ink,38);line('M-47 -43 H64',gold,24)
shape('M-41 9 Q-68 -24 -32 -49 Q-12 -66 4 -51 Q40 -51 45 -32 Q51 0 19 18Z','#ffe0d0',ink,6)
line('M-52 -1 L41 13',cream,17)
})
}})
