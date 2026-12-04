export type ModuleKind='tea'|'workshop'|'museum'|'cafe'|'pagoda'|'tree'|'bridge'|'brick'
export type Placement={id:string;kind:ModuleKind;x:number;z:number;y:number;color:string;placedAt:number}
export const MODULES:{id:ModuleKind;name:string;en:string;color:string;height:number;pieces:number}[]=[
 {id:'tea',name:'忍者茶楼',en:'TEA HOUSE',color:'#d64435',height:2.8,pieces:186},
 {id:'workshop',name:'机甲工坊',en:'MECH WORKSHOP',color:'#1d6bc1',height:2.5,pieces:142},
 {id:'museum',name:'自然博物馆',en:'THE MUSEUM',color:'#82914c',height:2.5,pieces:204},
 {id:'cafe',name:'街角咖啡',en:'CORNER CAFÉ',color:'#f0a366',height:2.2,pieces:128},
 {id:'pagoda',name:'灯笼宝塔',en:'LANTERN TOWER',color:'#dcb53a',height:3.8,pieces:232},
 {id:'tree',name:'樱花公园',en:'SAKURA PARK',color:'#eaa7bb',height:2.2,pieces:82},
 {id:'bridge',name:'蓝砖小桥',en:'CANAL BRIDGE',color:'#73b9df',height:1,pieces:96},
 {id:'brick',name:'自由积木',en:'YOUR OWN IDEA',color:'#d01012',height:.52,pieces:1},
]
export const COLORS=['#d01012','#f7d117','#0055bf','#1a9e6f']
export const moduleInfo=(kind:ModuleKind)=>MODULES.find(m=>m.id===kind)!
export const CITY_KEY='brickverse-city-v1'
