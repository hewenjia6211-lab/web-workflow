export type Shoe = { id:string; name:string; subtitle:string; short:string; sku:string; year:number; price:string; image:string; accent:string; category:'classic'|'collab'|'special'; color:'white'|'blue'|'black'|'orange'|'multi'; story:string; source:string }
export const asset=(file:string)=>`${import.meta.env.BASE_URL}images/${file}`
