import {B} from './world.js'

// National houses share the original lots, save IDs and production queues.
// The age on the structure matters, even when its owner has already advanced.
const regions=[
 ['France','fr','#225ab7','Casernes centrales','Maison à colombages','Halle marchande'],
 ['England','en','#b62d35','Garrison barracks','Timber house','Market hall'],
 ['Germany / Austria','at','#ae402c','Alpine barracks','Alpine house','Markthalle']
]
const lots=[
 [B[26],'barracks','Train infantry here. An Era III barracks can recruit a Temple Knight, a Crested Knight or a Hooded Brother.'],
 [B[1],'house','Houses give families a place to live. Modernize an older house to add one bed and two population spaces per era.'],
 [B[4],'market','Choose Trade to buy or sell goods for gold. Use the Vault here to equip troops and share supplies.']
]
export const westernPlans=regions.flatMap(([nation,code,color,...names])=>
 lots.map(([def,kind,copy],j)=>({nation,color,def,kind,key:code+'-'+kind,title:names[j],copy})))
const plots=new Map(regions.map(([nation])=>[nation,new Map(
 westernPlans.filter(p=>p.nation===nation).map(p=>[p.def,p]))]))
export const westernPlan=(def,nation)=>plots.get(nation)?.get(def)
export const westernArt=(plan,era)=>plan.key+(era>=4?'4':'')
