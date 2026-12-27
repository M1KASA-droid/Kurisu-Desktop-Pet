const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const hold=t=>key(t,4,0,14,1,55,1,69,0)
const press=t=>key(t,13,0,22,-.15,29,1,32,1,42,0)
run(__dirname,{name:'Approved',n:83,shots:[17,30,43,62],
pose(t){let u=hold(t),q=press(t);return {arm:{u,x:155+142*u,y:-83-122*u+202*q},lean:.043*q,nod:.104*q,hair:-.053*press(t-4),dip:15*q,blink:t>=28&&t<33,mouth:t>39&&t<66?'smile':0}},
hand({t,p,group,shape,ink,cream,gold,line,dot,rose,star}){
let {u,x,y}=p.arm,s=key(t,0,0,12,1,61,1,76,0)
if(s)group(310,150,-.1,s,()=>{
shape('M-207 -144 H143 L207 -83 V143 H-207Z',cream,ink,7)
shape('M143 -144 V-83 H207Z','#c5bcb2',ink,5)
for(let i=0;i<5;i++)line('M-172 '+(-98+i*42)+' h'+(i%2?129:184),'#ac9c95',8)
if(t>=32)group(73,-17,-.25,smooth((t-32)/5),()=>{
dot(0,0,84,null,rose,12);line('M-51 2 L-17 35 L52 -33',rose,16)})
})
if(!u)return
group(x,y,0,smooth(2*u),()=>{
let dx=148-x,dy=-128-y
let d='M'+dx+' '+dy+' Q-85 '+(dy+51)+' -13 0'
line(d,ink,106);line(d,'#cfa076',94)
group(82,11,0,1,()=>{
line('M0 -77 V73',ink,68);line('M0 -77 V73','#98583e',54)
dot(0,-77,64,'#a76241',ink,7,38)
shape('M-87 65 Q0 18 87 65 V113 H-87Z','#a35546',ink,7)
line('M-86 108 H86',rose,15)})
shape('M-40 -36 Q30 -82 69 -46 Q106 -20 90 21 Q53 46 -13 30Z','#ffddca',ink,7)
line('M-38 -39 L-30 34',cream,23)
})
for(let i=0;i<4;i++)star(157+i*112,-8-44*(i%2),key(t-i,30,0,36,26,44,0),gold)
}})
