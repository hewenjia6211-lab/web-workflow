export const media = (name: string) => `${import.meta.env.BASE_URL}media/${name}`
export const money = (n: number) => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 0 }).format(n)
export const sourceUrl = 'https://www.helenarubinstein.co.uk/skincare/by-franchise/replasty/replasty-age-recovery-night-50px/HR-000120.html'

// Prices are supplied in the creative brief, not a live official price feed.
export const products = [
  { id: 'mini', name: '黑绷带 [50PX] · 体验装', size: '15ml', price: 1680, image: 'jar.jpg', note: '轻盈启程', volume: 15 },
  { id: 'classic', name: '黑绷带 [50PX] · 正装', size: '50ml', price: 3980, image: 'jar.jpg', note: '日常珍藏', volume: 50 },
  { id: 'refill', name: '黑绷带 [50PX] · 替换芯', size: '50ml', price: 3380, image: 'macro.jpg', note: '循环之美', volume: 50 },
  { id: 'large', name: '黑绷带 [50PX] · 典藏装', size: '100ml', price: 6380, image: 'jar.jpg', note: '悠长相伴', volume: 100 },
  { id: 'day', name: '白绷带日霜', size: '50ml', price: 3680, image: 'model.jpg', note: '白昼护理', volume: 50 },
  { id: 'serum', name: '绿宝瓶 PRO 精华', size: '50ml', price: 1780, image: 'serum-study.jpg', note: '肌底打底', volume: 50 },
  { id: 'eye', name: '黑绷带眼霜', size: '15ml', price: 2180, image: 'jar.jpg', note: '眼周细护', volume: 15 },
]
export type Product = typeof products[number]
export type BagItem = { product: Product; qty: number; engraving: string }
export const ingredients = [
  { name: '玻色因', english: 'PRO-XYLANE™', formula: 'HYDROXYPROPYL TETRAHYDROPYRANTRIOL', text: '玻色因是羟丙基四氢吡喃三醇的商品名。配方中「原料溶液的添加量」与纯活性成分含量是两个概念，不宜直接混用。', note: '50% 的官方表述指原料溶液添加量，不能据此推算纯活性浓度或穿透深度。' },
  { name: '甘草酸二钾', english: 'DIPOTASSIUM GLYCYRRHIZATE', formula: 'FORMULATION GLOSSARY / 02', text: '常见于舒缓型护理配方中的成分。使用体验取决于整体配方、添加水平及个体肌肤状态。', note: '本成分词典不是该产品完整 INCI 清单；购买时请核对当地在售包装。' },
  { name: '透明质酸钠', english: 'SODIUM HYALURONATE', formula: 'FORMULATION GLOSSARY / 03', text: '一种常见保湿成分，帮助肌肤表面保持水分。保湿感受与分子量、复配结构及护理环境相关。', note: '成分存在不等于特定功效承诺；请以对应地区官方成分标示为准。' },
  { name: '腺苷', english: 'ADENOSINE', formula: 'FORMULATION GLOSSARY / 04', text: '用于多种护肤配方的成分。这里提供成分名称与配方阅读线索，不把单一成分等同于成品效果。', note: '成分词典供阅读配方时参考，不代替皮肤科建议。' },
]
export const concerns = [
  { name: '项目后护理', title: '给肌肤，多一点耐心。', copy: '项目后的皮肤状态并不相同。先遵循操作医生给出的清洁、防晒和恢复建议，再确认何时恢复日常护肤。', timeline: ['先向专业人员确认可用产品', '记录是否出现刺激与不适', '根据肌肤状态调整护理'] },
  { name: '熬夜暗沉', title: '把夜晚，还给自己。', copy: '规律睡眠、温和清洁与稳定保湿，是夜间护理的起点。用一份简短日志，比对自己在相同光线下的状态。', timeline: ['建立简单的晚间保湿仪式', '观察干燥与紧绷感变化', '回看作息与使用感受'] },
  { name: '换季敏弱', title: '温柔，是一种力量。', copy: '减少同时新增的产品。首次使用先做局部试用；如持续红肿、刺痛或破损，暂停使用并寻求专业帮助。', timeline: ['局部试用，避免多品叠加', '记录耐受与使用感受', '保留适合自己的精简步骤'] },
  { name: '细纹松弛', title: '与时间，从容相处。', copy: '保持日常保湿与防晒，给观察留下足够时间。任何人像变化都需要相同拍摄条件，才能进行有意义的比较。', timeline: ['在固定光线下留存记录', '稳定使用，避免频繁换品', '评估自己的实际体验'] },
]
export const steps = [
  { title: '掌心温热', time: '约 5 秒', text: '取适量霜体于洁净掌心，以体温轻轻温热，直到质地柔软、易于推开。用量按个人肤感调整。', label: 'WARM', position: 'forehead' },
  { title: '轻按包裹', time: '由内向外', text: '从面颊开始，轻压覆盖全脸。避开眼内、破损处和明显不适区域，不反复摩擦。', label: 'PRESS', position: 'cheeks' },
  { title: '向上轻抚', time: '温柔收尾', text: '顺着面部轮廓轻柔涂抹，带到颈部。舒适即可，无须追求强力提拉或按摩。', label: 'FINISH', position: 'jaw' },
]
