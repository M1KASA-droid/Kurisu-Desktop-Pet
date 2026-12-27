const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const bag=t=>key(t,0,0,17,1,77,1,92,0)
const zip=t=>key(t,15,0,32,1,73,1,82,0)
const snooze=t=>key(t,33,0,43,1,64,1,71,0)
function hood({t,group},draw){let u=bag(t);if(u)group(600,1245,0,u,draw)}
run(__dirname,{name:'Zip Up and Snooze',n:96,shots:[19,33,56,72],
pose(t){let u=zip(t),s=snooze(t);return{dip:32*u+14*s*cos(t*.4),nod:-.04*u+.2*s,lean:-.032*s,hair:-.07*s,blink:t>=37&&t<=67,mouth:t>46&&t<60?8:t>=68&&t<76?'smile':0,blush:u*.56}},
clip({c,t}){
let w=460-163*bag(t)
c.beginPath();c.moveTo(19,-160);c.lineTo(1181,-160);c.lineTo(1181,600);c.lineTo(600+w,600);c.lineTo(600+w-62,1250);c.lineTo(600-w+62,1250);c.lineTo(600-w,600);c.lineTo(19,600);c.closePath();c.clip()
},
behind(e){let {shape,line,dot,ink,ice}=e
hood(e,()=>{
shape('M-395 -876 Q-450 -1326 0 -1326 Q450 -1326 395 -876 L288 -182 H-288Z','#357c89',ink,11)
dot(0,-882,352,'#ffeed6',ink,8,394)
})},
front(e){let {t,group,line,dot,ink,ice,cream,gold,shape,fade,star}=e
let h=zip(t)
hood(e,()=>{
for(let i of [-1,1])group(0,0,0,i,()=>{
let x=230*(1-h),y=-230-380*h
shape('M0 0 Q252 23 284 -128 L393 -862 Q328 -687 '+x+' '+y+' L0 '+(y+50)+'Z','#4d9ba7',ink,8)
for(let j=0;j<4;j++){
let k=j/4
line('M'+(34+x*k)+' '+(-79+(y+134)*k)+' Q'+(210+72*k)+' '+(-45+(y+66)*k)+' '+(260+93*k)+' '+(-131-552*k),'#387582',8)}
line('M388 -854 Q328 -687 '+x+' '+y,cream,30)
},1)
line('M0 -36V'+(-180-413*h),ink,25)
line('M0 -36V'+(-180-413*h),gold,12)
group(0,-180-413*h,0,1,()=>{dot(0,0,27,gold,ink,6);line('M0 0V47',ink,13);star(0,59,36,gold)})
})
for(let j=0;j<3;j++){
let f=(t-36-8*j)/25;if(f<=0||f>=1)continue
fade(sin(f*PI),()=>group(967+140*f,272-295*f,-.14,.5+f,()=>line('M-33 -32H29L-31 32H36',ice,16)))
}
}})
