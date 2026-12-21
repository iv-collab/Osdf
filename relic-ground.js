// The same weathered footprint controls stone chips, worn turf and the gaps
// between grass clumps. Local Z points down the old approach to the entrance.
export const sitePlan={
 wing:[2.15,2.1],urn:[2.2,2.1],war:[2.2,2.1],harvest:[2.2,2.1],
 columns:[2.8,2],gate:[2.8,2],bones:[1.8,1.2],cache:[1.5,1.25],wreck:[2,1.5]
}
export function siteWear(sites=[]){
 const near=new Map()
 const cell=(x,z)=>Math.floor(x/16)+Math.floor(z/16)*2048
 for(const s of sites){
  if(s.salvage)continue // Rebuildable remains must never leave a permanent scar.
  const [rx,rz]=sitePlan[s.form]||[2,2],a=s.angle||0
  const p={x:s.x,z:s.z,c:Math.cos(a),s:Math.sin(a),rx,rz}
  const index=cell(s.x,s.z)
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const k=index+i+j*2048
   if(!near.has(k))near.set(k,[])
   near.get(k).push(p)
  }
 }
 return function weight(x,z){
  const set=near.get(cell(x,z))
  if(!set)return 0
  let value=0
  for(const p of set){
   const dx=x-p.x,dz=z-p.z
   if(dx*dx+dz*dz>49)continue
   const lx=dx*p.c-dz*p.s,lz=dx*p.s+dz*p.c
   const area=(lx/(p.rx+1.9))**2+(lz/(p.rz+1.8))**2
   const path=(lx/1.53)**2+((lz-p.rz)/2.9)**2
   value=Math.max(value,1-area,.71-.71*path)
  }
  return value
 }
}
