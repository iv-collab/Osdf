import {B,items} from './world.js'
import {isFort,deckHeight} from './walls.js'
import {towerDeck} from './tower-deck.js'

// World metres along the host's local axes. Both renderers and the firing
// simulation share the same socket, including the raised palisade gate beam.
export function engineMount(u){
 const i=items[u.def],wall=isFort(i),drum=i===B[51]
 const deck=u.keep||u.viking||u.norse?0:towerDeck(i)
 const y=wall?deckHeight(i):deck||3.25
 const r=u.keep?6.55:(u.r||i.radius)
 const x=wall||deck?0:r>4?r*.84+.58:r+.47,z=wall&&!drum?-.55:0
 const rise=wall&&!drum?(i===B[56]?1.58:i===B[45]?.94:.65):.09
 return {x,y,z,rise,h:rise+(u.emplacement==='firepot'?1.68:u.emplacement==='oil'?.96:1.04)}
}
