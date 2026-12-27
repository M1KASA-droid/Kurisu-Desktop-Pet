const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const ready=t=>key(t,0,0,12,1,78,1,93,0)
const twist=t=>key(t,19,0,29,.46,34,.36,45,1)
const bark=t=>key(t,48,0,53,1,59,0,64,.7,70,0)
run(__dirname,{name:'Balloon Puppy',n:96,shots:[17,32,48,64],
pose(t){let a=ready(t),r=bark(t);return{lean:.039*a-.086*r,nod:.066*a-.15*r,hair:.058*bark(t-3),dip:24*a-20*r,blink:t>=50&&t<55,mouth:t>=48&&t<56?12:t>56&&t<78?'smile':0,blush:.52*a*twist(t)}},
hand({t,group,shape,line,dot,cream,ink,ice,gold,rose,fade}){
let a=ready(t),b=twist(t),r=bark(t);if(!a)return
group(0,-89,0,a,()=>{
for(let i of [-1,1]){
let x=i*(220-143*b),y=48*b-i*31*sin(b*PI*3)
let path='M'+i*136+' -37 Q'+i*166+' 42 '+x+' '+y
line(path,ink,92);line(path,'#cf9e79',80)
}
let parts=[[-134,-94,-201,-103],[-114,-55,-109,-166],[-102,-143,-68,-193],[-78,-100,-64,-185],[-101,-58,86,-58],[-86,-46,-98,40],[-46,-43,-47,36],[63,-42,61,39],[103,-48,119,43],[111,-63,172,-135]]
group(0,-33*r,-.085*r,1,()=>{
parts.forEach(([x,y,X,Y],j)=>{
let l=-252+50*j
let u=l+(x-l)*b,v=y*b,g=l+50+(X-l-50)*b,h=Y*b
if(j===9)g+=40*r
if(j<4)h-=23*r
let p='M'+u+' '+v+' L'+g+' '+h
line(p,'#84293f',63);line(p,j%2?'#ff708b':'#f75880',52)
dot(u*.46+g*.54-6,v*.46+h*.54-11,10,'#ffcfda',null,0,6)
})
fade(b,()=>{dot(-155,-99-12*r,9,ink);dot(-227,-101-23*r,15,ink);line('M-128 -46L-69 -73',ice,17);dot(-104,-35,14,gold,ink,5)})
})
for(let i of [-1,1])dot(i*(220-143*b),48*b-i*31*sin(b*PI*3),36,'#ffdec9',ink,6,33)
fade(r,()=>{for(let j=-1;j<=1;j++)group(-285,-143,j*.5,1,()=>line('M0 0H-66',gold,13))})
})
}})
