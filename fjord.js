// Home plots use the ordinary house definition, with no production or
// recruitment effects. Paid workshops keep their original definitions too.
export const homePlots={
 hut:{scale:.76,title:'Hearth hut',bearing:-1.64},
 cot:{scale:.76,title:'Turf cottage',bearing:.56},
 lodge:{scale:.84,title:'Timber lodge',bearing:1.75},
 shed:{scale:.72,title:'Fish shed',bearing:-.56}
}
const trades=new Set(['lumber','market','quarry','archery','barracks','stable','mine','siege','forge','armoury'])
// Choose a skin at render time so old districts keep their original saves.
export function fjordStyle(u){
 if(u.team<=-3&&u.kind==='b'){
  if(u.clanHome&&homePlots[u.clanHome])return 'fjord-'+u.clanHome
  if(trades.has(u.clanSite))return 'fjord-'+u.clanSite
 }
}
