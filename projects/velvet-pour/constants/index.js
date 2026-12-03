const navLinks = [
 { id: "cocktails", title: "酒单赏味" },
 { id: "about", title: "光影哲学" },
 { id: "art", title: "调酒艺术" },
 { id: "contact", title: "门店订座" },
];
const cocktailLists = [
 { name: "暮色莫吉托", english: "Velvet Mojito", country: "古巴朗姆酒", detail: "青柠 · 鲜薄荷 · 蔗糖", price: "¥118" },
 { name: "橙影内格罗尼", english: "Amber Negroni", country: "伦敦干金酒", detail: "金巴利 · 红味美思 · 橙皮", price: "¥138" },
 { name: "烟熏旧时光", english: "Smoked Old Fashioned", country: "美国波本威士忌", detail: "安格仕苦精 · 方糖 · 木质烟香", price: "¥158" },
 { name: "月下马天尼", english: "Moonlit Martini", country: "伦敦干金酒", detail: "干味美思 · 柠檬皮油", price: "¥168" },
];
const mockTailLists = [
 { name: "白桃晚风", english: "Peach Afterglow", country: "零酒精", detail: "白桃 · 乌龙 · 苏打", price: "¥98" },
 { name: "青柚花园", english: "Pomelo Garden", country: "零酒精", detail: "西柚 · 迷迭香 · 汤力水", price: "¥108" },
 { name: "玫瑰暮光", english: "Rose at Dusk", country: "零酒精", detail: "玫瑰 · 洛神花 · 青柠", price: "¥108" },
 { name: "松针气泡", english: "Forest Fizz", country: "零酒精", detail: "杜松风味 · 黄瓜 · 气泡水", price: "¥118" },
];
const featureLists = ["酸甜与苦，分毫之间", "以柑橘皮油唤醒香气", "澄澈冰块，缓慢释放", "摇和与搅拌各有章法"];
const goodLists = ["当季鲜果与植物风味", "经典配方的当代诠释", "近距离欣赏调酒手艺", "每一杯，现场手工慢调"];
const openingHours = [{ day: "周一至周四", time: "19:00 — 02:00" }, { day: "周五至周日", time: "19:00 — 02:00" }];
const storeInfo = { city: "上海 · 静安", address: "静安隐世老洋房 · 概念门店", note: "实体地址与联系方式将在正式营业前公布" };
const allCocktails = [
 { id: 1, name: "暮色莫吉托", english: "Velvet Mojito", image: "/web-workflow/velvet-pour/images/drink1.png", title: "让晚风入杯", description: "以古巴朗姆酒为底，轻压鲜薄荷，加入青柠与蔗糖。碎冰之上，酸度与清凉缓缓舒展，像暮色里吹来的一阵晚风。", ingredients: "朗姆酒 / 鲜薄荷 / 青柠 / 苏打", flavor: "清爽 · 柑橘 · 草本", price: "¥118" },
 { id: 2, name: "莓夜轻语", english: "Berry Nocturne", image: "/web-workflow/velvet-pour/images/drink2.png", title: "果香在低语", description: "覆盆子的明亮酸香，遇见朗姆酒与薄荷的清新。摇和后的细碎果香在冰间流动，不急着表达，却留下恰到好处的回味。", ingredients: "朗姆酒 / 覆盆子 / 鲜薄荷 / 青柠", flavor: "莓果 · 微酸 · 清新", price: "¥128" },
 { id: 3, name: "紫雾花园", english: "Violet Reverie", image: "/web-workflow/velvet-pour/images/drink3.png", title: "留一缕花香", description: "用伦敦干金酒勾勒草本轮廓，紫罗兰利口酒带来轻盈花香，柠檬汁收住尾韵。光落在杯中，颜色像一场尚未散尽的梦。", ingredients: "金酒 / 紫罗兰利口酒 / 柠檬 / 苏打", flavor: "花香 · 草本 · 轻盈", price: "¥148" },
 { id: 4, name: "蓝调夜航", english: "Blue Hour", image: "/web-workflow/velvet-pour/images/drink4.png", title: "向夜色出发", description: "蓝橙利口酒与朗姆酒交织出明亮橙香，青柠与薄荷让口感保持轻快。晚间的第一杯，也可以是一段驶向深蓝的旅程。", ingredients: "朗姆酒 / 蓝橙利口酒 / 青柠 / 薄荷", flavor: "橙香 · 清冽 · 明快", price: "¥138" },
];
export { navLinks, cocktailLists, mockTailLists, featureLists, goodLists, openingHours, storeInfo, allCocktails };
