import {champion} from './hero.js'
import {veteran} from './veteran.js'
import {ranger} from './ranger.js'
import {elite} from './elite.js'
import {spartan} from './spartan.js'
const dorian=(colour,studio,mounted)=>spartan(colour,studio,mounted,true)
const makers={hero:champion,veteran,ranger,spartan,dorian,guardelite:elite,riderelite:elite}
export const bespoke=i=>!!makers[i?.artKey]
export function modelFor(i,colour,studio=false){
 const make=makers[i.artKey],mounted=i.rideOverride??(i.artKey==='riderelite')
 if(make===elite||!mounted)return make(colour,studio,mounted)
 return elite(colour,studio,true,make(colour,studio,true))
}
