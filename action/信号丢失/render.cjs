const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const glitch=t=>key(t,0,0,11,.19,13,0,19,.8,22,.1,26,1,40,1,44,.2,49,.75,55,0)
run(__dirname,{name:'Signal Lost',n:69,shots:[10,19,32,47],
pose(t){return {nod:-.08*glitch(t),dip:28*glitch(t),blink:t>=24&&t<45,mouth:t>16&&t<49?10:0}},
post({t,c,S,ratio,stage,createCanvas,fade,line,ice,rose,group,dot}){
 let g=glitch(t);if(!g)return
 let a=createCanvas(stage.width,stage.height),b=a.getContext('2d');b.drawImage(stage,0,0)
 c.clearRect(0,0,S,S)
 for(let y=0;y<S;){
 let r=sin((y*71+t*23)*125.31),h=6+Math.floor(20*Math.abs(r)),off=r**7*63*g
 c.globalAlpha=1-.48*g
 c.drawImage(a,0,y*ratio,stage.width,h*ratio,off,y,S,h)
 y+=h}
 c.globalAlpha=1;c.globalCompositeOperation='source-atop'
 fade(.31*g,()=>{c.fillStyle=ice;c.fillRect(0,0,S,S)})
 fade(.68*g,()=>{for(let i=0;i<480;i+=5)line('M0 '+i+' h480',i%3?'#221d3e':ice,1.6)})
 c.globalCompositeOperation='destination-over'
 for(let d of [-1,1]){
 b.globalCompositeOperation='source-in';b.fillStyle=d>0?ice:rose;b.fillRect(0,0,a.width,a.height)
 fade(.61*g,()=>c.drawImage(a,14*g*d,0,S,S))}
 c.globalCompositeOperation='source-over'
 if(t>24&&t<45)group(240,224,0,1,()=>{
 dot(0,0,73,'#131a34ef',ice,3,42)
 for(let j=0;j<3;j++)line('M'+(-15-12*j)+' '+(-3-j*10)+' q'+(15+j*12)+' '+(-13-j*6)+' '+(30+j*24)+' 0',ice,4)
 dot(0,10,5,ice);line('M-25 25 L25 -31',rose,7)})
}})
