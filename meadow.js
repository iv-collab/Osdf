import * as T from 'three'
import {rand} from './world.js'

// Measure to the near edge of a 24 m patch. A wide strategy view can see
// the whole board, so also take the projected size of its stalks into account.
export function coverDetail(x,z,focus,half,fast){
 const eye=focus.pano?.position||focus
 const distance=Math.hypot(x-eye.x,z-eye.z)-17
 const radius=fast?30:42
 const zoom=focus.pano?0:half
 const p=Math.min(1,Math.max(0,Math.max(distance,zoom)-radius*.55)/(radius*.85))
 return 1-p*p*(3-2*p)
}

// Pack only the parts of the map where streets meet into a four-town
// atlas. A 60 m town receives 512 samples even on the 1,440 m map.
export function paving(map){
 const N=1024,step=512/60,data=new Uint8Array(N*N*2)
 const texture=new T.DataTexture(data,N,N,T.RGFormat)
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 texture.generateMipmaps=true;texture.needsUpdate=true
 const bases=Array.from({length:4},(_,i)=>{
   const b=map.bases[i]
   return new T.Vector4(b?.x??-200,b?.z??-200,i%2*.5+.25,Math.floor(i/2)*.5+.25)
 })
 function paint(x,z,u,v,width){
   const dx=u-x,dz=v-z,ss=dx*dx+dz*dz||1,along=Math.abs(dz)>Math.abs(dx)
   for(let i=0;i<map.bases.length;i++){
     const home=bases[i],cx=home.x-30,cz=home.y-30
     const lo=Math.max(0,Math.floor((Math.min(x,u)-width-cx)*step))
     const hi=Math.min(512,Math.ceil((Math.max(x,u)+width-cx)*step))
     const top=Math.max(0,Math.floor((Math.min(z,v)-width-cz)*step))
     const bottom=Math.min(512,Math.ceil((Math.max(z,v)+width-cz)*step))
     if(hi<=lo||bottom<=top)continue
     const start=(i%2+Math.floor(i/2)*N)*512
     for(let j=top;j<bottom;j++)for(let k=lo;k<hi;k++){
       const px=(k+.5)/step+cx-x,pz=(j+.5)/step+cz-z
       const f=Math.max(0,Math.min(1,(px*dx+pz*dz)/ss))
       const edge=1-Math.hypot(px-f*dx,pz-f*dz)/width
       const at=2*(start+j*N+k)
       if(edge*255>data[at]){data[at]=Math.round(edge*255);data[at+1]=along?255:0}
     }
     texture.needsUpdate=true
   }
 }
 // Use the same high-resolution distance field for the grass cut line.
 // One texel on the strategic 10× map spans almost a metre.
 function value(x,z){
   for(const base of bases){
     const u=x-base.x,v=z-base.y
     if(Math.abs(u)>=29||Math.abs(v)>=29)continue
     const ix=Math.floor(u*step+base.z*N),iz=Math.floor(v*step+base.w*N)
     return data[2*(iz*N+ix)]/255
   }
   return 0
 }
 return {bases,texture,paint,value}
}

// A seamless relief tile made from overlapping stems, cut tips, clover and
// spent seed heads. Blend in world space at two scales and orientations.
export function turf(){
 const c=document.createElement('canvas'),N=512,g=c.getContext('2d'),R=rand(160437)
 c.width=c.height=N
 g.fillStyle='#748572';g.fillRect(0,0,N,N)
 for(let i=0;i<4400;i++){
   const x=N*R(),y=N*R(),a=R()*6.28,clover=i%21===0
   const dir=a*.3+Math.sin(y*.061)+Math.sin(x*.044)
   for(let j=0;j<5;j++){
     const u=clover?j*1.257+dir:dir+1.6*R()-.8,d=clover?2+R()*3:3+R()**2*14
     const dx=d*Math.cos(u),dy=d*Math.sin(u),w=(clover?3.5:1.04)+R()*1.23
     const px=-dy*w/d,py=dx*w/d,v=R()
     const shade=clover?'#c5ec8e':v<.3?'#344337':v<.7?'#9bb28e':v<.94?'#d7e5b3':'#fbe289'
     for(let ox=x>490?-N:0;ox<=(x<22?N:0);ox+=N)for(let oy=y>490?-N:0;oy<=(y<22?N:0);oy+=N){
       const X=x+ox,Y=y+oy
       g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+dx*.5+px,Y+dy*.5+py,X+dx,Y+dy)
       g.quadraticCurveTo(X+dx*.64-px*.55,Y+dy*.64-py*.55,X,Y)
       g.fillStyle=shade;g.fill()
     }
   }
 }
 // Use the spare alpha channel for leaf litter, sampled with the lawn in
 // the terrain shader. Preserve enough alpha for clean unpremultiplied RGB.
 // Draw across the tile boundaries too, including at the four corners.
 g.save()
 g.globalCompositeOperation='destination-out'
 for(let i=0;i<580;i++){
   const x=N*R(),y=N*R(),angle=R()*Math.PI*2
   const length=4+R()*7,width=length*(.32+.25*R())
   for(let ox=x>N-14?-N:0;ox<=(x<14?N:0);ox+=N)for(let oy=y>N-14?-N:0;oy<=(y<14?N:0);oy+=N){
     g.save();g.translate(x+ox,y+oy);g.rotate(angle);g.scale(length,width)
     g.beginPath();g.moveTo(-.91,0);g.quadraticCurveTo(-.67,-1.34,.12,-.84)
     g.lineTo(1,.06);g.lineTo(.11,.88);g.quadraticCurveTo(-.66,1.04,-.91,0)
     g.fillStyle='rgba(0,0,0,.39)';g.fill()
     g.beginPath();g.moveTo(-1.23,0);g.lineTo(.76,.03);g.lineTo(-.41,.63)
     g.lineWidth=.16;g.strokeStyle='rgba(0,0,0,.45)';g.stroke()
     g.restore()
   }
 }
 g.restore()
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=2
 return tex
}

// Fallen leaves and moss bridge the hard change from sunlit grass to the
// canopy's contact shadow. uSplat.g tracks live trees, including felling.
export const forestFloor=/* glsl */`
     float shelter=smoothstep(.04,.57,tracks.g+.13*(small.g-.5));
     float fringe=smoothstep(.02,.2,tracks.r)*(1.-path);
     float cover=(1.-coast)*(1.-path)*(1.-snow)*(1.-uSand);
     float humus=cover*min(1.,shelter+.35*fringe);
     vec3 moss=mix(vec3(.073,.104,.037),vec3(.243,.199,.067),small.b);
     ground=mix(ground,moss*(.81+.42*grit.b),humus*(.26+.26*uFall));
     float litter=max(1.-grassInk.a,(1.-stray.a)*.77);
     float drift=humus*(.25+.75*uFall)+cover*uFall*.48*smoothstep(.59,.84,small.g);
     vec3 leaves=mix(vec3(.391,.103,.026),vec3(.829,.438,.073),small.a);
     leaves=mix(leaves,vec3(.976,.544,.654),uPetal*(1.-uFall));
     leaves*=.81+.85*(litter-.23)+.59*(grit.r-.5);
     ground=mix(ground,leaves,smoothstep(.079,.41,litter)*min(.88,drift));
`

export const setts=/* glsl */`
     // Match the long edges of the setts to the street. Surround the
     // staggered courses with pale edging stones and a sunken drain.
     vec2 local=vec2(0.),hub=vec2(0.);
     float inTown=0.;
     for(int site=0;site<4;site++){
       vec2 diff=p-uBases[site].xy;
       float weight=1.-smoothstep(27.,29.,max(abs(diff.x),abs(diff.y)));
       if(weight>0.){local=diff;hub=uBases[site].zw;inTown=weight;}
     }
     vec2 trace=texture2D(uPaving,(local+.033*(fine.gb-.5))/120.+hub).rg;
     float lane=mix(tracks.b,trace.r,inTown);
     float blur=max(.009,.58*fwidth(lane));
     float trim=smoothstep(.115-blur,.115+blur,lane)-smoothstep(.235-blur,.235+blur,lane);
     float gutter=smoothstep(.235-blur,.235+blur,lane)-smoothstep(.32-blur,.32+blur,lane);
     float turn=step(.51,trace.g*inTown);
     vec2 block=mix(p,p.yx,turn);
     vec2 q=block*vec2(1.82,3.15)+(fine.gb-.5)*.064+(small.ar-.5)*.13;
     vec2 footprint=fwidth(p)*3.2;
     if(lane>.09){
       q.x+=.5*mod(floor(q.y),2.);
       vec2 id=floor(q),uv=fract(q)-.5;
       vec3 salt=fract(id.xyx*vec3(.1031,.103,.0973));
       salt+=dot(salt,salt.yzx+33.33);
       float hue=fract((salt.x+salt.y)*salt.z);
       vec2 edge=abs(uv)+.066*abs(uv.yx);
       float d=.516-max(edge.x,edge.y)-.23*max(0.,edge.x+edge.y-.82);
       float aa=max(.018,.39*max(footprint.x,footprint.y));
       float fade=1.-smoothstep(.22,.62,aa);
       float joint=smoothstep(.052-aa,.052+aa,d);
       float cap=1.-smoothstep(.035,.14+aa,d);
       float bevel=-dot(uv,mix(vec2(.73,.26),vec2(.26,.73),turn))*cap;
       vec3 sett=mix(vec3(.224,.211,.183),vec3(.56,.46,.325),.5+(hue-.5)*fade);
       sett*=1.+((joint-.84)*.79+bevel+.13*(uv.x+uv.y))*fade;
       sett*=1.+.3*trim-.42*gutter+.38*(grit.b-.5)+.19*(fine.a-.5);
       sett=mix(sett,vec3(.065,.098,.032),.51*(1.-joint)*smoothstep(.38,.83,small.g));
       sett*=1.-.24*uRain;
       ground=mix(ground,sett,smoothstep(.09,.15,lane)*smoothstep(.32,.85,vCoast.x));
       ground*=1.-.17*(1.-smoothstep(.09,.145,lane));
     }
`

// These three cutouts fit around the existing stone and bark UV islands.
// White at (.61,.61) remains reserved for untextured mesh colours.
export function meadowAtlas(g,R){
 const tau=2*Math.PI
 g.save()
 g.beginPath();g.rect(519,745,496,274);g.clip()
 for(let n=0;n<39;n++){
   const height=72+R()**2*186,reach=(R()-.5)*201
   const x=665+R()*174,y=1016,w=3+R()*6
   const x1=x+reach,y1=y-height
   const mid=x+reach*.17,y2=y-.85*height
   const light=63+R()*114
   const tint=t=>'rgb('+[t+6,t,t*.78].join(',')+')'
   const ramp=g.createLinearGradient(x,y,x1,y1)
   ramp.addColorStop(0,tint(light*.54));ramp.addColorStop(.68,tint(light+.11*height));ramp.addColorStop(1,tint(light*1.12+28))
   g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(mid-w,y2,x1,y1)
   g.quadraticCurveTo(mid+w,y2,x+w,y);g.fillStyle=ramp;g.fill()
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mid,y2,x1,y1)
   g.strokeStyle=tint(light+70);g.lineWidth=1+R()*2;g.stroke()
 }
 for(let i=0;i<5;i++){
   const x=731+R()*58,lean=R()*200-84,h=180+R()*38
   g.beginPath();g.moveTo(x,1016);g.lineTo(x+lean,1016-h)
   g.lineWidth=3.1;g.strokeStyle='#c2b974';g.stroke()
   for(let j=0;j<13;j++){
     const px=x+lean*(1+j*.016),py=1016-h-j*3.1
     g.beginPath();g.ellipse(px+2*(j%2?1:-1),py,3.8,7.4,(j%2?1:-1)*.52,0,tau)
     g.fillStyle=j%3?'#ffeea8':'#d7c473';g.fill()
   }
 }
 g.restore()
 g.clearRect(514,514,96,206)
 // Clover stems with paired folded leaves.
 g.beginPath();g.moveTo(560,708);g.quadraticCurveTo(544,648,560,608)
 g.strokeStyle='#abae8c';g.lineWidth=6;g.stroke()
 for(let i=0;i<7;i++){
   const x=553,y=700-i*10,s=i%2?1:-1
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*30,y-4,x+s*36,y-25)
   g.quadraticCurveTo(x+s*11,y-26,x,y)
   g.fillStyle=i%2?'#c4cfa4':'#e2efbb';g.fill()
 }
 // Pale petals with a dark throat and golden pollen, tinted per instance.
 g.save();g.translate(560,559)
 for(let i=0;i<7;i++){
   g.rotate(tau/7)
   g.beginPath();g.ellipse(20,0,20,10,.08,0,tau)
   g.fillStyle=i%2?'#fefaff':'#e3dbdd';g.fill()
   g.beginPath();g.moveTo(9,0);g.lineTo(27,-1);g.strokeStyle='#c9a9ab';g.lineWidth=1.6;g.stroke()
 }
 g.beginPath();g.arc(0,0,13,0,tau);g.fillStyle='#77461f';g.fill()
 g.beginPath();g.arc(-2,-2,10,0,tau);g.fillStyle='#ffb622';g.fill()
 for(let i=0;i<19;i++){g.fillStyle='#ffe993';g.fillRect(R()*14-8,R()*14-8,2,2)}
 g.restore()
}

// Full-height 1 m cutouts. Keep colour in the flowers themselves so pale
// petals and golden centres survive both strong sunlight and deep shade.
export function vergeAtlas(g,R){
 const tau=Math.PI*2
 function stroke(x,y,cx,cy,dx,dy,w,col){
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,dx,dy)
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function blade(x,y,dx,dy,roll,width,face,back){
   const inv=width/Math.hypot(dx,dy),nx=-dy*inv,nz=dx*inv
   const mx=x+.52*dx+nx*roll,my=y+.52*dy+nz*roll
   function side(offset,col){
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx+offset*nx,my+offset*nz,x+dx,y+dy)
     g.quadraticCurveTo(mx,my,x,y);g.fillStyle=col;g.fill()
   }
   side(-1,face);side(1,back)
 }
 function frame(i){
   g.save();g.translate(i*512,1024);g.beginPath();g.rect(6,6,500,500);g.clip()
 }
 // Bracken. A serrated pinnule has two differently lit halves and a rib.
 frame(0)
 stroke(256,504,242,300,256,14,9,'#b3b882')
 for(let j=0;j<21;j++){
   const t=(j+.37)/21,y=456-t*413,k=252-7*Math.sin(t*3)
   const w=Math.sin(.71+t*2.39)**.63*(203+R()*28)
   for(let s of [-1,1]){
     const dx=w*s*(.9+.11*R()),dy=-27-R()*25-t*21
     stroke(k,y,k+dx*.5,y+dy*.25,k+dx,y+dy,3,'#c9cd9c')
     for(let i=0;i<15;i++){
       const q=i/15,px=k+q*dx,py=y+dy*q*(q*.52+.48)
       const length=(9+R()*14)*(1.08-q*.56)
       for(let sign of [-1,1])blade(px,py,s*length*1.42,length*sign-dy*-.09,.4,10-q*4,
         sign>0?'#889553':'#b2c081',i%3?'#e1e696':'#b8bd73')
     }
   }
 }
 blade(256,53,3,-46,.18,18,'#d7e299','#a6b377')
 g.restore()
 // Grass in shoulder-high and short fan shapes. Leave spaces between
 // the fine stems to reveal the shadows and the shorter crop beneath.
 frame(1)
 for(let j=0;j<109;j++){
   const h=93+R()**2*342,x=96+R()*305,lean=(x-256)*.38+R()*111-53
   const a=R(),v=a*64+96
   const grey=l=>'rgb('+[l,l,Math.round(l*.84)].join(',')+')'
   blade(x,505,lean,-h,-lean*.079,4+R()*13,grey(v),grey(v+72))
   if(j%7===0){
     stroke(x,505,x+lean*.18,505-h*.56,x+lean,505-h,2.1,'#eee4c5')
     for(let i=0;i<12;i++){
       let dx=lean/h*i*4.2
       blade(x+lean+dx,508-h-i*4,(i%2?7:-7)+lean*.04,-13,0,6,'#efca87','#ffefc2')
     }
   }
 }
 g.restore()
 function floret(x,y,r,shade,parts){
  g.save();g.translate(x,y);g.rotate(R()*tau);g.scale(r,r)
  for(let i=0;i<parts;i++){
    g.rotate(tau/parts)
    g.beginPath();g.ellipse(.5,0,.52,parts===5?.335:.203,.1,0,tau)
    g.fillStyle=shade[i%shade.length];g.fill()
  }
  g.beginPath();g.arc(0,0,.39,0,tau);g.fillStyle='#be6710';g.fill()
  g.beginPath();g.arc(-.04,-.05,.29,0,tau);g.fillStyle='#ffde68';g.fill()
  g.restore()
 }
 // Wild carrot umbels and blue forest foxgloves. Use several individual
 // stalks per island to retain the hollow spaces between inflorescences.
 for(const fox of [false,true]){
   frame(fox?3:2)
   for(let j=0;j<(fox?8:6);j++){
     const x=58+(j+R())*(fox?47:63),h=236+R()*139,bx=256+(x-256)*.39
     const y=504-h,cx=(x+bx)*.5+R()*63-30
     stroke(bx,505,cx,y+h*.54,x,y,fox?4.8:3.7,'#8e9e40')
     for(let i=0;i<9;i++){
       let t=R()*.61,s=i%2?1:-1
       const px=bx*(1-t)**2+2*t*(1-t)*cx+x*t*t
       blade(px,505-h*t,(38+R()*54)*s,-R()*61-12,s*1.56,fox?18:12,'#405621','#7d9a41')
     }
     if(fox){
       const lean=R()*26-13
       stroke(x,y,x+lean*.55,y-44,x+lean,y-109,3,'#97a765')
       for(let i=0;i<15;i++){
         const t=i/15,s=i%2?-1:1,px=x+lean*t+(15-t*8)*s,py=y-t*111
         g.beginPath();g.ellipse(px,py,12-t*5,21-t*10,-s*1.08,0,tau)
         g.fillStyle=i%3?'#7a55d4':'#4a379f';g.fill()
         g.beginPath();g.ellipse(px+6*s,py-4,9-t*6,16-t*9,-s*1.08,0,tau)
         g.fillStyle=i%3?'#b18fff':'#9a70e4';g.fill()
         g.fillStyle='#ecc1ff';g.fillRect(px+8*s,py-4,5,4)
       }
     }else{
       for(let i=0;i<8;i++){
         const dx=R()*90-45,dy=35+R()*29+18*Math.cos(dx*.051)
         stroke(x,y,x+dx*.35,y-dy*.54,x+dx,y-dy,2,'#b7b975')
         for(let l=0;l<5;l++)floret(x+dx+R()*29-14,y-dy+R()*20-10,6+R()*8,['#fcffef','#ece3d9','#ffffff'],5)
       }
     }
   }
   g.restore()
 }
}
