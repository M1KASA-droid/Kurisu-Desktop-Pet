const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const easel=t=>key(t,0,0,14,1,79,1,96,0)
const draw=t=>key(t,15,0,58,1)
const brush=t=>key(t,9,0,19,1,58,1,67,0)
const cat=[[0,-81],[-82,-146],[-88,-43],[-115,20],[-101,78],[-43,112],[31,115],[105,73],[119,11],[92,-47],[86,-144],[0,-81]]
run(__dirname,{name:'Cat Sketch',n:99,shots:[17,32,54,73],
pose(t){let u=easel(t),w=brush(t);return{x:-196*u+108*w,lean:.08*w,nod:.066*u+.04*w*cos(t*.26),dip:32*w,hair:-.056*w,blink:t>61&&t<67,mouth:t>60&&t<79?'smile':0,blush:.48*draw(t)*u}},
front({t,p,group,shape,dot,line,ink,cream,gold,rose,star,fade}){
let u=easel(t),w=brush(t),q=draw(t)*11;if(!u)return
let k=Math.min(Math.floor(q),10),f=q-k
let x=cat[k][0]*(1-f)+cat[k+1][0]*f,y=cat[k][1]*(1-f)+cat[k+1][1]*f
group(984,1234,0,u,()=>{
for(let i of [-1,1])line('M0 -706 L'+(i*217)+' 0','#936043',39)
shape('M-229 -639H229V-181H-229Z','#fff1cb',ink,9)
line('M-256 -164H256','#926044',34)
group(0,-401,0,1,()=>{
let path='M0 -81'
for(let j=1;j<=k;j++)path+='L'+cat[j].join(' ')
line(path+'L'+x+' '+y,'#90513e',13)
if(q>=11)fade(key(t,58,0,62,1),()=>{
for(let i of [-1,1]){
dot(45*i,6,11,ink,null,0,16)
dot(69*i,35,22,rose,null,0,10)
line('M'+(88*i)+' 28l'+(71*i)+' -16 M'+(88*i)+' 42l'+(72*i)+' 15',ink,7)}
line('M-22 41Q-12 61 0 39Q12 62 22 41',ink,7)
})
})
})
fade(w,()=>{
let X=984+x-188,Y=833+y+49
let s='M'+(p.x+750)+' 813 Q'+(p.x+779)+' 905 '+X+' '+Y
line(s,ink,92);line(s,'#d4a783',80)
group(X,Y,-.256,1,()=>{
line('M-42 0H149',ink,28);line('M-42 0H149',gold,17)
shape('M141 -21 Q185 -27 196 0 Q165 32 141 21Z','#90513e',ink,5)
dot(0,0,39,'#ffdeca',ink,6,34)
})
})
}})
