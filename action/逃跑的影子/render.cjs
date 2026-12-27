const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const shift=t=>key(t,1,0,14,1,59,1,78,0)
const bounce=t=>4*clamp((t-22)/21)*(1-clamp((t-22)/21))
run(__dirname,{name:'Runaway Shadow',n:87,shots:[12,32,54,68],
pose(t){let v=shift(t);return {zoom:1-.27*v,x:335*v,nod:-.11*v+.076*bounce(t),lean:-.061*v,hair:.07*shift(t-3),dip:22*v,blink:t>=38&&t<42||t>=61&&t<64,mouth:t>21&&t<39?14:t>46&&t<66?'pout':0}},
post({t,c,stage,ratio,createCanvas,group,fade,cream,rose,star,ink,line}){
let s=shift(t);if(!s)return
let a=createCanvas(stage.width,stage.height),q=a.getContext('2d');let pixels=c.getImageData(0,0,a.width,a.height)
for(let j=435*ratio*a.width*4+3;j<pixels.data.length;j+=4)if(pixels.data[j]<70)pixels.data[j]=0
q.putImageData(pixels,0,0)
q.scale(ratio,ratio)
q.globalCompositeOperation='source-in';q.fillStyle='#443a5b';q.fillRect(0,0,480,480)
let f=bounce(t),v=clamp((t-44)/17)
let x=240-111*s,y=460-94*f
c.save();c.globalCompositeOperation='destination-over'
fade(s,()=>group(x,y,.16*sin(t*.29)*s,-1,()=>{
q.globalCompositeOperation='source-over'
q.fillStyle='#fff2cc'
if(s>.75)for(let i of [-1,1]){q.beginPath();q.ellipse(307+i*24,273,6,8,0,0,6.29);q.fill()}
q.strokeStyle='#fff2cc';q.lineWidth=3;q.beginPath();q.arc(307,283,10,0,Math.PI);if(s>.75)q.stroke()
c.drawImage(a,-(240+.32*335*s*(1-.27*s)),-460,480,480)
},1-.075*sin(PI*v)))
c.restore()
for(let i=0;i<3;i++)star(66+i*48,78-17*(i%2),key(t-i,42,0,48,11,56,0),rose)
}})
