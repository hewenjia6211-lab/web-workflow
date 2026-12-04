import type { Shoe } from './types'
// Official evidence checked 2026-12-03. year: 0 means no verified SKU release year.
// A candidate SKU marked 待核实 is not an authenticated product identifier.
export const SHOES: Shoe[]=[
  {id:'white',name:"AIR FORCE 1 '07",short:"纯白 '07 传奇",subtitle:'THE ORIGINAL EVERYDAY ICON',sku:'CW2288-111',year:0,price:'首发价未核实',image:'white.webp',accent:'#ff4d00',category:'classic',color:'white',story:'Nike 美国官网确认货号 CW2288-111，页面现价 US$115（2026-12-03 查阅），不作为首发价。该货号首发年份未知，不能将 ’07 字样当作发售年份。',source:'https://www.nike.com/t/air-force-1-07-mens-shoes-DZejrQoC/CW2288-111'},
  {id:'mca',name:'AIR FORCE 1 × OFF-WHITE™',short:"MCA 大学蓝",subtitle:'VIRGIL ABLOH / UNIVERSITY BLUE',sku:"CI1173-400",year:2019,price:"历史零售价 US$150",image:'blue.webp',accent:'#1a5bff',category:'collab',color:'blue',story:"2019 年大学蓝登场，与 Virgil Abloh 的 Figures of Speech 展览相连。金属银 Swoosh、外露细节与鲜明色彩，重新打开经典轮廓的可能。货号、日期与美国历史零售价据 StockX 档案。",source:"https://stockx.com/nike-air-force-1-low-off-white-university-blue"},
  {id:'anniversary',name:"AIR FORCE 1 '07 / 40TH ANNIVERSARY",short:"四十周年别注",subtitle:'2022 / FORTY YEARS OF FORCE',sku:"DQ7658-100",year:2022,price:"历史零售价 US$120",image:'anniversary.webp',accent:'#00a885',category:'special',color:'white',story:"2022 年四十周年 White Black 别注。白色皮革、黑色 Swoosh 与纪念细节，让熟悉的比例成为时间的注脚。货号与美国历史零售价据 StockX 档案。",source:"https://stockx.com/nike-air-force-1-low-07-lv8-40th-anniversary-white-black"},
  {id:'skeleton',name:'AIR FORCE 1 SKELETON',short:'橙色骷髅',subtitle:'ORANGE / SKELETON',sku:'CU8067-800',year:2020,price:'首发价未核实',image:'orange.webp',accent:'#ff4d00',category:'special',color:'orange',story:'Nike SNKRS 确认橙色 Skeleton 货号 CU8067-800、骨骼图案与夜光中底及外底。页面写明距 2018 年首次登场近两年，对应 2020 年万圣节版本；当前档案未显示可核实的首发价。',source:'https://www.nike.com/launch/t/air-force-1-skeleton-orange'},
  {id:'travis',name:'AIR FORCE 1 × TRAVIS SCOTT',short:'AF100 / Travis Scott',subtitle:'A CANVAS FOR SELF-EXPRESSION',sku:"AQ4211-100",year:2017,price:'首发价未核实',image:'travis.webp',accent:'#8b2cff',category:'collab',color:'white',story:"2017 年 AF100 企划的一部分。反光细节、可更换 Swoosh 与饰片，把球鞋变成可以亲自改写的创作画布。这个 AF1 版本的特色是可换标识，与 Jordan 1 的反向 Swoosh 属不同设计。",source:'https://www.nike.com/launch/t/air-force-1-travis-scott'},
  {id:'dragon',name:'AIR FORCE 1 / YEAR OF THE DRAGON',short:"龙年别注",subtitle:"YEAR OF THE DRAGON / 2024",sku:"FZ5052-131",year:2024,price:"历史零售价 US$135",image:'dragon.webp',accent:'#00a885',category:'special',color:'multi',story:"2024 龙年别注以 Sail 与 Vapor Green 组合展开生肖叙事，让传统节日与街头轮廓在同一双鞋上相遇。货号、日期与美国历史零售价据 StockX 档案。",source:"https://stockx.com/nike-air-force-1-low-07-year-of-the-dragon-2024"},
]
export const HERO_SHOES: Shoe[]=[
  SHOES[0],
  SHOES[1],
  {id:'black',name:"AIR FORCE 1 '07 / BLACK",short:'暗夜全黑',subtitle:'BLACK ON BLACK. NO COMPROMISE.',sku:'CW2288-001',year:0,price:'首发价未核实',image:'black.webp',accent:'#00a885',category:'classic',color:'black',story:'Nike 美国官网确认货号 CW2288-001，页面现价 US$115（2026-12-03 查阅），不作为首发价。该货号首发年份未知，全黑配色为日常经典款。',source:'https://www.nike.com/t/air-force-1-07-mens-shoes-DZejrQoC/CW2288-001'},
  SHOES[3],
]
export const ALL_SHOES: Shoe[]=[...SHOES,HERO_SHOES[2]]
// Timeline evidence (each URL read successfully; product links do not prove unrelated SKUs):
// 1982/1983/1985/2017/2022: https://www.nike.com/air-force-1
// 1984 Baltimore: https://www.nike.com/tw/launch/t/air-force-1-color-of-the-month-1
// 2002 HTM, not proof of a zodiac origin: https://www.nike.com/launch/t/nike-dna-artifacts-air-force-1-htm-2002
// 2017 AF100, not the later Sail colorway: https://www.nike.com/launch/t/air-force-1-low-travis-scott
// 2018 CLOT White Silk: https://www.nike.com/launch/t/dunk-low-clot-fragment-design-black-and-white
export const TIMELINE=[
  {year:'1982–83',label:'BORN ON THE COURT',title:'生于球场。',body:'1982 年，Bruce Kilgore 设计的 Air Force 1 登场，成为首款搭载 Nike Air 的篮球鞋。Nike 官方时间线将 Original Six 球员群像列于 1983 年，两个节点分开记录。',foot:'1982 DESIGN / 1983 ORIGINAL SIX',image:'court.jpg',type:'photo'},
  {year:'1984–85',label:'SAVED BY THE STREETS',title:'街头，接棒。',body:'1984 年的 Color of the Month 企划与巴尔的摩零售商，把 AF1 从退场边缘带回街头。1985 年重新发售，哈林的 Uptowns 文化随后把它穿成了日常宣言。',foot:'BALTIMORE / COLOR OF THE MONTH',image:'white.webp',type:'shoe'},
  {year:'2002',label:'CULTURE KNOWS NO BORDERS',title:'跨越，文化。',body:'2002 年，Hiroshi Fujiwara、Tinker Hatfield 与 Mark Parker 以 HTM 企划重新演绎 AF1。跨越地域与设计边界，一双篮球鞋开始承载更宽广的文化想象。',foot:'HIROSHI / TINKER / MARK',image:'white.webp',type:'shoe'},
  {year:'2017–19',label:'REWRITE THE RULES',title:'经典，重构。',body:'2017 年 AF100 邀请创作者重新思考经典，Travis Scott 带来可替换 Swoosh。2018 年 CLOT White Silk、2019 年 MCA 大学蓝，让材质、工艺与结构成为新的文化语言。',foot:'AF100 / CLOT / VIRGIL ABLOH',image:'travis.webp',type:'shoe'},
  {year:'2022–26',label:'THE LEGACY IS YOURS',title:'传奇，继续。',body:'2022 年，Join Forces 庆祝 AF1 四十周年。从篮球场、音乐现场到城市街角，经典仍被每一个穿着它的人重新定义。2026 是档案的此刻，故事仍在继续。',foot:'40TH ANNIVERSARY / JOIN FORCES',image:'anniversary.webp',type:'shoe'},
]
export const SIZES=[36,36.5,37.5,38,38.5,39,40,40.5,41,42,42.5,43,44,44.5,45,45.5,46]
// Each array uses its own footwear chart's EU row, not the other chart's cross-gender row.
// https://www.nike.com/size-fit/mens-footwear
// https://www.nike.com/size-fit/womens-footwear
// Example: EU 38 = men's US 5.5 or women's US 7.5 in the respective charts.
export const US_MEN=['4','4.5','5','5.5','6','6.5','7','7.5','8','8.5','9','9.5','10','10.5','11','11.5','12']
export const US_WOMEN=['5.5','6','6.5','7.5','8','8.5','9','9.5','10','10.5','11','11.5','12','12.5','13','13.5','14']
