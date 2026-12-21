// Height in map metres. A tower can have several regional roof styles and
// plot scales, but the bearing, firing origin and open gallery must agree.
export function towerDeck(item){
 if(item?.s!=='buildings')return 0
 switch(item.n){
  case 'Tower':return 7.2
  case 'Outpost':return 5.4
  case 'Watchtower':return 4.4
  default:return 0
 }
}
