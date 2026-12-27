const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')

const flip=t=>t>12&&t<52?sin((t-12)*PI/10)**2:0
run(__dirname,{name:'Finally Friday',n:89,shots:[11,28,48,63],
pose(t){let u=key(t,3,0,13,1,65,1,78,0),v=clamp((t-55)/13)
return {nod:-.116*u+.058*flip(t),lean:-.035*u,hair:.047*flip(t-3),y:-446*v*(1-v),feet:.163*sin(v*PI),dip:18*flip(t)+key(t,49,0,54,37,56,0,67,0,70,47,78,0),blink:t>55&&t<64,mouth:t>53&&t<76?'smile':0,blush:u*.36}},
front({t,c,group,line,shape,ink,cream,rose,ice,gold,star}){
let u=key(t,0,0,11,1,67,1,81,0)
if(!u)return
group(100,758,-.08,u,()=>{
shape('M-163 -147 H163 V158 H-163Z','#384357',ink,8)
shape('M-153 -142 H153 V138 H-153Z',cream,ink,6)
shape('M-153 -142 H153 V-82 H-153Z',rose,ink,5)
for(let i of [-1,1])line('M'+i*88+' -173 V-110',ink,19)
function label(j){
c.fillStyle=j===4?'#bf3c45':'#2a3649';c.font='bold 94px Arial';c.textAlign='center';c.fillText(['MON','TUE','WED','THU','FRI'][j],0,60,270)}
let f=clamp((t-12)/40)*4,j=Math.floor(f)
label(Math.min(j+1,4))
if(j<4)group(0,-80,0,1,()=>{
shape('M-153 0 H153 V218 H-153Z',cream,ink,5)
group(0,80,0,1,()=>label(j))
},cos((f-j)*PI/2))
})
for(let j=0;j<17;j++){let f=clamp((t-52-j%3)/22),a=j*2.4
star((j%2?1085:92)+f*164*cos(a),695-492*sin(PI*f)+f*316*sin(a),29*sin(PI*f),[rose,ice,gold][j%3],a)}
}})
