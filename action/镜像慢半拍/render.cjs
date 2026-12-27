const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const open=t=>key(t,0,0,13,1,72,1,86,0)
const nod=t=>key(t,11,0,21,.133,34,-.083,45,.11,53,-.059,68,0)
let history=[]
run(__dirname,{name:'Delayed Reflection',n:94,shots:[16,31,49,66],
pose(t){let f=open(t),q=nod(t)
return {x:-302*f,zoom:1-.21*f,lean:q*.52,nod:q,hair:-.48*nod(t-3),step:300*q,dip:24*Math.abs(q),blink:t>24&&t<30||t>45&&t<50,mouth:t>44&&t<63?'pout':0,blush:.41*open(t)}},
post({t,c,createCanvas,stage,group,shape,cream,ink,gold,line,star,fade}){
let f=open(t),a=createCanvas(stage.width,stage.height),k=a.getContext('2d')
k.drawImage(stage,0,0)
history.push(a);if(history.length>9)history.shift()
if(!f)return
group(361,446,0,f,()=>{
shape('M-102 -7 V-307 C-102 -458 101 -458 101 -307 V-7Z','#b3dbed',ink,12)
line('M-102 -7 V-307 C-102 -458 101 -458 101 -307 V-7Z',gold,6)
c.save();c.beginPath();c.rect(-96,-393,192,380);c.clip()
c.scale(-1,1)
fade(.83,()=>c.drawImage(history[0],-153,-410,402,402));c.restore()
line('M-88 -257 L-45 -308 M-88 -228 L-57 -265 M48 -52 L86 -96','#fffc',5)
line('M-109 0 H109',ink,12);line('M-108 0 H108',gold,6)
})
star(443,123,key(t,53,0,60,16,68,0),cream)
}})
