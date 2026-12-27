const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const windowUp=t=>key(t,1,0,13,1,81,1,95,0)
const open=t=>key(t,12,0,33,1,71,1,86,0)
run(__dirname,{name:'Aurora at the Window',n:100,shots:[14,27,47,69],
pose(t){let u=open(t),s=sin(.097*t)*u;return{zoom:1-.1*u,x:126*s,lean:.06*s,nod:-.12*u+.043*s,hair:-.048*s,dip:u*33,blink:t>58&&t<69,mouth:t>30&&t<41?13:t>42&&t<78?'smile':0,blush:.59*u}},
behind({t,group,shape,line,ink,cream,ice,gold,star,dot,fade,c}){
let a=windowUp(t),u=open(t);if(!a)return
fade(a,()=>group(600,0,0,1,()=>{
shape('M-662 -198H662V1013H-662Z','#142344','#74493b',24)
for(let i=0;i<54;i++)star(605*sin(i*3.7),289+436*sin(i*8.92),5+11*Math.abs(sin(t*.09+i)),i%3?ice:cream)
c.save();c.beginPath();c.rect(-645,-185,1290,1162);c.clip()
for(let j=0;j<2;j++){
for(let i=-62;i<=62;i++){
let y=143+101*j+111*cos(i*.073+t*.094)+98*sin(i*.11-t*.053+j)
let g=c.createLinearGradient(0,y-200,0,y+170)
g.addColorStop(0,'#537df100');g.addColorStop(.74,j?'#b18af094':'#56ffcdca');g.addColorStop(1,'#82bfff00')
c.fillStyle=g;c.fillRect(i*10,y-200,10,370)
}}
c.restore()
shape('M-647 783L-347 483L-189 633L72 291L426 666L648 456V993H-647Z','#466487')
shape('M-647 848L-410 619L-119 921L356 492L647 812V995H-647Z','#708db7')
shape('M217 617L356 492L489 638L371 586L336 629L304 579Z',cream)
for(let i of [-1,1])group(0,0,0,i,()=>{
let x=594*u

line('M-640 991H641','#cd8862',43)
group(649,0,0,-(650-x)/650,()=>{
shape('M0 -189H650V962Q549 1045 438 962Q321 1045 210 962Q92 1045 0 962Z','#903954',ink,10)
for(let k=0;k<3;k++)line('M'+(107+k*214)+' -177V961','#b94b67',53)
line('M12 892H638',gold,17)
},1)
},1)
}))
}})
