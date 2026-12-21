import * as T from 'three'

// A batch is one moving part, so a fully rigged ship is only 2–3 draws.
const library = new Map(), V = T.Vector3, pi=Math.PI, sides=[-1,1]
const walnut=0x5c341e, oak=0xa46939, light=0xc89050, tar=0x352522, rope=0xd6ac6a,
      ivory=0xffedc4, gold=0xf5bd58, brass=0xb87732, steel=0x606572, iron=0x292934
const paint = new T.MeshPhongMaterial({vertexColors:true,shininess:13,specular:0x282320,side:T.DoubleSide})
const cube=new T.BoxGeometry(), globe=new T.SphereGeometry(1,9,6), rods={}
function model(item,team,east) {
  const name=item.n, is=q=>name.includes(q), icon=item.i
  const bins={}, colors=new Map(), mat=new T.Matrix4(), norm=new T.Matrix3(), up=new V(0,1,0)
  let set
  function part(key='base',x=0,y=0,z=0){
    set=bins[key]??={positions:[],normals:[],colors:[],indices:[],pivot:new V(x,y,z)}
  }
  part()
  function tint(c){ if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c) }
  function vert(p,n,c) {
    set.positions.push(p.x-set.pivot.x,p.y-set.pivot.y,p.z-set.pivot.z)
    set.normals.push(n.x,n.y,n.z)
    const col=tint(c), shade=.90+.11*n.y+.035*n.z
    set.colors.push(shade*col.r,shade*col.g,shade*col.b)
  }
  function shape(geo,c,x,y,z,w,h,d,q) {
    const b=set.positions.length/3, a=geo.attributes, p=new V(),n=new V()
    mat.compose(new V(x,y,z),q||new T.Quaternion(),new V(w,h,d))
    norm.getNormalMatrix(mat)
    for (let i=0;i<a.position.count;i++) {
      vert(p.fromBufferAttribute(a.position,i).applyMatrix4(mat), n.fromBufferAttribute(a.normal,i).applyMatrix3(norm).normalize(),c)
    }
    for (const i of geo.index.array)set.indices.push(b+i)
  }
  const box=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>shape(cube,c,x,y,z,w,h,d,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)))
  const ball=(c,x,y,z,w,h=w,d=w)=>shape(globe,c,x,y,z,w,h,d)
  const rod=(a,b,r,c,ratio=1,k=8)=>{
    const start=new V(...a),dir=new V(...b).sub(start),len=dir.length()
    if(!len)return
    const mid=start.addScaledVector(dir,.5),key=ratio+'_'+k
    shape(rods[key]??=new T.CylinderGeometry(ratio,1,1,k),c,mid.x,mid.y,mid.z,r,len,r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function beam(a,b,w,c,h=w){
    let start=new V(...a),dir=new V(...b).sub(start),len=dir.length(),mid=start.addScaledVector(dir,.5)
    shape(cube,c,mid.x,mid.y,mid.z,w,len,h,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function face(c,a,b,d,e) {
    const pts=[a,b,d,e].filter(Boolean).map(p=>new V(...p)), i=set.positions.length/3
    const n=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize()
    for(const p of pts)vert(p,n,c)
    set.indices.push(i,i+1,i+2)
    if(e)set.indices.push(i,i+2,i+3)
  }
  function banner(x,y,z,size,base=y-size) {
    rod([x,base,z],[x,y+.08,z],.034,walnut)
    if(y-base>size+.1){
      rod([x,base,z],[x,base+.24,z],.058,brass)
      rod([x,y-size*.59,z],[x,y-size*.5,z],.041,gold)
    }
    ball(gold,x,y+.07,z,.06,.085,.06)
    if(!bins.standard)part('standard',x,y,z)
    const edge=(u,v)=>[x+Math.sin(8*u)*size*(.077+.035*v),
      y-(v+.22*u-.061*Math.sin(5.5*u))*size*.46,z-u*size*(1-.179*(1-Math.abs(2*v-1)))]
    for(let i=0;i<10;i++)for(const [a,b,dye] of [[0,.066,gold],[.066,.42,team],[.42,.51,ivory],[.51,.931,team],[.931,1,gold]]){
      const u=i/10,v=(i+1)/10
      face(dye,edge(u,a),edge(u,b),edge(v,b),edge(v,a))
    }
    part()
  }
  function crate(x,y,z,s=.45){
    box(oak,x,y+s/2,z,s,s,s)
    for(const a of sides){
      box(walnut,x+a*s*.32,y+s/2,z,s*.08,s*1.04,s*1.04)
      beam([x-s*.45,y+s*.08,z+s*.51*a],[x+s*.45,y+s*.92,z+s*.51*a],s*.095,light)
    }
  }
  function barrel(x,y,z,s=.25){
    rod([x,y,z],[x,y+s*1.05,z],s*.85,oak,1.176)
    rod([x,y+s*1.05,z],[x,y+s*2.1,z],s,light,.85)
    for(let u of [.38,1.65])rod([x,y+s*u,z],[x,y+s*(u+.17),z],s*.969,iron)
  }
  function arbalest(y,z,sz=1,ship=false){
    const P=(x,h,d)=>[x*sz,h*sz+y,d*sz+z]
    rod(P(0,0,0),P(0,.64,0),.21*sz,oak,.66)
    rod(P(0,.53,0),P(0,.67,0),.26*sz,iron)
    for(const s of sides) {
      beam(P(.11*s,.68,-1.15),P(.11*s,1.06,1.45),sz*.145,oak)
      beam(P(s*.71,.72,1.16),P(s*.71,1.42,1.16),.21*sz,brass,.3*sz)
      for(let h of [.72,1.42])beam(P(s*1.02,h,1.16),P(0,h,1.16),.135*sz,walnut)
      for(let i=0;i<4;i++)beam(P(s*.86,.8+i*.18,1.16),P(s*.54,.8+i*.18,1.16),.063*sz,rope,.33*sz)
      beam(P(s*.72,1.08,1.16),P(s*1.69,1.04,.39),.13*sz,light)
      rod(P(s*1.69,1.04,.39),P(0,.855,-.74),sz*.027,ivory)
    }
    if(!ship)part('bolt',0,y,z)
    rod(P(0,.855,-.83),P(0,1.29,1.69),.056*sz,tar)
    rod(P(0,1.29,1.69),P(0,1.35,2.025),.127*sz,steel,0)
    part()
  }
  function cannon(x,y,z,L,r,angle=.1){
    const pt=t=>[x,y+Math.sin(angle)*t*L,z+Math.cos(angle)*t*L]
    rod(pt(0),pt(.99),r,iron,.72,12)
    ball(iron,x,y,z,r)
    for(let t of [.04,.21,.76,.93])rod(pt(t),pt(t+.048),r*(1.12-.29*t),t===.21?gold:brass,1,12)
    // A flared muzzle surrounds a recessed bore. The stepped breech and
    // trunnions are baked into the recoiling part along with the barrel.
    const lip=(t,a,q)=>[x+r*q*Math.cos(a),
      y+Math.sin(angle)*t*L+r*q*Math.sin(a)*Math.cos(angle),
      z+Math.cos(angle)*t*L-r*q*Math.sin(a)*Math.sin(angle)]
    const segments=r>.16?18:10
    for(let i=0;i<segments;i++){
      const a=i*2*pi/segments,b=(i+1)*2*pi/segments
      face(steel,lip(.925,a,.749),lip(.925,b,.749),lip(1,b,.896),lip(1,a,.896))
      face(brass,lip(1,a,.896),lip(1,b,.896),lip(1,b,.638),lip(1,a,.638))
      face(tar,lip(1,a,.638),lip(1,b,.638),lip(.99,b,.59),lip(.99,a,.59))
    }
    rod(pt(.988),pt(.991),r*.625,0x0b090f,1,segments)
    if(r>.16){
     const u=pt(.385)
     rod([x-r*1.72,u[1],u[2]],[x+r*1.72,u[1],u[2]],r*.354,steel)
     rod(pt(-.168),pt(-.053),r*.348,brass,1.11,9)
     ball(gold,...pt(-.179),.316*r)
     for(const f of [.114,.186,.281,.672,.818])rod(pt(f),pt(f+.013),r*(1.042-.281*f),steel,1,14)
    }
  }
  function skiff() {
    const raft=is('raft'), fishing=is('Fishing'), viking=is('Longship'), galley=is('galley')||is('Trireme')||is('Dromon')||is('Galleass')
    const oars=galley||viking
    const tall=is('Galleon')||is('Carrack')||is('Frigate')||is('Galleass'), cog=is('Cog')||is('cog')
    const L=fishing?1.85:viking?3.15:tall?3.56:2.86, W=fishing?.62:viking?.73:tall?1.08:.88
    const deck=fishing?.31:viking?.41:tall?1.02:cog?.85:.64
    if(raft) {
      for(let x=-4;x<=4;x++)rod([.205*x,.045,-1.8],[.205*x,.045,1.8],.108,x%2?oak:walnut)
      for(let s of sides)for(let k of [-1,0,1])barrel(s*.32,.16,k*.7,.31)
      for(let z of [-1.25,1.25])box(rope,0,.2,z,2,.07,.17)
      banner(-.8,1.26,-1.12,.8,.125)
      part('flame',0,.82,0)
      for(let i=-1;i<=1;i++)for(let s of sides) {
        rod([s*.22,.57,.53*i],[s*.31,1.49+i*.28,s*.3+i*.55],.36,0xe34914,0,6)
        rod([s*.31,.58,.57*i],[s*.46,1.04+i*.28,s*.25+i*.55],.24,0xffbc2e,0,6)
      }
      return
    }
    const width=t=>W*(.045+.955*(1-Math.pow(Math.abs(t),2.45))**.65+(!oars&&t<0?.44*Math.pow(t,6):0))
    const sheer=t=>deck+Math.pow(t,4)*(viking?.68:fishing?.22:.41)+(!oars&&t<0?.32*t*t:0)
    const rim=(t,s,u=1,k=1)=>[s*width(t)*k,-.19+(sheer(t)+.19)*u,L*t]
    const layers=[[0,.25,tar],[.28,.73,walnut],[.49,.89,oak],[.58,.94,light],[.66,.97,team],[.86,1,gold],[.91,1,walnut],[1,1]]
    for(const s of sides)for(let i=-8;i<8;i++){
      const u=i/8,v=(i+1)/8
      for(let j=0;j<layers.length-1;j++){
        const [h,r,c]=layers[j],[H,R]=layers[j+1]
        face(c,rim(u,s,h,r),rim(v,s,h,r),rim(v,s,H,R),rim(u,s,H,R))
      }
      face(i%2?light:0xbd8041,rim(u,s),rim(v,s),rim(v,0),rim(u,0))
      beam(rim(u,s),rim(v,s),.081,walnut)
      if(!fishing){
        const top=t=>[s*width(t),sheer(t)+.235,t*L]
        beam(top(u),top(v),.061,gold)
        beam(rim(u,s),top(u),.058,oak)
      }
    }
    for(const s of sides){
      face(walnut,rim(s,-1),rim(s,1),rim(s,1,0,.25),rim(s,-1,0,.25))
      beam(rim(s,0,0),[0,sheer(s)+(viking?.56:.35),L*s*1.068],.145,oak)
      if(viking){
        const y=sheer(s)+.58,z=L*s*1.068
        ball(brass,0,y,z,.17,.23,.26)
        box(gold,0,y,z+s*.24,.19,.16,.34)
        for(let q of sides)ball(tar,.135*q,y+.04,z+s*.088,.048)
      }
      for(let i=-3;i<=3;i++){
        const t=i*.179,z=L*t,y=sheer(t),x=width(t)*s
        if(viking||galley&& !tall){
          rod([x,y+.035,z],[x+s*.075,y+.035,z],.222,i%2?team:ivory,1,12)
          rod([x+s*.075,y+.035,z],[x+s*.151,y+.035,z],.088,gold,.4)
        } else if(tall||is('Caravel')){
          box(tar,x,y*.68,z,.108,.216,.252)
          rod([x,y*.68,z],[x+s*.224,y*.68,z],.082,iron)
        }
      }
    }
    if(is('Trireme')){
      rod([0,.13,L*.86],[0,.14,L*1.34],.21,brass,0,6)
      for (let s of sides){
        const x=width(.833)*s
        ball(ivory,x,.57,L*.833,.084,.093,.173)
        ball(tar,x+.061*s,.57,L*.833,.061,.061,.088)
      }
    }
    if(is('Dromon'))cannon(0,1.06,1.72,1.75,.196,.24)
    if(is('Ballista'))arbalest(deck+.08,L*.47,.55,true)
    if(is('Archer'))for(let s of sides){
      const z=1.41*s
      box(oak,0,deck+.11,z,1.24,.24,.99)
      for(let j of sides)for(let k of sides)box(walnut,j*.578,deck+.425,z+k*.44,.069,.48,.088)
      box(team,0,deck+.51,z+s*.447,1.19,.25,.081)
      box(gold,0,deck+.659,z+s*.447,1.28,.074,.1)
    }
    if(tall||is('Caravel')){
      beam([0,deck+.14,L*.67],[0,deck+1.079,L+1.052],.105,walnut)
      for(let s of sides)rod([s*.263,deck+.312,L*.88],[0,deck+1.079,L+1.052],.019,tar)
      if(is('Frigate')||is('Galleon')){
        const stu=deck+.28
        face(ivory,[0,stu+.172,L*.661],[0,stu+.827,L+1.048],[0,stu+2.886,L*.502])
        rod([0,stu+.827,L+1.048],[0,stu+2.886,L*.502],.031,rope)
      }
      if(is('Carrack')||is('Galleon')){
        box(walnut,0,deck+.334,L*.749,1.251,.536,1.157)
        box(team,0,deck+.589,L*.749,1.378,.167,1.192)
        for(let q of [-1,0,1])box(gold,q*.531,deck+.54,L*.916,.071,.452,.089)
        for(let s of sides){
          beam([s*.66,deck+.706,L*.568],[s*.66,deck+.706,L*.894],.097,gold)
          rod([s*.624,deck+.394,L*.711],[s*.934,deck+.394,L*.711],.082,iron)
        }
      }
    }
    if(tall||cog){
      box(walnut,0,deck+.48,-L*.715,1.3,.81,1.38)
      for(const h of [.21,.78,.94])box(h===.78?team:gold,0,deck+h,-L*.715,1.415,h===.78?.2:.078,1.47)
      for(let i=-2;i<=2;i++)box(0xe5b264,i*.23,deck+.46,-L*.929,.155,.235,.093)
      for(let i=-3;i<=3;i++)box(i%2?oak:light,.177*i,deck+.986,-L*.715,.173,.034,1.288)
      for(let s of sides){
        for(let i=-2;i<=2;i++){
          const zp=-L*.715+.247*i
          box(0xe5b264,s*.65,deck+.46,zp,.074,.237,.148)
          box(walnut,s*.67,deck+1.124,zp,.049,.297,.049)
        }
        box(gold,.67*s,deck+1.277,-L*.715,.094,.069,1.424)
      }
      if(is('Galleon')){
        box(oak,0,deck+1.189,-L*.825,1,.463,.676)
        box(walnut,0,deck+1.438,-L*.825,1.093,.079,.724)
        for(let i=-2;i<=2;i++)box(gold,i*.217,deck+1.196,-L*.922,.143,.236,.071)
        banner(.38,deck+2.449,-L*.89,.784,deck+1.45)
      }
    }
    if(fishing||is('Transport')||is('Trade')){
      for(let i of sides){crate(-.214,deck+.03,i*.8);barrel(.25,deck+.03,i*.74)}
      if(fishing)for(let i=-1;i<=1;i++)ball(0x94a9b5,.14,deck+.13,i*.15,.22,.07,.061)
    }
    const masts=tall?3:is('Caravel')?2:1, lateen=east||is('Caravel')
    for(let j=0;j<masts;j++){
      const z=masts===3?(1-j)*1.78:masts===2?(1-2*j)*1.22:0
      const H=fishing?2.55:tall?(j===1?5.76:j===2&&is('Frigate')?4.126:4.83):viking?4.12:4.37
      const w=fishing?.79:(masts===1?1.63:1.41)
      rod([0,deck,z],[0,H,z],.093,walnut,.56)
      for(const s of sides){
        for(let k=0;k<2;k++){
          const a=z/L+(2*k-1)*.19
          rod([0,H*.86,z],rim(a,s),.015,tar,1,4)
        }
      }
      banner(0,H+.05,z,w*.65)
      const triangular=(lateen||j===2&&is('Carrack'))&&!viking
      const double=tall&&!triangular
      for(let layer=0;layer<=+double;layer++){
        const top=H-(layer||!double?.52:1.82),bottom=layer?H-1.68:deck+(tall&&j===2?1.16:.59)
        const span=layer?w*.71:w
        const S=(u,v)=>[
          triangular?(u*2-1)*span*.596:(u*2-1)*span*(1-.09*v),
          top+(bottom-top)*v-(triangular?(1-u)*.974*(1-v)*(top-bottom):.04*u),
          z+.108+(.36*Math.sin(v*pi)+.106*Math.sin(u*pi))*(triangular?u:1)+(.55-u)*(triangular?1.812:.39)]
        beam(S(0,0),S(1,0),.085,oak)
        for(let i=0;i<=6;i++){
         const a=i/6
         const q=S(a,0)
         rod([q[0],q[1]-.098,q[2]],[q[0],q[1]+.067,q[2]],.025,rope,1,5)
         if(i<6)beam(S(a,1),S(a+1/6,1),.024,gold)
        }
        for(const k of [0,1])for(let i=0;i<5;i++){
         const a=i/5,v=(i+1)/5
         beam(S(k,a),S(k,v),.028,rope)
        }
        if(triangular)rod([0,H,z],S(.63,0),.022,rope)
        for(let x=0;x<10;x++)for(let y=0;y<6;y++){
          const a=x/10,b=(x+1)/10,c=y/6,d=(y+1)/6
          const dye=(oars&&!tall?x%2:x===0||x===9||!layer&&(x===4||x===5||y===2))
          face(dye?team:x%2?ivory:0xf9dfac,S(a,c),S(b,c),S(b,d),S(a,d))
        }
      }
    }
    if(oars)for(let s of sides){
      part(s===1?'starboard':'port',s*W,deck*.6,0)
      for(let i=-5;i<=5;i++){
        const t=.13*i
        const blade=u=>[s*(width(t)+u*1.19),deck*(.59-u*.67),L*t-u*.32]
        rod(blade(-.1),blade(.86),.035,oak,1,5)
        beam(blade(.74),blade(1.05),.13,light,.046)
      }
    }
  }
  function wheels(z,r,w,key){
    rod([-w-.13,r,z],[w+.13,r,z],.086,iron)
    part(key,0,r,z)
    for(let s of sides){
      const x=w*s
      rod([x-s*.126,r,z],[x+s*.148,r,z],r*.285,walnut)
      rod([x+s*.11,r,z],[x+s*.204,r,z],r*.18,gold)
      rod([x+s*.193,r,z],[x+s*.234,r,z],r*.111,iron,.88,8)
      rod([x+s*.082,r,z],[x+s*.127,r,z],r*.3,brass,1,12)
      const circle=(i,radius)=>[x,r+radius*Math.cos(i*pi/8),z+radius*Math.sin(i*pi/8)]
      for(let i=0;i<16;i++){
        beam(circle(i,.876*r),circle(i+1,.876*r),.145,oak,.085)
        beam(circle(i,.965*r),circle(i+1,.965*r),.15,iron,.032)
        if(i%2===0){
         beam(circle(i,.22*r),circle(i,.84*r),.068,light,.079)
         const p=circle(i,.888*r)
         rod([x+s*.069,p[1],p[2]],[x+s*.089,p[1],p[2]],.026,brass,.8,6)
         beam(circle(i,.68*r),circle(i,.795*r),.081,walnut,.085)
        }
      }
    }
    part()
  }
  function carriage() {
    const tower=icon==='tower', ladder=icon==='ladder', ram=icon==='ram', mantlet=icon==='shield',
          wagon=icon==='wagon', cannonry=icon==='cannon', treb=icon==='trebuchet', thrower=treb||icon==='catapult',
          big=tower||ram||treb, pack=is('Mule')||is('Supply')
    const w=big?.83:cannonry?.61:.705, z=big?1.25:mantlet?.56:1.01, y=cannonry?.69:.58
    const r=cannonry?.574:pack?.486:.401
    if(cannonry)wheels(.15,r,w+.128,'front')
    else {wheels(z,r,w+.12,'front');wheels(-z,r,w+.12,'rear')}
    for(let s of sides){
      box(walnut,s*(w-.087),y-.11,0,.186,.235,2*z+.55)
      for(let t of sides)box(iron,s*(w-.087),y-.11,t*z,.198,.25,.19)
    }
    for(let i=-3;i<=3;i++)box(i%2?oak:light,w*i/3.55,y,0,w/3.75,.1,2*z+.4)
    for(let k of sides){
     box(team,w*k,y+.01,0,.075,.111,2*z+.42)
     box(brass,w*k,y+.066,0,.082,.021,2*z+.42)
     for(let j=-2;j<=2;j++){
      const d=j*z*.44
      rod([(w+.022)*k,y+.014,d],[(w+.058)*k,y+.014,d],.037,gold,.67,6)
     }
    }
    if(ladder){
      for(let s of sides) {
        beam([s*.47,y,-.6],[s*.47,5.63,1.22],.142,oak)
        beam([s*.59,y,1],[s*.47,2.46,.07],.11,walnut)
      }
      for(let j=1;j<=14;j++)box(j%5?light:team,0,y+5.05*j/15,-.6+1.82*j/15,1.06,.118,.115)
    }
    if(tower||mantlet||is('War wagon')) {
      const H=tower?4.88:mantlet?2.23:1.73
      for(let s of sides)for(let t of sides)box(walnut,s*w,y+H/2,t*z,.16,H+.15,.18)
      const N=tower?18:8
      for(let i=0;i<N;i++) {
        const c=i%6===5?team:i%2?oak:light,h=y+(i+.5)*H/N
        if(!mantlet||i!==5)box(c,0,h,z,w*2,.924*H/N,.1)
        if(!mantlet)for(let s of sides){
          if(i%6!==4)box(c,s*w,h,0,.11,.924*H/N,z*2)
          else if(wagon)for(let a of [-.6,0,.6])rod([s*w,h,a],[s*(w+.26),h,a],.085,iron)
        }
      }
      for(let s of sides){
        if(!mantlet)for(let j=0;j<(tower?3:1);j++){
          let h=H/(tower?3:1),x=s*(w+.11)
          beam([x,y+h*j,-z],[x,y+h*(j+1),z],.117,walnut)
          beam([x,y+h*(j+1),-z],[x,y+h*j,z],.117,walnut)
          box(iron,x,y+h*j,0,.092,.093,z*2+.24)
        }
        box(team,s*w*.62,y+H*.5,z+.075,.216,H,.04)
      }
      if(!mantlet){
        box(walnut,0,y+H,0,w*2+.25,.13,z*2+.28)
        for(let s of sides)for(let j=-2;j<=2;j++)box(j%2?oak:team,w*s,y+H+.26,z*j/2,.22,.52,.412)
      }
      banner(w,y+H+1.4,-z,.955,y+H-.04)
    }
    if(ram){
      for(let s of sides)for(let t of sides){
        beam([s*w,y,t*.91],[s*.3,2.02,t*.91],.175,oak)
        box(walnut,0,2.02,t*.91,1.12,.19,.19)
        part(t>0?'noseChain':'tailChain',0,1.93,t*.91)
        rod([s*.28,1.93,t*.91],[s*.18,1.103,t*.91],.038,iron)
        for(let i=0;i<5;i++){
          const a=i/5
          rod([s*(.28-a*.1),1.93-.827*a,t*.91],[s*(.27-a*.1),1.875-.827*a,t*.91],.049,steel,1,6)
        }
        part()
      }
      for(let s of sides)box(walnut,s*.25,2.076,0,.17,.18,2.45)
      if(is('Covered'))for(let s of sides){
        for(let j=-4;j<=4;j++)beam([s*.99,1.635,.35*j],[0,2.42,.35*j],.125,j%2?team:oak,.343)
        for(let j of [-3,0,3])beam([s*1.014,1.705,.35*j],[0,2.511,.35*j],.107,iron,.074)
        box(gold,s*.96,1.68,0,.1,.13,3.21)
      }
      part('ram')
      rod([0,1.16,-1.73],[0,1.16,1.81],.228,oak)
      for(let k of [-1.62,-.91,.91,1.46,1.73])rod([0,1.16,k],[0,1.16,k+.108],.26,iron)
      ball(brass,0,1.16,1.9,.288,.308,.36)
      for(let s of sides)ball(gold,s*.23,1.23,1.93,.117,.18,.18)
      part()
    }
    if(icon==='ballista')arbalest(y,0,is('Heavy')?1.18:is('Springald')?.88:1)
    if(thrower) {
      const h=treb?3.63:is('Mangonel')?1.88:1.56, d=treb?.23:.32, l=treb?2.69:1.89
      for(let s of sides) {
        const x=s*(w-.085)
        for(let t of sides)beam([x,y,t*z],[x,h,d],.17,oak)
        box(walnut,x,(h+y)/2,d,.17,h-y,.165)
        box(team,x,h-.265,d,.22,.33,.23)
      }
      rod([-w-.14,h,d],[w+.14,h,d],.152,iron)
      for(let s of sides)rod([w*s,h,d],[(w+.17)*s,h,d],.18,brass)
      for(let j=-2;j<=2;j++)ball(steel,j*.238,y+.182,.8,.148)
      box(walnut,0,y+.105,.958,1.31,.114,.104)
      box(walnut,0,y+.105,.677,1.31,.114,.104)
      rod([-w-.05,y+.225,-z],[w+.08,y+.225,-z],.126,oak)
      for(let s of sides){
        box(iron,s*(w-.066),y+.136,-z,.131,.246,.149)
        rod([s*w,y+.225,-z],[s*(w+.036),y+.225,-z],.162,gold)
        rod([s*.18,y+.225,-z],[s*.45,y+.225,-z],.147,rope)
        for(let i=0;i<4;i++)rod([s*(.214+i*.061),y+.225,-z],[s*(.241+i*.061),y+.225,-z],.155,light)
      }
      part('sling',0,h,d)
      box(oak,0,h,d-l*.33,.235,.229,l*1.34)
      rod([0,h-.049,d-l],[0,h+.164,d-l],.167,brass,1.85)
      ball(iron,0,h+.255,d-l,.264)
      if(treb){
        box(walnut,0,h,d+.781,.805,.85,.77)
        for(let i of sides)box(steel,.23*i,h,d+.781,.095,.889,.803)
      }
      part()
    }
    if(cannonry||is('Rocket')){
      const rocket=is('Rocket'), organ=is('Organ'),mortar=is('Mortar'),size=is('Bombard')?.335:mortar?.43:organ?.079:rocket?.074:.23
      box(team,0,y+.134,.34,w*1.87,.25,.97)
      for(let s of sides) {
        box(walnut,s*(w-.13),y+.275,.149,.158,.477,1.476)
        ball(gold,s*(w-.029),y+.39,.149,.12)
      }
      part('recoil')
      if(rocket){
        for(let s of sides)beam([s*.531,y+.258,-.846],[s*.531,y+1.115,.927],.068,brass)
        for(let z of [-.51,.64])box(team,0,y+.499+(z+.51)*.474,z,1.174,.777,.136,-.446)
        for(let i=0;i<6;i++)for(let j=0;j<4;j++){
          let x=(i-2.5)*.177,h=y+.34+j*.17
          rod([x,h,-.85],[x,h+.85,.93],size,walnut)
          rod([x,h+.85,.93],[x,h+.95,1.14],size,team,0)
        }
      } else {
        const count=organ?7:1
        for(let i=0;i<count;i++)cannon((i-(count-1)*.5)*.159,y+.41,-.46,mortar?1.11:is('Culverin')?2.86:organ?1.69:2.21,size,mortar?.998:.132)
      }
      part()
    }
    if(pack){
      for(let s of sides) {
        for(let k=0;k<3;k++)box(k===2?team:oak,s*w,y+.11+.165*k,0,.091,.149,2.29)
        for(let t of sides)box(walnut,s*w,y+.256,t*.81,.119,.62,.129)
        beam([s*.46,y,1],[s*.46,.91,2.12],.086,walnut)
      }
      if(is('Supply')){
        for(let k=0;k<10;k++){
          const p=(j,z)=>[.729*Math.cos(j*pi*.1),1.11+.683*Math.sin(j*pi*.1),z]
          for(let j=-3;j<=3;j++)face(j%3===0?team:ivory,p(k,.29*j),p(k+1,.29*j),p(k+1,.29*(j+1)),p(k,.29*(j+1)))
          for(let s of sides)beam(p(k,s*.99),p(k+1,s*.99),.052,light)
        }
      }
      for(let s of sides){
        crate(s*.31,y+.05,-.76,.514)
        barrel(s*.31,y+.045,-.106)
        ball(ivory,.29*s,y+.281,.58,.27,.25,.41)
      }
      if(is('Mule')){
        ball(0x937557,0,1.064,1.846,.326,.399,.684)
        rod([0,1.066,2.152],[0,1.591,2.338],.27,0x937557,.631)
        ball(0x88735d,0,1.565,2.479,.174,.179,.311)
        box(team,0,1.34,1.856,.693,.19,.416)
        for(let s of sides) {
          rod([s*.072,1.63,2.374],[s*.129,1.948,2.374],.074,walnut,.175)
          ball(tar,s*.155,1.619,2.542,.032)
          for(let t of sides){
            const z=1.86+.446*t
            part('hoof'+s+''+t,s*.194,.975,z)
            rod([s*.194,.98,z],[s*.194,.089,z],.115,0x937557,.56)
            box(tar,s*.194,.066,z+.03,.155,.13,.19)
            part()
          }
        }
      }
    }
    if(!tower&&!mantlet&&!is('War wagon')&&!pack)banner(-w,y+(treb?2.71:1.858),-z,.823,y)
  }
  const boat=item.s==='ships'||['ship','fish','flame'].includes(icon)
  if(boat)skiff()
  else carriage()
  const pieces=[]
  for(const [key,b] of Object.entries(bins)){
    if(!b.indices.length)continue
    let g=new T.BufferGeometry()
    for(let k of ['position','normal','color'])g.setAttribute(k,new T.Float32BufferAttribute(b[k+'s'],3))
    g.setIndex(b.indices)
    g.computeBoundingSphere()
    pieces.push({g,key,pivot:b.pivot})
  }
  return {boat,pieces}
}
export function vehicle(item,era,nation,color,phaseSeed){
  const east=/Egypt|India|Persia|Caliphate/.test(nation), id=item.n+':'+color+':'+east
  if(!library.has(id))library.set(id,model(item,color||'#3366aa',east))
  const {boat,pieces}=library.get(id), root=new T.Group(), body=new T.Group(), bits={}
  root.add(body)
  for(const {g,key,pivot} of pieces){
    const m=new T.Mesh(g,paint)
    m.position.copy(pivot)
    m.castShadow=m.receiveShadow=true
    body.add(m)
    bits[key]=m
  }
  let roll=0, prev
  const phase=phaseSeed??Math.random()*6.28
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  const radius=bits.front?.position.y
  root.userData.tick=(time,state,p=0,locomotionSeconds)=>{
    const walk=state==='walk', action=state==='attack'||state==='work', wave=time*1.66+phase
    const travel=locomotionSeconds??time
    const release=action?(p>.76?ease((p-.76)/.24):1-ease(p/.48)):0
    const kick=action?Math.sin(Math.min(1,p/.215)*pi)*Math.exp(-5*p):0
    if(bits.standard){
     bits.standard.rotation.y=.194*Math.sin(3.43*time+phase)+.083*Math.sin(5.83*time+phase)
     bits.standard.rotation.x=.122*Math.sin(2.98*time+phase)+(walk?.148:0)
    }
    if(boat){
      body.position.y=.044*Math.sin(wave)+.013*Math.sin(wave*2.347)
      body.rotation.z=.041*Math.sin(wave*.84)+.014*Math.sin(wave*1.727)+.039*kick
      body.rotation.x=.022*Math.sin(wave*1.3)+.011*Math.cos(wave*.427)
      if(bits.port)for(let s of sides){
        const o=s===1?bits.starboard:bits.port
        const stroke=(walk?3.75*travel:time*1.67)+phase
        o.rotation.y=s*(walk?.467:.079)*Math.cos(stroke)
        o.rotation.z=s*(walk?.089+.222*Math.sin(stroke):.09+.051*Math.sin(stroke))
        o.rotation.x=(walk?.196:.068)*Math.sin(stroke+.84)
      }
      if(bits.flame)bits.flame.scale.y=1+.286*Math.sin(10*time+phase)
      return
    }
    if(locomotionSeconds!=null)roll=(locomotionSeconds*2.85/radius)%(2*pi)
    else if(walk)roll=(roll+Math.min(.1,Math.max(0,time-(prev??time)))*4.69)%(2*pi)
    prev=time
    bits.front.rotation.x=roll
    if(bits.rear)bits.rear.rotation.x=roll
    if(bits.ram){
     const pull=action?Math.sin(pi*ease((p-.33)/.53)):0
     const arc=.812*release-.463*pull
     bits.noseChain.rotation.x=bits.tailChain.rotation.x=-arc
     bits.ram.position.z=.827*Math.sin(arc)
     bits.ram.position.y=.827*(1-Math.cos(arc))
    }
    if(bits.bolt){
     bits.bolt.position.z=1.84*kick
     bits.bolt.visible=!action||p<.091||p>.569
    }
    if(bits.sling)bits.sling.rotation.x=(item.i==='trebuchet'?-.484:.411)+1.437*release+.163*kick
    if(bits.recoil)bits.recoil.position.z=action?-.364*ease(p/.048)*(1-ease((p-.052)/.473)):0
    if(item.n==='Mule caravan')for(let s of sides)for(let t of sides)bits['hoof'+s+''+t].rotation.x=walk?s*t*.369*Math.sin(roll):0
  }
  return root
}
