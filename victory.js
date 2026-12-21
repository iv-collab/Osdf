import {button,esc,ico,timeStr} from './ui.js'
import {modes,roman} from './world.js'
import {shield} from './heraldry.js'

// Draw one forked tail and one laurel branch, then mirror them about the
// centre seam. The player's own heraldry sits over the enamel medallion.
function ribbon(){
 let leaves=''
 for(let i=0;i<10;i++){
  const t=(i+1)*.092,angle=.34+1.85*t
  const x=371-100*Math.sin(angle),y=106+72*Math.cos(angle)
  const tangent=180+Math.atan2(72*Math.sin(angle),100*Math.cos(angle))*180/Math.PI
  for(const s of [-1,1]){
   const angle=tangent+s*(i===9?10:32)
   leaves+='<use href="#victorLeaf" transform="translate('+x+' '+y+') rotate('+angle+') scale('+(1-.045*i)+' '+s+')"/>'
  }
 }
 return `<svg class="victorSilk" viewBox="0 0 760 228" aria-hidden="true">
 <defs>
 <linearGradient id="victorEdge" x1="0" x2=".24" y1="0" y2="1">
 <stop stop-color="#fff5c3"/><stop offset=".18" stop-color="#e6a658"/><stop offset=".4" stop-color="#ffedaa"/><stop offset=".64" stop-color="#b17b35"/><stop offset=".86" stop-color="#ffe9a2"/><stop offset="1" stop-color="#a35b22"/></linearGradient>
 <linearGradient id="victorBlue" x2="0" y2="1"><stop stop-color="var(--v-light)"/><stop offset=".32" stop-color="var(--v-mid)"/><stop offset=".79" stop-color="var(--v-dark)"/><stop offset="1" stop-color="var(--v-mid)"/></linearGradient>
 <linearGradient id="victorPleat">
 <stop stop-color="#03060f" stop-opacity=".48"/><stop offset=".08" stop-color="#efefef" stop-opacity=".16"/><stop offset=".19" stop-color="#030812" stop-opacity=".26"/><stop offset=".5" stop-color="#dce8f8" stop-opacity=".045"/><stop offset=".81" stop-color="#030812" stop-opacity=".26"/><stop offset=".92" stop-color="#efefef" stop-opacity=".16"/><stop offset="1" stop-color="#03060f" stop-opacity=".48"/></linearGradient>
 <pattern id="victorWeave" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0M0 0 5 5" stroke="#fffed5" stroke-opacity=".095" stroke-width=".58"/></pattern>
 <g id="victorLeaf"><path fill="url(#victorEdge)" stroke="#664922" stroke-width=".63" d="M0 0Q15-13 34-3Q21 9 0 0Z"/><path fill="none" stroke="#805420" stroke-width=".69" d="M1 0Q14-4 30-3"/></g>
 <g id="victorSide">
 <path d="M211 116Q141 133 18 91L61 148 15 195Q99 225 211 203Z" fill="url(#victorBlue)" stroke="url(#victorEdge)" stroke-width="3"/>
 <path d="M178 125Q120 139 33 104L69 148 30 192Q100 215 210 197" fill="none" stroke="url(#victorEdge)" stroke-width="1.7"/>
 <path d="M208 109Q78 127 51 115L68 151 42 184Q69 158 182 181Z" fill="url(#victorPleat)" opacity=".74"/>
 <path d="M132 167L209 204L193 151Z" fill="#060f21" stroke="#cd944a" stroke-width="1.5"/>
 <path d="M114 146l-22 8 22 9 9-9Z" fill="url(#victorEdge)"/><path d="M92 154l-7-5-7 5 7 5Z" fill="url(#victorEdge)"/>
 </g>
 <path id="victorFront" d="M132 69Q380 91 628 69L628 168Q380 193 132 168Z"/>
 <g id="victorBranch"><path stroke="#b37b33" fill="none" stroke-width="4" d="M362 181Q241 151 279 72"/>
 ${leaves}</g>
 <g id="victorEnd"><path d="M199 125l-22-9-22 9 22 9Z" fill="url(#victorEdge)"/><path d="M177 129l-4-4 4-4 4 4Z" fill="#8f572b"/>
 <path fill="none" stroke="url(#victorEdge)" stroke-width="1.75" d="M177 112v-14l-25-3v23m25 20v12l-25-3v-14M183 125q18-11 20-21M183 125q18 11 20 21"/>
 </g>
 </defs>
 <use href="#victorSide"/><use href="#victorSide" transform="translate(760 0) scale(-1 1)"/>
 <use href="#victorFront" fill="url(#victorBlue)" stroke="url(#victorEdge)" stroke-width="4"/>
 <use href="#victorFront" fill="url(#victorPleat)"/><use href="#victorFront" fill="url(#victorWeave)"/>
 <path stroke="url(#victorEdge)" stroke-width="1.6" d="M140 78Q380 99 620 78V161Q380 184 140 161Z" fill="none"/>
 <path stroke="#e9cb86" opacity=".8" d="M143 81Q380 104 617 81M143 158Q380 182 617 158" fill="none" stroke-dasharray="3 4"/>
 <use href="#victorEnd"/><use href="#victorEnd" transform="translate(760 0) scale(-1 1)"/>
 <g transform="translate(152 -1) scale(.6 .59)">
 <use href="#victorBranch"/><use href="#victorBranch" transform="translate(760 0) scale(-1 1)"/>
 </g>
 <path d="M380 3l7 14 15-6-4 15 14 6-14 8 4 14-15-5-7 13-7-13-15 5 4-14-14-8 14-6-4-15 15 6z" fill="url(#victorEdge)" stroke="#593c1e"/>
 <circle cx="380" cy="59" r="37" fill="#081526" stroke="url(#victorEdge)" stroke-width="3"/>
 <circle cx="380" cy="59" r="33" fill="url(#victorBlue)" stroke="#e2bb70" stroke-width="1.2"/>
 <path fill="url(#victorEdge)" d="M318 181q34 4 62 12 28-8 62-12l-44 10-18 17-18-17z"/>
 <path fill="#102037" stroke="url(#victorEdge)" stroke-width="2" d="M380 168l13 13-13 13-13-13z"/>
 <path fill="#f3ce80" d="M380 174l7 7-7 7-7-7z"/>
 </svg>`
}
export function missionResult(s){
 const p=s.players[0],r=s.result
 const stats=[[timeStr(s.time),'Time'],[p.kills,'Kills'],[p.lost,'Lost'],[roman[p.era],'Era']]
 const glow=Array.from({length:20},(_,i)=>'<i style="left:'+(i*37%100)+'%;animation-delay:-'+((i*.733)%4.5)+'s"></i>').join('')
 const victory=r.win&&!s.endless&&!p.dead
 const mode=s.endless?'Endless mode':modes[s.cfg.mode]
 return `<section class="missionResult ${victory?'triumph':'defeat'}" role="dialog" aria-modal="true" aria-labelledby="outcomeTitle" aria-describedby="outcomeCause">
  <div class="victorGlints" aria-hidden="true">${victory?glow:''}</div>
  <div class="victorRibbon">${ribbon()}${shield(s.cfg.arms,p.nation)}
   <h1 id="outcomeTitle">${victory?'Victory':'Defeat'}</h1>
  </div>
  <div class="victorRecords">
   <div class="victorNation">${esc(p.nation)} &nbsp; ◆ &nbsp; ${esc(mode)}</div>
   <p id="outcomeCause">${esc(r.cause)}</p>
   <dl>${stats.map(([value,key])=>'<div><dt>'+key+'</dt><dd>'+esc(value)+'</dd></div>').join('')}</dl>
   <div class="victorActions">
    ${button('home',victory?'End Mission':'Main menu','victorLeave',victory?'End Mission · Return to the main menu':'')}
    ${victory?button('endless','Endless Mode','victorContinue'):button('again','Play again','victorContinue')}
   </div>
   ${victory?'<p class="victorHint">Endless Mode keeps this battlefield and your army.</p>'+button('again',ico('battle')+'Play again','victorReplay'):''}
  </div>
 </section>`
}

