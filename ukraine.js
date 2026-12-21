import {B,ukrainianSites} from './world.js'

// The same entries drive placement ghosts, both renderers, the gallery
// and the building portraits. Old Rus plots retain their original era.
export const ukrainianPlans=[
 ['khata',1,4,'Ukrainian khata','A whitewashed family home with a thatched roof, fenced yard and well. Modernize the house for two more population spaces per era.'],
 ['granary',3,4,'Village granary','A raised grain store shelters the harvest. A granary improves food production and stores winter vegetables.'],
 ['market',4,4,'Village market','Buy and sell goods at the market. Complete one before raising a Rada Hall.'],
 ['mill',8,4,'Steppe windmill','Sails turn above the grain fields. Farms within 10 m yield 30% more food.'],
 ['church',35,4,'Timber church','A wooden parish church with a bell tower. Its congregation generates faith and can support a cathedral.'],
 ['barracks',26,4,'Cossack barracks','Recruit the company under a thatched roof. The barracks also train Cossack riders.'],
 ['forge',31,4,'Village smithy','The smithy supplies the tools for the Cannon Foundry.'],
 ['manor',0,6,'Hetman’s residence','Modernize your manor to replace the timber court with a plastered palace. The later residence has a clock tower.'],
 ...ukrainianSites.map(i=>[i.ukraineKey,i,i.e,i.n,i.t])
].map(([key,id,era,title,copy])=>({key,def:typeof id==='number'?B[id]:id,era,title,copy}))
const plans=new Map(ukrainianPlans.map(plan=>[plan.def,plan.key]))
export const ukrainianKey=(item,nation)=>item?.ukraineKey||(nation==='Ukraine'?plans.get(item):undefined)
export function ukrainianArt(item,nation,era){
 const key=ukrainianKey(item,nation)
 if(key)return 'ua-'+key+(key!=='manor'?'':era<5?'4':era>=8?'8':'')
}
