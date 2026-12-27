const {createCanvas,loadImage,Path2D}=require('../../tools/motion/node_modules/@napi-rs/canvas')
const fs=require('fs'),path=require('path'),z=require('zlib')
const S=960,R=S*2,W=1254,PI=Math.PI,{sin,cos}=Math
const clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
function key(t,...v){for(let i=2;i<v.length;i+=2)if(t<=v[i])return v[i-1]+(v[i+1]-v[i-1])*smooth((t-v[i-2])/(v[i]-v[i-2]));return v.at(-1)}
const ink='#392028',cream='#fff5dc',gold='#ffca57',rose='#fb6777',ice='#6df5ff'
let c
function group(x,y,r,s,fn,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore()}
function shape(d,f,b,w=5){let a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(a)}}
function dot(x,y,r,f,b,w=5,h=r){if(r<=0||h<=0)return;c.beginPath();c.ellipse(x,y,r,h,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
function star(x,y,r,col=gold,a=0){if(r<1)return;group(x,y,a,r/40,()=>shape('M0 -51 Q6 -7 38 0 Q6 6 0 51 Q-6 6 -38 0 Q-6 -7 0 -51',col,cream,4))}
function line(d,b=ink,w=6){shape(d,null,b,w)}
function fade(a,fn){c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
function num(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(t,...args){let a=Buffer.concat([Buffer.from(t),...args]);return Buffer.concat([num(a.length-4),a,num(z.crc32(a))])}
const head='M210 0 H990 V422 Q945 486 874 472 Q868 512 831 521 Q794 645 755 710 L701 814 Q694 746 731 642 L756 548 Q701 579 624 588 Q510 605 465 562 Q424 594 355 582 L264 550 Z'
const body='M599 574 L671 573 L675 601 L703 620 Q726 627 733 665 L755 690 Q785 699 777 724 L781 745 Q802 761 782 796 Q806 852 746 886 L743 898 L751 952 L682 958 L495 957 L446 949 L454 903 L445 881 Q414 845 464 775 Q463 750 482 738 L489 721 Q472 702 502 682 L511 649 L526 656 L540 630 L583 613 Z'
const left='M496 940 L595 946 L583 1124 L601 1254 H480 L509 1126 Z'
const right='M600 946 L699 940 L688 1127 L710 1254 H602 L614 1125 Z'
async function run(dir,spec){
 const src=await loadImage(process.argv[2]||path.join(__dirname,'../../picture/amadeus-default.png'))
 if(src.width!==W||src.height!==W)throw Error('Unexpected pet dimensions')
 function layer(d,paint){let a=createCanvas(W,W);c=a.getContext('2d');c.lineCap=c.lineJoin='round';if(d)c.clip(new Path2D(d));c.drawImage(src,0,0);if(paint)paint();return a}
 const back=layer('M200 360 H1040 V1065 H698 L686 925 H506 L500 1065 H200 Z',()=>{
 c.clearRect(0,0,W,358);c.clearRect(0,1053,W,201);c.clearRect(505,1010,181,50)
 shape('M456 416 H894 L899 667 L823 844 L696 1008 L487 1008 L413 824 Q415 759 478 705 L486 659 L527 637 L577 607 L485 575 L456 531 Z','#562827')
 shape('M897 406 L789 489 Q729 789 792 850 Q851 796 897 406','#943e34')
 // Restore the source shading and linework behind the ear through to the tips.
 c.save()
 c.clip(new Path2D('M886 382 H1035 V1004 H820 L805 788 Q773 627 831 513 Z'))
 c.drawImage(src,0,0)
 c.restore()
 })
 // Keep the original silhouette through both ears. Bend only the lower hair,
 // in head coordinates, with zero slope at the seam.
 const strand=createCanvas(W,W),scx=strand.getContext('2d')
 const rawHair=back.getContext('2d').getImageData(0,0,W,W).data
 const bent=scx.createImageData(W,W),pixels=bent.data
 pixels.set(rawHair.subarray(0,590*W*4))
 function drawHair(nod,hair,fly){
   pixels.fill(0,590*W*4)
   for(let j=590;j<W;j++){
     const d=j+.5-590,f=smooth(d/270)
     const angle=(hair-nod)*f,co=cos(angle),si=sin(angle)
     const row=590+d*(1+fly*f)
     for(let i=0;i<W;i++){
       const dx=i+.5-611
       const u=610.5+dx*co+(row-590)*si,v=589.5+(row-590)*co-dx*si
       if(u<0||v<0||u>=W-1||v>=W-1)continue
       const x=Math.floor(u),y=Math.floor(v),a=u-x,b=v-y
       const p=(y*W+x)*4,q=p+W*4,o=(j*W+i)*4
       const A=(1-a)*(1-b)*rawHair[p+3],B=a*(1-b)*rawHair[p+7]
       const C=(1-a)*b*rawHair[q+3],D=a*b*rawHair[q+7],alpha=A+B+C+D
       if(!alpha)continue
       pixels[o+3]=alpha
       for(let k=0;k<3;k++)pixels[o+k]=(A*rawHair[p+k]+B*rawHair[p+4+k]+C*rawHair[q+k]+D*rawHair[q+4+k])/alpha
     }
   }
   scx.putImageData(bent,0,0)
   c.drawImage(strand,-611,-589,W,W)
 }
 const torso=layer(body),legs=[layer(left),layer(right)]
 const face=layer(head),shut=layer(head,()=>{
 shape('M414 442 L528 427 L558 462 L547 517 L487 511 Q440 500 414 442 M635 430 L650 401 L776 390 Q775 489 697 486 L644 481Z','#ffe6db')
 line('M419 477 Q471 503 536 477 M655 463 Q708 476 767 435','#371d21',12)
 line('M440 482 L419 469 M749 444 L768 427',ink,6)
 })
 const stage=createCanvas(R,R),output=createCanvas(S,S),sheet=createCanvas(1920,480),sc=sheet.getContext('2d')
 const out=[Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',num(S),num(S),Buffer.from([8,6,0,0,0])),chunk('acTL',num(spec.n),num(0))]
 let seq=0,last
 for(let t=0;t<spec.n;t++){
 c=stage.getContext('2d');c.resetTransform();c.clearRect(0,0,R,R);c.lineJoin=c.lineCap='round'
 const p=spec.pose(t),{x=0,y=0,lean=0,nod=0,dip=0,hair=0,fly=0,step=0,feet=0,blink=false,zoom=1}=p
 c.save();c.scale(R/1500,R/1500);c.translate(750,1440);c.scale(zoom,zoom);c.translate(-600,-1246)
 const env={c,t,p,shape,line,dot,group,fade,star,ink,cream,gold,rose,ice,key,clamp,smooth,PI,sin,cos}
 spec.behind?.(env)
 c.save();spec.clip?.(env)
 fade(.21*clamp(1+y/370),()=>dot(602+x*.65,1240,214+y*.25,'#382738',null,0,23))
 group(600+x,1246+y,0,1,()=>{
 group(0,-302+dip*.65,lean,1,()=>group(11,-355+dip*.35,nod,1,()=>drawHair(nod,hair,fly)))
 for(let i=0;i<2;i++){
 const side=i*2-1
 group(side*51,-302+dip*.65,-side*feet,1,()=>{c.transform(1,0,-(p.anchor||0)/302,1,0,0);c.drawImage(legs[i],-600-side*51,-944)},1-(dip*.65+Math.max(0,side*step))/302)
 }
 group(0,-302+dip*.65,lean,1,()=>{
 group(0,0,0,1,()=>c.drawImage(torso,-600,-944),1-dip*.35/350)
 group(11,-355+dip*.35,nod,1,()=>{
 c.translate(-611,-589);c.drawImage(blink?shut:face,0,0)
 if(p.mouth){dot(621,550,11,'#ffe6db');group(621,548,-.09,1,()=>{
 if(p.mouth==='smile')line('M-21 -4 Q0 14 21 -4','#923a30',5)
 else if(p.mouth==='pout')line('M-13 -4 L7 0 L-11 6','#91362e',5)
 else dot(0,0,11,'#ae4745','#772f2c',4,p.mouth)})}
 if(p.blush)fade(p.blush,()=>{for(let x of [490,733]){let y=x<600?535:507;let g=c.createRadialGradient(x,y,0,x,y,54);g.addColorStop(0,'#fa5154bb');g.addColorStop(1,'#ff797900');dot(x,y,54,g)}})
 spec.expression?.(env)
 })
 if(p.arm){
 let {u,x:X,y:Y}=p.arm
 fade(smooth(u*3),()=>{
 shape('M102 -127 Q148 -158 173 -150 L178 -62 L146 -53 L144 -35 L83 -19Z','#c99b77')
 line('M101 -97 L134 -48','#734939',6)
 shape('M119 -122 Q182 -92 192 -144 Q195 -169 '+(X+45)+' '+Y+' L'+(X-44)+' '+Y+' Q87 -136 119 -122Z','#d8ad87',ink,7)
 line('M125 -140 Q159 -127 178 -155','#986950',9)
 })
 }
 spec.hand?.(env)
 })
 })
 c.restore();spec.front?.(env);c.restore()
 if(spec.post)spec.post({...env,S,stage,createCanvas})
 const oc=output.getContext('2d')
 oc.clearRect(0,0,S,S)
 oc.imageSmoothingEnabled=true
 oc.imageSmoothingQuality='high'
 oc.drawImage(stage,0,0,S,S)
 const j=spec.shots.indexOf(t);if(j>=0)sc.drawImage(output,j*480,0,480,480)
 const pixels=oc.getImageData(0,0,S,S).data
 let l=0,r=S-1,a=0,b=S-1
 if(last){l=a=S;r=b=0;const A=new Uint32Array(pixels.buffer),B=new Uint32Array(last.buffer)
 for(let i=0;i<A.length;i++)if(A[i]!==B[i]){let u=i%S,v=(i/S)|0;l=Math.min(l,u);r=Math.max(r,u);a=Math.min(a,v);b=v}
 if(l===S)l=a=0}
 const w=r-l+1,h=b-a+1,buf=Buffer.alloc((4*w+1)*h)
 for(let v=a,k=0;v<=b;v++){buf[k++]=1;for(let i=4*(v*S+l);i<4*(v*S+r+1);i++)buf[k++]=pixels[i]-(i<4*(v*S+l+1)?0:pixels[i-4])}
 last=pixels
 out.push(chunk('fcTL',num(seq++),num(w),num(h),num(l),num(a),Buffer.from([0,t?1:spec.pause||15,0,24,0,0])))
 let compressed=z.deflateSync(buf,{level:4})
 out.push(t?chunk('fdAT',num(seq++),compressed):chunk('IDAT',compressed))
 }
 fs.writeFileSync(path.join(dir,'motion.png'),Buffer.concat([...out,chunk('IEND')]));fs.writeFileSync(path.join(dir,'poses.png'),sheet.toBuffer('image/png'))
 fs.writeFileSync(path.join(dir,'preview.html'),`<!doctype html><meta charset="utf-8"><title>${spec.name}</title><style>body{background:#242333;color:#ffe5ba;font:17px system-ui;display:grid;place-content:center;justify-items:center;min-height:100vh;margin:0}img{height:auto;width:min(85vw,80vh,960px)}button{font:inherit;color:inherit;border:1px solid #958b91;border-radius:30px;background:none;padding:7px 20px;margin:12px}</style><img src="motion.png"><b>${spec.name}</b><div><button onclick="document.body.style.background=dark?'#b7aba9':'#242333';dark=!dark">Background</button><button onclick="document.images[0].style.width=big?'253px':'';big=!big">Size</button></div><script>let dark=true,big=true</script>`)
 console.log(path.basename(dir),spec.n,Math.round(fs.statSync(path.join(dir,'motion.png')).size/1024)+' KB')
}

run(__dirname,{name:'Unexpected Visitor',n:110,shots:[13,38,58,77],
pose(t){const follow=s=>key(s,1,0,15,-.096,30,.03,44,.089,59,.07,64,-.12,70,.036,84,.115,99,0)
return {lean:follow(t)*.6,nod:follow(t-2),hair:-follow(t-5),dip:key(t,29,0,44,16,60,8,65,48,72,0),blink:t>59&&t<66||t>90&&t<94,mouth:t>42&&t<60?'smile':t>62&&t<75?13:0,blush:key(t,36,0,52,.65,67,0)}},
front({t,group,shape,dot,ink,ice,cream,line,star,fade}){
 const flight=t=>[key(t,0,-72,18,218,40,632,61,632,75,1030,97,1294),key(t,0,735,12,334,21,409,32,195,43,473,59,470,65,493,76,141,85,220,98,-119)]
 for(let j=1;j<7;j++){let [x,y]=flight(t-2*j);if(t<42||t>68)fade(.65-j*.09,()=>dot(x,y,11-j,ice))}
 let [x,y]=flight(t)
 let s=key(t,0,0,9,1,37,1,45,.57,61,.57,74,1,92,.85,99,0)
 if(!s)return
 group(x,y,.3*cos(t*.21),s,()=>{
 for(let d of [-1,1])group(0,0,0,d*(.61+.38*sin(t*(t>41&&t<61?.36:1.18))),()=>{
 shape('M0 1 C-112 -182 -137 -12 -59 6 C-113 69 -11 94 0 1Z','#52d7f6','#262445',9)
 shape('M-7 -5 Q-94 -98 -71 -35 Q-61 -17 -7 -5 M-12 13 Q-68 19 -39 42Z','#5267cb')
 dot(-75,-58,10,cream);dot(-53,-39,5,cream);line('M0 -13 Q-7 -41 -25 -43',ink,4)
 },1)
 dot(0,0,8,ink,null,0,29)
 })
 for(let j=0;j<3;j++)star(x+[-97,92,117][j],y+[-74,-94,9][j],key(t-j*3,39,0,45,23,53,0),ice)
}})
