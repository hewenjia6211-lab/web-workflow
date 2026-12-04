// Interaction adapted from omunite215/Project_NikeLandingPage (MIT).
// Retained: thumbnail selection updates the main shoe only when it changes.
// Changed: accessible buttons, typed product data and local real photography.
import type { Shoe } from './types'
import { asset } from './types'
export default function ShoeCard({shoe,selected,onSelect}:{shoe:Shoe;selected:boolean;onSelect:(shoe:Shoe)=>void}){
  return <button className={`shoe-thumbnail ${selected?'selected':''}`} onClick={()=>{if(!selected)onSelect(shoe)}} aria-pressed={selected} aria-label={`查看${shoe.short}`}><div className="thumb-image"><img src={asset(shoe.image)} alt={shoe.name} width="260" height="180"/></div><span><b>{shoe.short}</b><small>{shoe.sku}</small></span><i style={{background:shoe.accent}}/></button>
}
