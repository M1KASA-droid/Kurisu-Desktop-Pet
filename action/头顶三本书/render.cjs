const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const sway=t=>key(t,0,0,15,.046,28,-.055,36,.089,45,-.091,52,.046,62,0)
const stack=t=>key(t,0,0,12,1,55,1,75,0)
run(__dirname,{name:'Book Balance',n:85,shots:[17,33,46,60],
pose(t){let f=sway(t),u=stack(t);return {dip:66*u,lean:f,nod:-f*.48,step:490*f,hair:-sway(t-4),blink:t>=43&&t<48||t>63&&t<68,mouth:t>=31&&t<52?11:t>55&&t<71?'smile':0}},
expression({t,group,shape,line,ink,cream,gold,star}){
for(let i=0;i<3;i++){
let a=i*8,u=key(t,1+a,0,10+a,1,55+(2-i)*6,1,63+(2-i)*6,0)
if(!u)continue
let x=(sway(t-4-i*2)-sway(t))*i*264
group(615+x,18-i*68-(1-u)*346,-sway(t-i*2)*.46,u,()=>{
let shade=['#446684','#a84b42','#4c815e'][i]
shape('M-177 -63 H146 Q185 -30 146 1 H-177Z',cream,ink,7)
shape('M-177 -63 H-99 V0 H-177Z',shade,ink,4)
line('M-178 -65 H165 M-178 0 H165',shade,11)
line('M-134 -55 V-10',gold,9)
line('M-76 -35 H120','#bb8c6a',3)
},1)}
for(let j of [-1,1])star(616+j*251,-43,key(t,53,0,57,34,66,0),gold)
}})
