import {westernPlan} from './west.js'
import {B} from './world.js'

// A ruler's building skin never replaces the architecture of a free borough,
// an independent encampment or a Viking-specific landmark.
export function byzantineKey(prefs,p,item,u){
 if(item!==B[0]&&item!==B[26])return ''
 if(westernPlan(item,p?.nation)||p?.nation==='Ukraine'||u?.town||u?.norse||u?.viking||u?.team<0||p?.id<0)return ''
 if(prefs?.architecture==='byzantine'&&p?.nation!=='Vikings')
  return item===B[0]?'byzantine':'barracks'
 return ''
}
