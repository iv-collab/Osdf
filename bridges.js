import * as T from 'three';

// All masonry for one crossing shares a single indexed mesh.
export function bridges(map,U) {
  const crossings = new T.Group();
  crossings.name = 'Stone crossings';
  const masonry = new T.MeshLambertMaterial({vertexColors:true});
  const amber=map.biome==='amber',alpine=map.biome==='alpine',delta=map.biome==='delta',
    steppe=map.biome==='steppe',sakura=map.biome==='sakura';
  // The crossing remains one draw per bridge. Give cut stone its own
  // grain and shade the lower courses with damp seams and river moss.
  if(U)masonry.onBeforeCompile=shader=>{
    const link='varying vec3 vBridge; varying float vDeck;\n';
    shader.uniforms.uGrain=U.uField;shader.uniforms.uRain=U.uRain;shader.uniforms.uSnow=U.uSnow;
    shader.vertexShader=link+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vBridge=position;vDeck=normal.y;
    `);
    shader.fragmentShader=link+'uniform sampler2D uGrain; uniform float uSnow,uRain;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=vBridge.xz+vBridge.y*vec2(.73,.55);
        vec4 grit=texture2D(uGrain,p*.31);
        vec4 stain=texture2D(uGrain,p*.079);
        float h=vBridge.y+.32*(stain.a-.5)+.07*(grit.g-.5);
        float wash=1.-smoothstep(.17,.81,h);
        float dark=1.-smoothstep(.04,.24,h);
        float lichen=smoothstep(.5,.8,grit.g*.56+stain.a*.57)*wash;
        float chip=1.-smoothstep(.0,.06,abs(stain.a+grit.g*.14-.62));
        vec3 stone=diffuseColor.rgb;
        stone*=1.+.42*(grit.r-.5)+.29*(stain.b-.5)-.12*chip;
        stone*=1.-.14*wash-.21*dark-.16*uRain;
        stone=mix(stone,vec3(.045,.089,.023)*(.7+.6*grit.b),lichen*.78);
        float deck=smoothstep(.88,.94,vBridge.y)*(1.-smoothstep(.97,1.,vBridge.y))*max(vDeck,0.);
        float track=1.-smoothstep(.03,.24,abs(abs(vBridge.z)-.93+.055*(stain.g-.5)));
        stone*=1.+deck*(.17*track-.13*smoothstep(1.72,2.52,abs(vBridge.z)));
        float snow=max(vDeck,0.)*uSnow*(1.-deck*.52)*(.74+.22*grit.a);
        diffuseColor.rgb=mix(stone,vec3(.81,.87,.91),snow);
      `);
  };
  const vermilion=0xb52f1c,lacquer=0x30212a,gilt=0xe1a344,ice=0xe0edf3,cedar=0x714832;
  for (const zCenter of map.bridges) {
    // A bend can place the banks farther apart on opposite sides of the roadway.
    let lo = Infinity, hi = -Infinity;
    for (let j = -12; j <= 12; j++) {
      const z = zCenter + j * 0.25;
      lo = Math.min(lo, map.river(z) - map.half(z));
      hi = Math.max(hi, map.river(z) + map.half(z));
    }
    const mid = (lo + hi) / 2, length = hi - lo + 2.8;
    const bays = Math.max(3, Math.round(length / 4.7));
    const span = length / bays, end = length / 2;
    let seed = (((map.seed || 29) * 9731) ^ (zCenter * 4555)) >>> 0;
    const rnd = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const colors = [], positions = [], indices = [];
    const col = new T.Color();
    const stone = amber?[0x984f35,0xc17551,0xb96d47,0xcc9163,0x985139,0xd18d67]:
      alpine?[0x78818c,0x8894a0,0x95a3b4,0x6a7280,0x939ba8]:
      delta?[0x838775,0x6d796c,0x8e998a,0x7d8470,0xa5a889]:
      steppe?[0xc8a16c,0xe1be89,0xc59559,0xeecc9f,0xb88d58]:
      sakura?[0x7a7874,0x8d8982,0x625e5e,0x9b9186]:
      [0xafa08b,0xc0ad95,0xb9a894,0xa99c8b,0xc5b49e,0xab9c89,0xb8a995];
    const paver = alpine?[0x9d9b96,0xabadae,0x949bab,0xb1b5b6,0xb9bdc2]:
      delta?[0x966d50,0x91674a,0xb18a61,0xaf805e,0xa68158]:
      steppe?[0xd4b284,0xc39d66,0xe2c390,0xd5a875]:
      sakura?[0xc7946b,0xac7751,0xaf7154,0xb87b55]:
      [0xb69b77,0xc6aa88,0xb9a484,0xb49b7e,0xc0aa8d,0xc6b397,0xb5a490];
    const pick = arr => arr[Math.floor(rnd() * arr.length)];
    function face(points, color, value = 1) {
      const base = positions.length / 3;
      col.setHex(color);
      for (const [x,y,z] of points) {
        const f = value * Math.min(1, Math.max(.39, .58 + Math.max(y,0) * .75));
        positions.push(x,y,z);
        colors.push(col.r*f,col.g*f,col.b*f);
      }
      for (let k=1; k < points.length - 1; k++) indices.push(base,base+k,base+k+1);
    }
    function prism(base, y0, y1, color, factor=1, top=base) {
      const lower = base.map(([x,z])=>[x,y0,z]);
      const upper = top.map(([x,z])=>[x,y1,z]);
      for(let i=0;i<base.length;i++) {
        const j=(i+1)%base.length;
        face([lower[i],upper[i],upper[j],lower[j]], color, factor*.92);
      }
      face(upper.reverse(),color,factor);
    }
    const rect=(x,z,a,b)=>[[x-a/2,z-b/2],[x+a/2,z-b/2],[x+a/2,z+b/2],[x-a/2,z+b/2]];
    const block=(x,z,a,b,y,h,c,f=1,s=.982)=>prism(rect(x,z,a,b),y,y+h,c,f,rect(x,z,a*s,b*s));
    const round=(x,z,y,r,t,h,c,f=1,n=8)=>{
      const ring=a=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i*2*Math.PI/n),z+a*Math.sin(i*2*Math.PI/n)]);
      prism(ring(r),y,y+h,c,f,ring(t));
    };
    function rail(a,b,y,dy,z,r,c){
      for(const side of [-1,1]){
        const q=[[a,y-r,z+side*r],[b,dy-r,z+side*r],[b,dy+r,z+side*r],[a,y+r,z+side*r]];
        face(side===1?q:q.reverse(),c,.94);
      }
      face([[a,y+r,z-r],[a,y+r,z+r],[b,dy+r,z+r],[b,dy+r,z-r]],c,1.07);
    }
    const radius=span*.408;
    for(let i=0;i<bays;i++) {
      const mx=(i+.5)*span-end;
      const arc=(angle,pad)=>[mx-(radius+pad)*Math.cos(angle), -.30+(.79+pad)*Math.sin(angle)];
      const n=13;
      for(let j=0;j<n;j++){
        const a=j*Math.PI/n,b=(j+1)*Math.PI/n;
        const p=arc(a,0), q=arc(b,0);
        const ring=pick(stone);
        const key=j===(n-1)/2;
        for(const s of [-1,1]){
          const side=(points,d,c,v)=>face((s<0?points.reverse():points).map(([x,y])=>[x,y,d*s]),c,v);
          side([p,q,[q[0],.92],[p[0],.92]],2.68,0x867968,.83);
          const out=key ? .385 : .306;
          side([arc(a+.006,-.02),arc(b-.006,-.02),arc(b-.006,out),arc(a+.006,out)],2.715,key?0xdbcab0:ring,1.08);
        }
        face([[...p,2.68],[...p,-2.68],[...q,-2.68],[...q,2.68]],0x62584d,.68);
      }
      for(const s of [-1,1]) {
        const xp = mx+s*span*.45;
        block(xp,0,span*.107,5.36,-1.62,2.54,0x958774,.91,1);
        // Recessed mortar joints show the coursing beside the arch.
        for(let row=0; row<3; row++){
          const h=.19 + row*.253;
          const dx=Math.cos(Math.asin((h+.055+.3)/1.09))*(radius+.31);
          const width = Math.max(.02,span*.5 - dx - .045);
          for(const d of [-1,1]) block(mx+s*(span-width)*.5,2.674*d,width,.045,h,.225,pick(stone),.92);
        }
      }
      // A low, double-course parapet with coping stones
      for(const s of [-1,1]) {
        const z=2.675*s;
        if(sakura||delta){
          const tint=sakura?vermilion:cedar;
          block(mx,z,span,.337,.91,.177,tint,1,1);
          const n=Math.max(5,Math.round(span/.53));
          for(let k=1;k<n;k++){
            let x=mx+span*(k/n-.5);
            block(x,z,.133,.15,1.06,.56,tint);
            if(sakura&&k%2===0)block(x,z,.143,.163,1.305,.097,gilt);
          }
          block(mx,z,span,.233,1.476,.16,tint,1,1);
          block(mx,z,span,.31,1.636,.083,sakura?lacquer:0xb28964,1,1);
          if(sakura)block(mx,z,span,.179,1.31,.073,tint,1,1);
          else {
            // Mooring rope drapes between the oak posts.
            const curve=t=>1.5-.43*Math.sin(Math.PI*t);
            for(let k=0;k<8;k++)rail(mx+span*(k/8-.5),mx+span*((k+1)/8-.5),curve(k/8),curve((k+1)/8),z+.21*s,.04,0xd2a46e);
          }
          continue;
        }
        block(mx,s*2.675,span,.309,.91,.49,0x8e7d6b,.71);
        for(let row=0;row<3;row++){
          const n=row===1?7:6;
          for(let k=0;k<n;k++){
            const coping=row===2, width=span/n;
            let x=mx-span*.5+(k+.5)*width;
            block(x,z,width-.011,coping ? .46 : .36,.927+row*.226,coping ? .13 : .22,steppe&&row===1?0x307170:pick(stone),coping?1.19:.93);
            if(alpine&&coping){
              block(x,z,width+.016,.475,1.508,.046+rnd()*.063,ice,1,.86);
              if(rnd()<.6){
                const h=.14+rnd()*.36;
                round(x+.15,z+s*.24,1.52-h,.004,.064,h,0xc4e4f1,1,5);
              }
            }
            if(steppe&&row===1){
              const d=2.862*s;
              const q=[[x-.16,1.26,d],[x,1.16,d],[x+.16,1.26,d],[x,1.36,d]];
              face(s>0?q:q.reverse(),gilt,1.19);
            }
          }
        }
      }
    }
    // Projected pier noses split the current. Their dark bases sit below water.
    for(let i=0;i<=bays;i++) {
      const x=span*i-end, edge=i===0||i===bays;
      for(const s of [-1,1]){
        const z=2.675*s;
        if(!edge) {
          const nose=(w)=>[[x-w,z-.13],[x,z-(s<0 ? .77 : .13)],[x+w,z-.13],[x+w,z+.13],[x,z+(s>0 ? .77 : .13)],[x-w,z+.13]];
          prism(nose(.48),-1.6,.035,0x5c635a);
          for(let j=0;j<3;j++)prism(nose(.469-j*.027),.035+j*.26,.282+j*.26,pick(stone),.88,nose(.448-j*.027));
          prism(nose(.455),.81,.928,0xc8b89d);
        }
        block(x,z,.72,.72,.8,.267,0x988976);
        block(x,z,.569,.569,1.067,.598,sakura?vermilion:delta?cedar:pick(stone));
        block(x,z,.661,.665,1.66,.111,sakura?gilt:delta?0xa58050:0x9d8b72);
        block(x,z,.73,.731,1.77,.156,sakura?lacquer:delta?0x503b28:alpine?ice:0xcebea4,1.05,.852);
        if(sakura){
          // Ribbed paper lanterns sit on black lacquer and gilt collars.
          round(x,z,1.926,.194,.151,.117,gilt);
          const r=edge?.316:.236;
          for(let j=0;j<5;j++){
            const radius=t=>r*(.69+.31*Math.sin(Math.PI*t/5));
            const y=2.043+j*r*.46;
            round(x,z,y,radius(j),radius(j+1),r*.46,0xff6536,1.68);
            round(x,z,y,radius(j)+.011,radius(j)+.011,.016,0xa73318);
          }
          let y=2.043+2.3*r;
          round(x,z,y,r*.76,r*.76,.052,gilt);
          block(x,z,r*2.64,r*2.64,y+.05,.073,lacquer);
          block(x,z,r*2.53,r*2.53,y+.12,.167,0x3e3134,1,.27);
          round(x,z,y+.28,.076,.027,.154,gilt);
          continue;
        }
        if(delta){
          round(x,z,1.926,.224,.193,edge?.69:.353,0x5d402c);
          for(let j=0;j<3;j++)round(x,z,1.98+.08*j,.231,.229,.064,0xc69d67);
          if(!edge){
            // Wicker reed bundles lashed to the outer pier.
            for(let j=0;j<9;j++){
              const a=j*2.4,dx=Math.cos(a)*.161,dz=Math.sin(a)*.157;
              round(x+dx,z+.53*s+dz,.917,.066,.044,.48+rnd()*.46,pick([0x95764a,0xc3a369,0xb79a56]),1,5);
            }
            round(x,z+.53*s,1.23,.242,.239,.088,0x694729);
            continue;
          }
          round(x,z,2.61,.313,.247,.094,0x457569);
          round(x,z,2.704,.18,.21,.363,0xffb042,2.87);
          round(x,z,3.067,.311,.074,.213,0x467c72);
          continue;
        }
        if(steppe){
          block(x,z,.45,.45,1.925,.28,0x2d6865,1,.54);
          round(x,z,2.2,.153,.022,.184,gilt);
          if(edge){
            round(x,z,2.21,.055,.033,1.525,0x7d4823);
            round(x,z,3.735,.095,.006,.179,gilt);
            // Forked banners, visible from both approaches.
            const fn=(a,b)=>[x+a,3.6+b+.065*Math.sin(a*4),z+.117*Math.sin(a*5)];
            for(let k=0;k<4;k++){
              const a=k*.226,b=a+.226;
              for(let d of [1,-1]){
                const q=[fn(a,-.5),fn(b,-.5),fn(b,0),fn(a,0)];
                face(d>0?q:q.reverse(),k===1?gilt:0xb74728);
              }
            }
            for(const tip of [0,-.5])for(const d of [1,-1]){
              const flag=[fn(.904,-.25),fn(1.425,tip),fn(.904,tip)];
              face(d>0?flag:flag.reverse(),0xb74728);
            }
          }
          continue;
        }
        if(edge) {
          // Bronze and amber corner lights, with folded roofs and finials.
          block(x,z,.39,.39,1.926,.105,0x624b32);
          block(x,z,.23,.23,2.02,.16,0x443b32);
          block(x,z,.44,.44,2.18,.067,0xaa7937);
          block(x,z,.31,.31,2.24,.464,amber?0xff8330:0xffbb4a,3.8,1.08);
          for(const dx of [-.155,.155])for(const dz of [-.155,.155])
            block(x+dx,z+dz,.044,.044,2.24,.476,0x533c2a);
          block(x,z,.503,.503,2.71,.067,0x443b32);
          block(x,z,.493,.493,2.775,alpine?.564:.229,alpine?0x344653:amber?0x99512e:0x576255,1,.21);
          block(x,z,.092,.092,alpine?3.339:2.985,.126,0xbd863e);
          if(alpine)block(x,z,.338,.338,2.998,.362,ice,1,.30);
        } else {
          block(x,z,.492,.492,1.925,.132,alpine?ice:0xbcaa8f,1,.56);
          if(amber){
            round(x,z,2.057,.132,.276,.24,0x7c4629);
            round(x,z,2.297,.276,.221,.111,0xbf773e);
            round(x,z,2.408,.22,.059,.188,0xe9942c,1.275);
          }
        }
      }
    }
    block(0,0,length+.12,5.67,.811,.106,0x8b7b63,.95,1);
    // Offset rows of hand-laid pavers and subtly worn wagon tracks
    const rows=15, width=4.99/rows;
    if(delta||sakura){
      // Narrow transverse planks over the masonry arches.
      const count=Math.ceil(length/.32),pitch=length/count;
      for(let j=0;j<count;j++){
        const x=-end+pitch*(j+.5);
        block(x,0,pitch-.006,4.99,.915,.032,pick(paver),1,.992);
        for(let s of [-1,1]){
          block(x,s*2.259,.057,.057,.947,.012,sakura?gilt:0x594e40);
          if(rnd()<.68)block(x+.078,s*(.63+rnd()*.74),.017,1.2+rnd(),.947,.002,0x775135);
        }
      }
    }else for(let j=0;j<rows;j++){
      const mz=(j+.5)*width-2.495;
      const track= .91 + .2 * Math.exp(-Math.pow((Math.abs(mz)-1.04)/.39,2));
      for(let a=-end;a<end-.005;){
        const b=Math.min(end,a+(a===-end&&j%2 ? .28 : .49+rnd()*.23));
        if(b-a>.025)block((a+b)*.5,mz,b-a-.006,width-.003,.915,.031+.007*rnd(),pick(paver),track*(.96+.07*rnd()),.973);
        a=b;
      }
    }
    for(const s of [-1,1]) {
      // Grounded approaches even on slightly uneven banks.
      const x=end*s;
      const row=(d,z)=>[x+d*s, .95+d*(Math.min(1.05,map.height(mid+x+s,zCenter+z)-.055)-.95),z];
      for(let j=0;j<rows;j++){
        const za=j*width-2.495,zb=za+width;
        const midD=.38+rnd()*.28;
        for(const [a,b] of [[0,midD],[midD,1]]) {
          const slab=[row(a,za),row(a,zb),row(b,zb),row(b,za)];
          face(s===1?slab:slab.reverse(),pick(paver));
        }
      }
    }
    if(amber||sakura)for(let k=0;k<96;k++){
      const x=(rnd()-.5)*length,z=(k%2?1:-1)*(2.37-rnd()**2*1.41),r=.037+rnd()*.057;
      const c=amber?pick([0xcf511c,0xefaa31,0xb62b13]):pick([0xffdfdf,0xffabb9,0xf6c7d7]);
      face([[x-r,.958,z],[x,.964,z+r*.74],[x+r,.958,z-.02],[x,.96,z-r]],c);
    }
    // Trailing ivy grows in clusters from the most sheltered mortar seams.
    if(!alpine&&!sakura&&!steppe&&!delta)for (const s of [-1,1]) for (let i=0; i<bays; i++) {
      if (rnd()<.22) continue;
      const origin=span*(i+(rnd()<.5 ? .17 : .83))-end;
      for(let vine=0;vine<4;vine++) {
        let x=origin+(vine-1.5)*.084;
        const h=4+rnd()*8;
        for(let j=0; j<h;j++) {
          const r=.055+.054*rnd(), y=1.35-j*.073;
          x+=rnd()*.069-.034;
          const d=2.88+.03*rnd();
          const leaf=[[x-r,y,d*s],[x,y-r,d*s],[x+r,y,(d+.025)*s],[x,y+r,(d-.045)*s]];
          face(s>0?leaf:leaf.reverse(),pick(amber?[0xb9411f,0xd99721,0xc7521d,0xdf5c27,0xd68b1a]:[0x829039,0x69723a,0x527432,0x879a50,0x3e613e]),1-j*.034);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const obj = new T.Mesh(geo,masonry);
    obj.position.set(mid,0,zCenter);
    obj.castShadow = obj.receiveShadow = true;
    obj.name = 'Masonry bridge';
    crossings.add(obj);
  }
  return crossings;
}
