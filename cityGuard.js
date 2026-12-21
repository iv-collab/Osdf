// Home guard helmets and weapons are skinned onto the common soldier rig.
// A dismounted cavalryman keeps all the same fittings and heraldic colours.
const {sin,cos,PI}=Math,sides=[-1,1]
const edge=0xc6d4e4,steel=0x8a9db0,iron=0x40516a,dark=0x161b29,gold=0xffd675,brass=0xb77939,bone=0xffeed9,oak=0xab6d3e
export function civicKit(k,kind){
 const arbalist=kind==='arbalist',banner=kind==='bannerKnight'
 Object.assign(k,{civic:kind,era:4,banner,noble:banner,heavy:!arbalist,gun:false,
  bow:arbalist,cross:arbalist,spear:!arbalist,shield:kind==='lancer'||banner,metal:banner?iron:steel,
  east:false,north:false,roman:false,medieval:true,cloth:k.color})
}
export function civicHead(b,k){
 const {shell,rod,egg,panel,box}=b
 const bow=k.cross,watch=k.civic==='halberdier'
 if(bow||watch){
  // Kettle hat or a close-fitting quilted cap with a brow band.
  if(watch){
   shell(iron,[[1.534,.235,.258,0,-.013],[1.588,.16,.17],[1.661,.131,.148],[1.721,.036,.088]],18)
   shell(brass,[[1.527,.236,.258,0,-.013],[1.547,.23,.252,0,-.013]],18)
   shell(k.color,[[1.586,.165,.178],[1.624,.165,.172]],16)
   for(let j=0;j<12;j++)egg(gold,.167*sin(j*PI/6),1.603,.171*cos(j*PI/6),.022,.023,.023,null,4)
  }else{
   shell(k.dark,[[1.585,.155,.171,0,.009],[1.626,.199,.193,.018,0],[1.709,.157,.147,.05,-.012],[1.723,.054,.084,.085,-.029]],18,10,.072)
   shell(oak,[[1.546,.167,.174],[1.601,.171,.179]],18)
   shell(gold,[[1.581,.172,.181],[1.594,.172,.182]],18)
   for(const s of sides)rod(iron,[s*.148,1.547,.031],[s*.136,1.42,.022],.047,.031)
  }
  // Pinfeathers fan out from a single brass socket.
  const a=[.152,1.629,-.025]
  for(let i=0;i<3;i++){
   const h=1.847-i*.068,c=i===1?bone:k.color
   const pt=(t,w)=>[.149+t*.096+w,1.598+(h-1.598)*t+.097*sin(t*PI),-.04-(.209+.048*i)*t]
   for(let j=0;j<6;j++){
    const u=j/6,v=(j+1)/6
    panel(c,[pt(u,-.04),pt(u,.04),pt(v,.012),pt(v,-.021)])
    rod(brass,pt(u,0),pt(v,0),.005,.004,4)
   }
  }
  egg(gold,...a,.082,.07,.07,null,7)
  return
 }
 const banner=k.banner,trim=banner?gold:brass
 // Punched visor over an inset black eye slit, gilded aventail and nasal.
 shell(k.metal,[[1.321,.165,.157],[1.411,.172,.208,0,.016],[1.504,.166,.231,0,.023],[1.549,.183,.212,0,.015],[1.657,.164,.171],[1.739,.103,.106],[1.755,.057,.061]],20)
 shell(dark,[[1.494,.178,.234,0,.024],[1.538,.187,.219,0,.021]],20)
 shell(trim,[[1.539,.19,.218,0,.02],[1.57,.187,.211,0,.019]],20)
 shell(trim,[[1.326,.173,.177],[1.351,.18,.179]],20)
 rod(trim,[0,1.406,.24],[0,1.574,.247],.019,.021,6)
 for(const s of sides){
  for(let j=0;j<4;j++){
   const x=(.043+j*.023)*s
   box(dark,x,1.445,.244-x*x*3,.011,.061,.019,[.23,s*.46,-s*.052])
  }
  egg(trim,.18*s,1.542,.021,.065,.087,.086,null,7)
  if(banner){
   for(let j=0;j<6;j++){
    const t=j/5
    const base=[s*.146,1.636-.053*t,.021-.083*t],tip=[s*(.22+.135*t),1.988-.263*t,-.109-.121*t]
    panel(j%2?edge:bone,[base,[tip[0]-.048*s,tip[1]-.074,tip[2]],tip,[tip[0]+s*.021,tip[1]-.079,tip[2]+.024]])
    rod(trim,base,tip,.01,.004,5)
   }
  }
 }
 if(!banner){
  // A tournament plume of alternating cloth and ivory feathers.
  for(let i=-3;i<=3;i++){
   const p=(u,w)=>[i*.029*u+w,1.706+.278*u+.196*sin(PI*u)-i*i*.017*u,-u*u*.448]
   for(let j=0;j<10;j++){
    const t=j/10,v=t+.1
    panel(i%2?k.color:bone,[p(t,-.026),p(t,.027),p(v,.022),p(v,-.021)])
    rod(k.dark,p(t,0),p(v,0),.011,.009,5)
   }
  }
  egg(brass,0,1.761,0,.145,.116,.147,null,9)
 }
}
export function arbalistBow(b,k,[x,y,z]){
 b.pivot('stock','hand1',x,y,z)
 const p=(u,v=0,w=0)=>[x+.414*u+.91*v,y+.019*u+w,z+.91*u-.414*v]
 b.rod(oak,p(-.568),p(.41),.064,.04,8)
 b.rod(iron,p(-.643),p(-.539),.069,.066,8)
 for(const t of [-.526,-.431,-.353,.188,.31])b.rod(t<0?brass:iron,p(t),p(t+.033),.066,.058,7)
 for(const d of sides){
  const pt=v=>p(.36-.181*v*v,d*.532*v,.042*v)
  for(let j=0;j<8;j++){
   const t=j/8
   b.rod(j===1||j===6?brass:steel,pt(t),pt(t+.125),.039-.021*t,.036-.022*t,6)
  }
  b.rod(bone,pt(1),p(-.286,0,.068),.007,.006,5)
  b.rod(brass,p(.39,d*.086),p(.576,d*.087),.014,.012,5)
  b.rod(brass,p(.576,d*.087),p(.634),.012,.011,4)
  b.panel(k.color,[p(-.284,0,.069),p(-.143,0,.069),p(-.151,d*.036,.087),p(-.245,d*.036,.098)])
 }
 b.rod(oak,p(-.287,0,.071),p(.41,0,.071),.013,.011,7)
 b.rod(edge,p(.405,0,.071),p(.537,0,.071),.029,.001,5)
 b.rod(iron,p(-.216,0,-.024),p(-.197,0,-.119),.015,.009)
 b.rod(brass,p(-.197,0,-.119),p(-.083,0,-.019),.008)
}
