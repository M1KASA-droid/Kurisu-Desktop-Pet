const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const lift=t=>key(t,0,0,15,1,63,1,76,0)
const brush=t=>key(t,14,0,21,1,53,1,61,0)*sin(t*1.25)
run(__dirname,{name:'Morning Routine',n:83,shots:[11,28,44,65],
pose(t){let u=lift(t);return {arm:{u,x:147+57*u+32*brush(t),y:-87-229*u},nod:.042*u*sin(t*.19),lean:.009*brush(t),dip:10*u,hair:.022*lift(t-5),blink:t>26&&t<49,mouth:u>.7?10:0,blush:.34*u}},
hand({t,p,group,line,shape,ink,dot,cream,ice}){
let {u,x,y}=p.arm;if(!u)return
group(x,y,.035*sin(t*.4),smooth(2*u),()=>{
shape('M-51 26 L-23 -22 L52 -23 Q85 63 4 149 Q-28 175 -64 135Z','#d6a580',ink,6)
line('M-197 -82 L73 -9',ink,30);line('M-197 -82 L73 -9',ice,19)
for(let j=0;j<6;j++)line('M'+(-190+j*10)+' '+(-83+j*2.7)+' l6 -21',cream,9)
shape('M-41 4 Q-71 -53 -26 -62 Q-7 -78 15 -60 Q55 -57 44 -18 L33 5Z','#ffe2d0',ink,6)
line('M-21 -55 L-22 -34 M8 -57 L7 -32','#bf7e67',4)
shape('M-49 -4 Q-9 -17 47 -3 L52 33 L-50 35Z',cream,ink,7)
line('M-42 17 H45','#545065',7)
})
let s=key(t,14,0,30,1,60,.95,69,0)
if(!s)return
for(let j=0;j<9;j++)dot(20+44*cos(2.4*j),-388+16*sin(2.4*j),s*(16+4*sin(t*.56+j)),'#fafbfe','#acceeb',3)
for(let i=0;i<5;i++){let f=clamp((t-19-6*i)/18);if(f>0&&f<1)dot(-85-174*f,-397-118*f,18*sin(PI*f),'#dcfeff9a',cream,4)}
}})
